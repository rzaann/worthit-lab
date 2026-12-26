import type { Ambang, Mode, Satuan, Status } from '../data/tipe'

const id = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })
const id1 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 })
export const MAKS = 999_999_999_999

export const rupiah = (n: number) => `${Math.round(n) < 0 ? '-' : ''}Rp${id.format(Math.abs(Math.round(n)))}`
export const rupiahPendek = (n: number) => {
  const a = Math.abs(n), t = n < 0 ? '-' : ''
  if (a >= 1e9) return `${t}Rp${id1.format(a / 1e9)}\u00a0M`
  if (a >= 1e6) return `${t}Rp${id1.format(a / 1e6)}\u00a0jt`
  if (a >= 1e3) return `${t}Rp${id1.format(a / 1e3)}\u00a0rb`
  return rupiah(n)
}
export const persen = (n: number) => `${id.format(n)}%`
export const angka = (n: number) => (Math.abs(n) < 100 ? id1 : id).format(n)
export const tampil = (n: number, s: Satuan) => (s === 'rupiah' ? rupiah(n) : `${angka(n)} ${s}`)

/** "Rp1.250.000" -> 1250000. Kosong atau huruf -> 0. */
export const bacaRupiah = (t: string) => Math.min(MAKS, Number(t.replace(/\D/g, '')) || 0)
/** Terima koma maupun titik sebagai desimal. */
export const bacaAngka = (t: string) => Math.max(0, Number(t.replace(',', '.').replace(/[^\d.]/g, '')) || 0)

export function statusDari(rasio: number | null, mode: Mode, ambang: Ambang): Status | null {
  if (rasio === null) return null
  const b = ambang[mode]
  return rasio <= b.hijau ? 'hijau' : rasio <= b.merah ? 'kuning' : 'merah'
}
