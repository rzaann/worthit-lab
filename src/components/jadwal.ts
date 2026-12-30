import type { IncomeProfile } from '../types/worthit'

/** Jadwal cuma cara mengisi. Yang masuk ke rumus tetap jam per minggu di IncomeProfile. */
export interface JamHari { masuk: number; pulang: number; istirahat: number }
export interface Jadwal {
  /** Menit dari tengah malam. */
  masuk: number
  pulang: number
  /** Senin sampai Minggu. */
  hari: boolean[]
  istirahat: number
  /** Menit sekali berangkat. */
  jalan: number
  /** true: jam tiap hari memakai `rinci`, bukan masuk dan pulang yang sama. */
  beda?: boolean
  rinci?: JamHari[]
}

const SEHARI = 1440
const KUNCI = 'worthit-jadwal'
const SENIN_JUMAT = [true, true, true, true, true, false, false]
export const JALAN_MAKS = 240
export const JADWAL_AWAL: Jadwal = { masuk: 480, pulang: 1020, hari: SENIN_JUMAT, istirahat: 60, jalan: 30 }

export const jamTeks = (menit: number) => `${String(Math.floor(menit / 60)).padStart(2, '0')}.${String(menit % 60).padStart(2, '0')}`

export const jamHari = (j: Jadwal, i: number): JamHari => (j.beda && j.rinci?.[i]) || { masuk: j.masuk, pulang: j.pulang, istirahat: j.istirahat }
/** Pulang lebih awal dari masuk berarti pulangnya besok, misalnya shift malam. */
const lamaHari = (h: JamHari) => (h.pulang - h.masuk + SEHARI) % SEHARI
const bersih = (h: JamHari) => Math.max(0, lamaHari(h) - h.istirahat) / 60

export function hitungJadwal(j: Jadwal) {
  /** Jam bersih Senin sampai Minggu. null = libur. */
  const tiap = j.hari.map((masuk, i) => (masuk ? bersih(jamHari(j, i)) : null))
  const isi = tiap.filter((n) => n !== null)
  const besok = j.hari.some((masuk, i) => { const h = jamHari(j, i); return masuk && h.pulang < h.masuk })
  return { durasi: lamaHari(j), tiap, hari: isi.length, besok, terpendek: Math.min(...isi), terpanjang: Math.max(...isi), kerja: isi.reduce((a, b) => a + b, 0), jalan: (j.jalan * 2 * isi.length) / 60 }
}

/** Waktu dibuat beda, semua hari mulai dari jam yang sekarang, jadi tinggal ganti yang memang beda. */
export function aturBeda(j: Jadwal, beda: boolean): Jadwal {
  const sama = { masuk: j.masuk, pulang: j.pulang, istirahat: j.istirahat }
  if (beda) return { ...j, beda, rinci: j.rinci ?? j.hari.map(() => sama) }
  const pernahDiganti = j.rinci?.some((h) => h.masuk !== sama.masuk || h.pulang !== sama.pulang || h.istirahat !== sama.istirahat)
  return { ...j, beda, rinci: pernahDiganti ? j.rinci : undefined }
}

const cocok = (j: Jadwal, p: IncomeProfile) => {
  const h = hitungJadwal(j)
  return Math.abs(h.kerja - p.workHoursPerWeek) < 0.01 && Math.abs(h.jalan - p.commuteHoursPerWeek) < 0.01
}

function baca(): Jadwal | null {
  try {
    const j = JSON.parse(localStorage.getItem(KUNCI) ?? 'null') as Jadwal | null
    const menit = (n: unknown) => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < SEHARI
    return j && menit(j.masuk) && menit(j.pulang) && menit(j.istirahat) && menit(j.jalan) && Array.isArray(j.hari) && j.hari.length === 7 && (!j.beda || (Array.isArray(j.rinci) && j.rinci.length === 7 && j.rinci.every((h) => h && menit(h.masuk) && menit(h.pulang) && menit(h.istirahat)))) ? j : null
  } catch { return null }
}

/** Jadwal untuk profil yang sudah ada. null = jamnya tidak bisa dijadikan jadwal, jadi diisi per minggu. */
export function muatJadwal(p: IncomeProfile | null): Jadwal | null {
  const lama = baca()
  if (!p) return lama ?? JADWAL_AWAL
  if (lama && cocok(lama, p)) return lama
  const perHari = p.workHoursPerWeek / 5
  const istirahat = perHari >= 6 ? 60 : 0
  const tebak: Jadwal = { masuk: 480, pulang: 480 + perHari * 60 + istirahat, hari: SENIN_JUMAT, istirahat, jalan: p.commuteHoursPerWeek * 6 }
  const wajar = perHari > 0 && tebak.pulang < SEHARI && tebak.pulang % 30 === 0 && tebak.jalan % 15 === 0 && tebak.jalan <= JALAN_MAKS
  return wajar ? tebak : null
}

export function simpanJadwal(j: Jadwal | null) {
  try { if (j) localStorage.setItem(KUNCI, JSON.stringify(j)); else localStorage.removeItem(KUNCI) } catch { /* mode privat: jadwal ditebak dari jam per minggu */ }
}
