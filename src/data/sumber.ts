// Satu-satunya pintu dari tampilan ke logika. Bentuk datanya mengikuti src/types/worthit.ts.
// Mesin hitung dari src/lib. `bandingkan` menggabungkan dua hasil `evaluasi`, tanpa rumus biaya baru.
import type {
  ComparisonPairResult,
  EvaluationInput,
  EvaluationResult,
  IncomeProfile,
  RealHourlyWageResult,
  WorthItState,
} from '../types/worthit'
import {
  eksporCadangan,
  evaluasiPembelian,
  hitungUpahRiil,
  imporCadangan,
  muatState,
  simpanState,
} from '../lib'

/** true = angka hasil masih contoh dan tidak mengikuti isian. */
export const PAKAI_DUMMY = false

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
  /** Mengembalikan peringatan kalau gagal tersimpan, null kalau berhasil. */
  simpan?(state: Pick<WorthItState, 'incomeProfile' | 'items'>): string | null
  ekspor?(state: Pick<WorthItState, 'incomeProfile' | 'items'>): string
  /** Lempar error kalau file tidak valid. */
  impor?(teks: string): Pick<WorthItState, 'incomeProfile' | 'items'>
}

export const layanan: Layanan = {
  evaluasi: (input, profil) => evaluasiPembelian(input, profil),
  hitungUpah: (profil) => hitungUpahRiil(profil),
  bandingkan: (kiri, kanan, profil) => {
    const [a, b] = [kiri, kanan].map((x) => layanan.evaluasi(x, profil))
    const selisih = biayaBulanan(a) - biayaBulanan(b)
    const pemenang = Math.abs(selisih) < 0.5 ? null : selisih < 0 ? kiri : kanan
    // Impas hanya ada antara beli putus dan langganan: bulan saat total langganan menyamai biaya bersih barangnya.
    const beli = [a, b].map((h) => h.metrics).find((m) => m.kind === 'one_time')
    const langganan = [a, b].map((h) => h.metrics).find((m) => m.kind === 'subscription')
    const impas = beli && langganan && langganan.monthlyEquivalent > 0 ? Math.ceil(beli.netTotalCost / langganan.monthlyEquivalent - 1e-4) : null
    return {
      leftItemId: kiri.id, rightItemId: kanan.id, winnerItemId: pemenang?.id ?? null, monthlyCostDelta: Math.abs(selisih), breakEvenMonths: impas,
      explanation: pemenang ? `${pemenang.name.trim() || 'Tanpa nama'} lebih ringan per bulan.` : 'Biaya bulanannya sama.',
    }
  },
  muat: () => muatState(),
  simpan: (state) => simpanState(state).warning,
  ekspor: (state) => eksporCadangan(state),
  impor: (teks) => imporCadangan(teks),
}

const biayaPakai = (h: EvaluationResult) => h.metrics.kind === 'one_time' ? h.metrics.costPerUse : h.metrics.costPerSession

/** Biaya tiap pakai kalau pemakaian 1,5 kali, sesuai rencana, dan setengahnya. Rumusnya tetap dari `evaluasi`. */
export function skenarioPakai(input: EvaluationInput, profil: IncomeProfile | null): (number | null)[] {
  return [1.5, 1, 0.5].map((f) =>
    biayaPakai(
      layanan.evaluasi(
        input.type === 'one_time'
          ? { ...input, usageCount: input.usageCount * f }
          : { ...input, monthlyUsageSessions: input.monthlyUsageSessions === null ? null : input.monthlyUsageSessions * f },
        profil,
      ),
    ),
  )
}

export const biayaBulanan = (h: EvaluationResult) => h.metrics.kind === 'one_time' ? h.metrics.costPerMonth : h.metrics.monthlyEquivalent
