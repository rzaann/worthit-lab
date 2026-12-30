// Hitungan ringan buat peti, rumah, dan catatan pakai. Semua biaya dasarnya tetap dari `evaluasi`.
import type { EvaluationInput, EvaluationResult } from '../types/worthit'

export interface Catatan { /** Kapan statusnya terakhir diganti. */ putus?: string; /** Satu tanggal untuk tiap kali dipakai. */ pakai: string[] }
export type SemuaCatatan = Record<string, Catatan>

const KUNCI = 'worthit-catatan'
const HARI = 86_400_000
const HARI_SEBULAN = 30.44
const MAKS_PAKAI = 5000
export const HARGA_BALOK = 50_000

/** Buang apa pun yang bentuknya tidak dikenal. Dipakai saat membaca simpanan dan cadangan. */
export function rapikanCatatan(isi: unknown): SemuaCatatan {
  if (typeof isi !== 'object' || isi === null || Array.isArray(isi)) return {}
  const sah = (t: unknown): t is string => typeof t === 'string' && !Number.isNaN(Date.parse(t))
  return Object.fromEntries(Object.entries(isi).flatMap(([id, c]) => {
    if (typeof c !== 'object' || c === null) return []
    const { putus, pakai } = c as Partial<Catatan>
    return [[id, { ...(sah(putus) ? { putus } : {}), pakai: Array.isArray(pakai) ? pakai.filter(sah).slice(-MAKS_PAKAI) : [] }]]
  }))
}
export function muatCatatan(): SemuaCatatan {
  try { return rapikanCatatan(JSON.parse(localStorage.getItem(KUNCI) ?? '{}')) } catch { return {} }
}
export function simpanCatatan(c: SemuaCatatan): boolean {
  try { localStorage.setItem(KUNCI, JSON.stringify(c)); return true } catch { return false }
}

const awalHari = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
/** Sisa hari sampai peti kebuka. 0 atau kurang berarti sudah kebuka. */
export function sisaHari(d: EvaluationInput, kini = new Date()): number {
  if (!d.reviewDate) return 0
  const t = new Date(d.reviewDate.length === 10 ? `${d.reviewDate}T00:00` : d.reviewDate)
  return Number.isNaN(t.getTime()) ? 0 : Math.round((awalHari(t) - awalHari(kini)) / HARI)
}
export const petiKebuka = (d: EvaluationInput) => d.status === 'waiting' && sisaHari(d) <= 0

const sejak = (d: EvaluationInput, c?: Catatan) => { const t = Date.parse(c?.putus ?? d.updatedAt); return Number.isNaN(t) ? Date.now() : Math.min(t, Date.now()) }

/** Uang yang tidak jadi keluar. Barang: harga dan biaya awalnya. Langganan: biaya tiap bulan sejak dibatalkan. */
export function uangSelamat(d: EvaluationInput, hasil: EvaluationResult, c?: Catatan): number {
  if (d.status !== 'skipped' && d.status !== 'cancelled') return 0
  if (d.type === 'one_time') return Math.max(0, d.price + d.extraOwnershipCost)
  const bulan = Math.floor((Date.now() - sejak(d, c)) / HARI / HARI_SEBULAN) + 1
  return hasil.metrics.kind === 'subscription' ? hasil.metrics.monthlyEquivalent * bulan : 0
}

export interface Kenyataan { kali: number; target: number; /** Biaya tiap pakai yang beneran terjadi. */ biaya: number | null; rencana: number | null; /** Positif: ketinggalan dari niat. */ kurang: number }
/** Niat dibanding kenyataan. Barang dihitung dari awal dibeli, langganan dihitung per bulan berjalan. */
export function kenyataan(d: EvaluationInput, hasil: EvaluationResult, c?: Catatan): Kenyataan {
  const kini = new Date(), mulai = sejak(d, c), m = hasil.metrics
  if (m.kind === 'one_time') {
    const kali = c?.pakai.length ?? 0
    const umur = d.type === 'one_time' ? Math.max(1, d.lifespanMonths) * HARI_SEBULAN : 1
    const harusnya = Math.min(m.totalUses, (m.totalUses / umur) * ((kini.getTime() - mulai) / HARI))
    return { kali, target: m.totalUses, biaya: kali > 0 ? m.netTotalCost / kali : null, rencana: hasil.headlineCost, kurang: Math.floor(harusnya) - kali }
  }
  const awalBulan = new Date(kini.getFullYear(), kini.getMonth(), 1).getTime()
  const panjang = new Date(kini.getFullYear(), kini.getMonth() + 1, 0).getDate()
  const kali = c?.pakai.filter((t) => Date.parse(t) >= awalBulan).length ?? 0
  const target = d.type === 'subscription' ? d.monthlyUsageSessions ?? 0 : 0
  return { kali, target, biaya: kali > 0 ? m.monthlyEquivalent / kali : null, rencana: hasil.headlineCost, kurang: Math.floor((target / panjang) * ((kini.getTime() - Math.max(awalBulan, mulai)) / HARI)) - kali }
}
