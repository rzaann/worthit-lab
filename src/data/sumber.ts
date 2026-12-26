// Satu-satunya pintu dari tampilan ke logika. Bentuk datanya mengikuti src/types/worthit.ts.
// Saat src/lib siap: isi `layanan` dengan fungsi asli dan ubah PAKAI_DUMMY ke false.
import type { ComparisonPairResult, EvaluationInput, EvaluationResult, IncomeProfile, RealHourlyWageResult, WorkTimeEquivalent, WorthItState } from '../types/worthit'
import { BANDING_DUMMY, HASIL_DUMMY, SKENARIO_DUMMY, UPAH_DUMMY } from './hasilDummy'
import { contohUntuk } from './preset'

/** true = angka hasil masih contoh dan tidak mengikuti isian. */
export const PAKAI_DUMMY = true

export interface Layanan {
  /**
   * upfrontWorkTime dipakai tampilan untuk harga beli barang,
   * effectiveWorkTime untuk biaya langganan per bulan.
   */
  evaluasi(input: EvaluationInput, profil: IncomeProfile | null): EvaluationResult
  hitungUpah(profil: IncomeProfile): RealHourlyWageResult
  bandingkan(kiri: EvaluationInput, kanan: EvaluationInput, profil: IncomeProfile | null): ComparisonPairResult
  // Opsional. Selama belum diisi, daftar hilang saat refresh dan tombol cadangan tidak muncul.
  muat?(): WorthItState
  simpan?(state: Pick<WorthItState, 'incomeProfile' | 'items'>): void
  ekspor?(state: Pick<WorthItState, 'incomeProfile' | 'items'>): string
  /** Lempar error kalau file tidak valid. */
  impor?(teks: string): Pick<WorthItState, 'incomeProfile' | 'items'>
}

// ---- Bagian dummy, hapus bersama hasilDummy.ts ----
/** Id barang tersimpan berbentuk "gym--1766...", jadi contoh asalnya tetap ketahuan. */
const asal = (i: EvaluationInput) => {
  const id = i.id.split('--')[0]
  return HASIL_DUMMY[id]?.type === i.type ? id : contohUntuk(i.type).id
}
const tanpaProfil: WorkTimeEquivalent = { status: 'missing_income_profile', hours: null, workDays: null, percentOfMonthlyIncome: null }
const tanggalNanti = (hari: number) => { const t = new Date(); t.setDate(t.getDate() + hari); return t.toLocaleDateString('sv-SE') }

export const layanan: Layanan = {
  evaluasi: (input, profil) => {
    const h = HASIL_DUMMY[asal(input)]
    const hari = h.recommendedCoolingOffDays
    return { ...h, itemId: input.id, recommendedReviewDate: hari > 0 ? tanggalNanti(hari) : null, ...(profil ? {} : { upfrontWorkTime: tanpaProfil, effectiveWorkTime: tanpaProfil }) }
  },
  hitungUpah: () => UPAH_DUMMY,
  bandingkan: (kiri, kanan) => {
    const [a, b] = [asal(kiri), asal(kanan)]
    const h = BANDING_DUMMY[`${a}|${b}`]
    return h ? { ...h, leftItemId: kiri.id, rightItemId: kanan.id, winnerItemId: h.winnerItemId === a ? kiri.id : kanan.id }
      : { leftItemId: kiri.id, rightItemId: kanan.id, winnerItemId: null, monthlyCostDelta: 0, breakEvenMonths: null, explanation: 'Biaya bulanannya sama.' }
  },
}
// ---- Akhir bagian dummy ----

const biayaPakai = (h: EvaluationResult) => h.metrics.kind === 'one_time' ? h.metrics.costPerUse : h.metrics.costPerSession

/** Biaya tiap pakai kalau pemakaian 1,5 kali, sesuai rencana, dan setengahnya. Rumusnya tetap dari `evaluasi`. */
export function skenarioPakai(input: EvaluationInput, profil: IncomeProfile | null): (number | null)[] {
  if (PAKAI_DUMMY) return SKENARIO_DUMMY[asal(input)]
  return [1.5, 1, 0.5].map((f) => biayaPakai(layanan.evaluasi(input.type === 'one_time'
    ? { ...input, usageCount: input.usageCount * f }
    : { ...input, monthlyUsageSessions: input.monthlyUsageSessions === null ? null : input.monthlyUsageSessions * f }, profil)))
}
export const biayaBulanan = (h: EvaluationResult) => h.metrics.kind === 'one_time' ? h.metrics.costPerMonth : h.metrics.monthlyEquivalent
