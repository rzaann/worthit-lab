import { describe, expect, it } from 'vitest'
import type { IncomeProfile } from '../types/worthit'
import {
  hitungJamKerjaPerHari,
  hitungUpahRiil,
  konversiKeWaktuKerja,
} from '../lib'

const PROFIL_BULANAN: IncomeProfile = {
  mode: 'monthly',
  currency: 'IDR',
  netAmount: 4_500_000,
  workHoursPerWeek: 40,
  commuteHoursPerWeek: 5,
  monthlyWorkCost: 300_000,
  updatedAt: '2026-12-26T00:00:00.000Z',
}

describe('Real Hourly Wage (upah.ts)', () => {
  it('menghitung mode monthly dengan pengurang biaya kerja dan jam komuting', () => {
    const hasil = hitungUpahRiil(PROFIL_BULANAN)

    expect(hasil.status).toBe('ok')
    expect(hasil.monthlyNetIncome).toBe(4_500_000)
    expect(hasil.monthlyDisposableWorkIncome).toBe(4_200_000)
    expect(hasil.monthlyTotalWorkHours).toBe(194.85)
    expect(hasil.nominalHourlyWage).toBe(25_981.52)
    expect(hasil.effectiveHourlyWage).toBe(21_555.04)
    expect(hasil.workCostLeakRatioPct).toBe(6.67)
  })

  it('menghitung mode allowance sama seperti pemasukan bulanan', () => {
    const hasil = hitungUpahRiil({
      ...PROFIL_BULANAN,
      mode: 'allowance',
      netAmount: 2_000_000,
      workHoursPerWeek: 25,
      commuteHoursPerWeek: 5,
      monthlyWorkCost: 200_000,
    })

    expect(hasil.status).toBe('ok')
    expect(hasil.monthlyNetIncome).toBe(2_000_000)
    expect(hasil.monthlyDisposableWorkIncome).toBe(1_800_000)
    expect(hasil.monthlyTotalWorkHours).toBe(129.9)
    expect(hasil.effectiveHourlyWage).toBe(13_856.81)
  })

  it('menghitung mode hourly berdasarkan jam kerja per minggu x 4.33', () => {
    const hasil = hitungUpahRiil({
      ...PROFIL_BULANAN,
      mode: 'hourly',
      netAmount: 50_000,
      workHoursPerWeek: 30,
      commuteHoursPerWeek: 5,
      monthlyWorkCost: 495_000,
    })

    expect(hasil.status).toBe('ok')
    expect(hasil.monthlyNetIncome).toBe(6_495_000)
    expect(hasil.monthlyDisposableWorkIncome).toBe(6_000_000)
    expect(hasil.monthlyTotalWorkHours).toBe(151.55)
    expect(hasil.effectiveHourlyWage).toBe(39_590.89)
  })

  it('menangani profil null atau jam kerja 0 secara aman tanpa NaN/Infinity', () => {
    const dariNull = hitungUpahRiil(null)
    expect(dariNull.status).toBe('missing_income_profile')
    expect(dariNull.effectiveHourlyWage).toBeNull()
    expect(dariNull.nominalHourlyWage).toBeNull()

    const jamNol = hitungUpahRiil({
      ...PROFIL_BULANAN,
      workHoursPerWeek: 0,
      commuteHoursPerWeek: 0,
    })
    expect(jamNol.status).toBe('missing_income_profile')
    expect(jamNol.effectiveHourlyWage).toBeNull()
    expect(Number.isFinite(jamNol.monthlyTotalWorkHours)).toBe(true)
  })

  it('menangani ongkos kerja >= pemasukan sebagai non_positive_wage', () => {
    const hasil = hitungUpahRiil({
      ...PROFIL_BULANAN,
      netAmount: 2_000_000,
      monthlyWorkCost: 2_500_000,
    })

    expect(hasil.status).toBe('non_positive_wage')
    expect(hasil.effectiveHourlyWage).toBeNull()
    expect(hasil.monthlyDisposableWorkIncome).toBe(-500_000)
  })

  it('mengonversi harga ke jam kerja, hari kerja, dan porsi pemasukan secara akurat', () => {
    expect(hitungJamKerjaPerHari(PROFIL_BULANAN)).toBe(8)
    expect(hitungJamKerjaPerHari(null)).toBe(8)
    expect(hitungJamKerjaPerHari({ ...PROFIL_BULANAN, workHoursPerWeek: 0 })).toBe(8)

    const waktu = konversiKeWaktuKerja(900_000, PROFIL_BULANAN)
    expect(waktu.status).toBe('ok')
    expect(waktu.hours).toBe(41.75)
    expect(waktu.workDays).toBe(5.22)
    expect(waktu.percentOfMonthlyIncome).toBe(20)

    const tanpaProfil = konversiKeWaktuKerja(900_000, null)
    expect(tanpaProfil).toEqual({
      status: 'missing_income_profile',
      hours: null,
      workDays: null,
      percentOfMonthlyIncome: null,
    })
  })
})
