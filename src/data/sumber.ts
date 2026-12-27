// Satu-satunya pintu dari tampilan ke logika. Bentuk datanya mengikuti src/types/worthit.ts.
// Mesin hitung V1 aktif dari src/lib; bandingkan tetap stub aman untuk V1.1.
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
import { BANDING_DUMMY, HASIL_DUMMY } from './hasilDummy'
import { contohUntuk } from './preset'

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

/** Stub V1.1: id barang tersimpan berbentuk "gym--1766...", dipakai hanya oleh `bandingkan`. */
const asal = (i: EvaluationInput) => {
  const id = i.id.split('--')[0]
  return HASIL_DUMMY[id]?.type === i.type ? id : contohUntuk(i.type).id
}

export const layanan: Layanan = {
  evaluasi: (input, profil) => evaluasiPembelian(input, profil),
  hitungUpah: (profil) => hitungUpahRiil(profil),
  // Stub aman V1.1 (tab Adu opsi belum diaktifkan di V1).
  bandingkan: (kiri, kanan) => {
    const [a, b] = [asal(kiri), asal(kanan)]
    const h = BANDING_DUMMY[`${a}|${b}`]
    return h
      ? { ...h, leftItemId: kiri.id, rightItemId: kanan.id, winnerItemId: h.winnerItemId === a ? kiri.id : kanan.id }
      : { leftItemId: kiri.id, rightItemId: kanan.id, winnerItemId: null, monthlyCostDelta: 0, breakEvenMonths: null, explanation: 'Biaya bulanannya sama.' }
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
