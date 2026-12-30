// Satu hitungan dibungkus ke dalam link. Pemasukan, catatan, dan isi rak tidak pernah ikut.
import type { EvaluationInput } from '../types/worthit'
import { barangBaru } from './preset'
import { layanan } from './sumber'

const VERSI = '1'
const TANDA = '#h='
const ringkas = (d: EvaluationInput): (string | number | null)[] => [VERSI, d.type === 'one_time' ? 'b' : 'l', d.name.trim().slice(0, 60), d.category, d.priority, ...(d.type === 'one_time'
  ? [d.price, d.extraOwnershipCost, d.annualMaintenanceCost, d.resaleValue, d.lifespanMonths, d.usageCount, d.usagePeriod]
  : [d.pricePerCycle, d.billingCycle, d.sharedMembers, d.monthlyUsageSessions, d.annualReturnRatePct])]

export function buatTautan(d: EvaluationInput): string {
  const bita = new TextEncoder().encode(JSON.stringify(ringkas(d)))
  const isi = btoa(String.fromCharCode(...bita)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
  return `${location.origin}${location.pathname}${TANDA}${isi}`
}

const antara = (n: unknown, min: number, max: number) => typeof n === 'number' && n >= min && n <= max
const MAKS_UANG = 999_999_999_999

/** null: bukan link hitungan. 'rusak': link hitungan, tapi isinya tidak bisa dipakai. */
export function bacaTautan(hash: string): EvaluationInput | 'rusak' | null {
  if (!hash.startsWith(TANDA)) return null
  try {
    const teks = atob(hash.slice(TANDA.length).replaceAll('-', '+').replaceAll('_', '/'))
    const [versi, jenis, nama, category, priority, a, b, c, d, e, f, g] = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(teks, (x) => x.charCodeAt(0)))) as unknown[]
    if (versi !== VERSI || typeof nama !== 'string') return 'rusak'
    const beli = jenis === 'b'
    const aman = beli
      ? [a, b, c, d].every((n) => antara(n, 0, MAKS_UANG)) && antara(e, 1, 600) && antara(f, 0, 100_000)
      : antara(a, 0, MAKS_UANG) && antara(c, 1, 1000) && (d === null || antara(d, 0, 100_000)) && antara(e, 0, 100)
    if (!aman) return 'rusak'
    const umum = { ...barangBaru(beli ? 'one_time' : 'subscription'), name: nama.replace(/\p{Cc}/gu, '').slice(0, 60), category, priority }
    const calon = beli
      ? { ...umum, price: a, extraOwnershipCost: b, annualMaintenanceCost: c, resaleValue: d, lifespanMonths: e, usageCount: f, usagePeriod: g }
      : { ...umum, pricePerCycle: a, billingCycle: b, sharedMembers: c, monthlyUsageSessions: d, annualReturnRatePct: e }
    // Bentuk datanya diperiksa oleh pemeriksa cadangan yang sama, jadi link asal-asalan ditolak.
    return layanan.impor!(JSON.stringify({ schemaVersion: 1, incomeProfile: null, items: [calon], exportedAt: new Date().toISOString() })).items[0] ?? 'rusak'
  } catch { return 'rusak' }
}
