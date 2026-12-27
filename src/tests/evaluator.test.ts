import { describe, expect, it } from 'vitest'
import type {
  IncomeProfile,
  OneTimeInput,
  SubscriptionInput,
} from '../types/worthit'
import { PAKAI_DUMMY, layanan, skenarioPakai } from '../data/sumber'
import {
  evaluasiPembelian,
  hitungMasaTunggu,
  hitungMetrikBeliSekali,
  hitungMetrikLangganan,
  hitungOpportunityCost,
  tentukanVerdict,
} from '../lib'

const WAKTU_ACUAN = new Date(2026, 11, 26, 12, 0, 0)
const ISO_AWAL = '2026-12-26T00:00:00.000Z'

const PROFIL: IncomeProfile = {
  mode: 'monthly',
  currency: 'IDR',
  netAmount: 4_500_000,
  workHoursPerWeek: 40,
  commuteHoursPerWeek: 5,
  monthlyWorkCost: 300_000,
  updatedAt: ISO_AWAL,
}

function buatBeliSekali(overrides: Partial<OneTimeInput> = {}): OneTimeInput {
  return {
    id: 'sepatu-test',
    name: 'Sepatu lari',
    category: 'fashion',
    priority: 'investment',
    status: 'draft',
    reviewDate: null,
    notes: '',
    impulseCheck: null,
    createdAt: ISO_AWAL,
    updatedAt: ISO_AWAL,
    type: 'one_time',
    price: 900_000,
    extraOwnershipCost: 50_000,
    annualMaintenanceCost: 0,
    resaleValue: 200_000,
    lifespanMonths: 18,
    usageCount: 2,
    usagePeriod: 'week',
    ...overrides,
  }
}

function buatLangganan(overrides: Partial<SubscriptionInput> = {}): SubscriptionInput {
  return {
    id: 'gym-test',
    name: 'Gym bulanan',
    category: 'health_fitness',
    priority: 'want',
    status: 'draft',
    reviewDate: null,
    notes: '',
    impulseCheck: null,
    createdAt: ISO_AWAL,
    updatedAt: ISO_AWAL,
    type: 'subscription',
    pricePerCycle: 300_000,
    billingCycle: 'monthly',
    sharedMembers: 1,
    monthlyUsageSessions: 8,
    annualReturnRatePct: 4,
    isAutoRenew: true,
    ...overrides,
  }
}

describe('Evaluator one_time (beliSekali.ts)', () => {
  it('menghitung TCO, perawatan tahunan, resaleValue, dan cost-per-use', () => {
    const metrik = hitungMetrikBeliSekali(
      buatBeliSekali({
        price: 1_000_000,
        extraOwnershipCost: 100_000,
        annualMaintenanceCost: 120_000,
        resaleValue: 200_000,
        lifespanMonths: 24,
        usageCount: 10,
        usagePeriod: 'month',
      }),
    )

    // totalMaintenance = 120_000 * (24/12) = 240_000
    // gross = 1_000_000 + 100_000 + 240_000 = 1_340_000
    // net = 1_340_000 - 200_000 = 1_140_000
    expect(metrik.grossTotalCost).toBe(1_340_000)
    expect(metrik.netTotalCost).toBe(1_140_000)
    expect(metrik.isResaleProfit).toBe(false)
    expect(metrik.totalUses).toBe(240)
    expect(metrik.costPerUse).toBe(4_750)
    expect(metrik.costPerMonth).toBe(47_500)
    expect(metrik.costPerDay).toBe(1_560.45)
  })

  it('menghitung semua usagePeriod (day, week, month, year, total)', () => {
    expect(hitungMetrikBeliSekali(buatBeliSekali({ lifespanMonths: 12, usageCount: 1, usagePeriod: 'day' })).totalUses).toBe(365.28)
    expect(hitungMetrikBeliSekali(buatBeliSekali({ lifespanMonths: 12, usageCount: 2, usagePeriod: 'week' })).totalUses).toBe(103.92)
    expect(hitungMetrikBeliSekali(buatBeliSekali({ lifespanMonths: 12, usageCount: 5, usagePeriod: 'month' })).totalUses).toBe(60)
    expect(hitungMetrikBeliSekali(buatBeliSekali({ lifespanMonths: 24, usageCount: 10, usagePeriod: 'year' })).totalUses).toBe(20)
    expect(hitungMetrikBeliSekali(buatBeliSekali({ lifespanMonths: 0, usageCount: 15, usagePeriod: 'total' })).totalUses).toBe(15)
  })

  it('menangani resaleValue > grossTotalCost dengan isResaleProfit = true dan netTotalCost = 0', () => {
    const metrik = hitungMetrikBeliSekali(
      buatBeliSekali({
        price: 500_000,
        extraOwnershipCost: 0,
        annualMaintenanceCost: 0,
        resaleValue: 750_000,
        lifespanMonths: 12,
        usageCount: 10,
        usagePeriod: 'month',
      }),
    )

    expect(metrik.isResaleProfit).toBe(true)
    expect(metrik.netTotalCost).toBe(0)
    expect(metrik.costPerUse).toBe(0)
    expect(metrik.costPerMonth).toBe(0)
    expect(metrik.costPerDay).toBe(0)
  })

  it('menangani harga 0, usageCount = 0, dan lifespanMonths = 0 tanpa NaN/Infinity', () => {
    const gratis = evaluasiPembelian(
      buatBeliSekali({
        price: 0,
        extraOwnershipCost: 0,
        annualMaintenanceCost: 0,
        resaleValue: 0,
        lifespanMonths: 12,
        usageCount: 1,
        usagePeriod: 'week',
      }),
      PROFIL,
      WAKTU_ACUAN,
    )
    expect(gratis.metrics.kind).toBe('one_time')
    if (gratis.metrics.kind === 'one_time') {
      expect(gratis.metrics.costPerUse).toBe(0)
    }
    expect(gratis.score).toBeGreaterThanOrEqual(80)
    expect(gratis.verdict).toBe('worth_it')
    expect(gratis.reasons.some((r) => r.code === 'free_item')).toBe(true)

    const pakaiNol = hitungMetrikBeliSekali(buatBeliSekali({ usageCount: 0 }))
    expect(pakaiNol.totalUses).toBe(0)
    expect(pakaiNol.costPerUse).toBeNull()

    const umurNol = hitungMetrikBeliSekali(
      buatBeliSekali({
        price: 600_000,
        extraOwnershipCost: 0,
        resaleValue: 0,
        lifespanMonths: 0,
        usageCount: 2,
        usagePeriod: 'week',
      }),
    )
    expect(umurNol.totalUses).toBe(0)
    expect(umurNol.costPerUse).toBeNull()
    expect(umurNol.costPerMonth).toBe(600_000)
    expect(umurNol.costPerDay).toBe(600_000)
    expect(Number.isFinite(umurNol.costPerMonth)).toBe(true)
    expect(Number.isFinite(umurNol.costPerDay)).toBe(true)
  })
})

describe('Evaluator subscription (langganan.ts)', () => {
  it('mengonversi semua billingCycle dan menghitung proyeksi 1/3/5 tahun serta opportunity cost', () => {
    const bulanan = hitungMetrikLangganan(buatLangganan())
    expect(bulanan.effectivePricePerCycle).toBe(300_000)
    expect(bulanan.monthlyEquivalent).toBe(300_000)
    expect(bulanan.annualCost).toBe(3_600_000)
    expect(bulanan.threeYearCost).toBe(10_800_000)
    expect(bulanan.fiveYearCost).toBe(18_000_000)
    expect(bulanan.costPerSession).toBe(37_500)
    expect(bulanan.opportunityCost.oneYear).toBe(3_666_738.86)
    expect(bulanan.opportunityCost.threeYears).toBe(11_454_468.71)
    expect(bulanan.opportunityCost.fiveYears).toBe(19_889_693.45)

    const mingguan = hitungMetrikLangganan(
      buatLangganan({ pricePerCycle: 100_000, billingCycle: 'weekly', annualReturnRatePct: 0 }),
    )
    expect(mingguan.monthlyEquivalent).toBe(433_000)
    expect(mingguan.annualCost).toBe(5_196_000)
    expect(mingguan.opportunityCost.oneYear).toBe(5_196_000)

    const kuartalan = hitungMetrikLangganan(
      buatLangganan({ pricePerCycle: 300_000, billingCycle: 'quarterly' }),
    )
    expect(kuartalan.monthlyEquivalent).toBe(100_000)

    const tahunan = hitungMetrikLangganan(
      buatLangganan({ pricePerCycle: 1_200_000, billingCycle: 'yearly' }),
    )
    expect(tahunan.monthlyEquivalent).toBe(100_000)
  })

  it('menangani sharedMembers = 0, negatif, 1, dan > 1 secara aman', () => {
    const nol = hitungMetrikLangganan(buatLangganan({ pricePerCycle: 120_000, sharedMembers: 0 }))
    const negatif = hitungMetrikLangganan(buatLangganan({ pricePerCycle: 120_000, sharedMembers: -3 }))
    const satu = hitungMetrikLangganan(buatLangganan({ pricePerCycle: 120_000, sharedMembers: 1 }))
    const bertiga = hitungMetrikLangganan(buatLangganan({ pricePerCycle: 120_000, sharedMembers: 3 }))

    expect(nol.effectivePricePerCycle).toBe(120_000)
    expect(negatif.effectivePricePerCycle).toBe(120_000)
    expect(satu.effectivePricePerCycle).toBe(120_000)
    expect(bertiga.effectivePricePerCycle).toBe(40_000)
  })

  it('menghitung opportunity cost 0% tepat sama dengan total pokok', () => {
    const opp = hitungOpportunityCost(200_000, 0)
    expect(opp.oneYear).toBe(2_400_000)
    expect(opp.threeYears).toBe(7_200_000)
    expect(opp.fiveYears).toBe(12_000_000)
  })
})

describe('Skor transparan, verdict, cooling-off, dan integrasi sumber.ts', () => {
  it('menjaga total bobot scoreBreakdown selalu tepat 1.00 dan verdict sesuai ambang 80/60/40', () => {
    expect(tentukanVerdict(80)).toBe('worth_it')
    expect(tentukanVerdict(79)).toBe('consider')
    expect(tentukanVerdict(60)).toBe('consider')
    expect(tentukanVerdict(59)).toBe('rethink')
    expect(tentukanVerdict(40)).toBe('rethink')
    expect(tentukanVerdict(39)).toBe('skip')

    const hasilBeli = evaluasiPembelian(buatBeliSekali(), PROFIL, WAKTU_ACUAN)
    const hasilLangganan = evaluasiPembelian(buatLangganan(), null, WAKTU_ACUAN)

    for (const hasil of [hasilBeli, hasilLangganan]) {
      expect(hasil.scoreBreakdown).toHaveLength(5)
      const totalBobot = hasil.scoreBreakdown.reduce((acc, f) => acc + f.weight, 0)
      expect(totalBobot).toBeCloseTo(1.0, 10)
      expect(hasil.score).toBeGreaterThanOrEqual(0)
      expect(hasil.score).toBeLessThanOrEqual(100)
      expect(Number.isFinite(hasil.score)).toBe(true)

      const kodeAlasan = hasil.reasons.map((r) => r.code)
      expect(new Set(kodeAlasan).size).toBe(kodeAlasan.length)
    }
  })

  it('menangani profil penghasilan null dengan fallback netral dan cooling-off IDR', () => {
    const hasil = evaluasiPembelian(buatBeliSekali({ price: 1_200_000 }), null, WAKTU_ACUAN)
    const faktorJam = hasil.scoreBreakdown.find((f) => f.key === 'work_time_burden')
    const faktorPorsi = hasil.scoreBreakdown.find((f) => f.key === 'income_share')

    expect(faktorJam?.score).toBe(60)
    expect(faktorPorsi?.score).toBe(60)
    expect(hasil.upfrontWorkTime.status).toBe('missing_income_profile')
    expect(hasil.recommendedCoolingOffDays).toBe(7)
    expect(hasil.recommendedReviewDate).toBe('2027-01-02')
  })

  it('menerapkan aturan cooling-off PRD termasuk pemangkasan prioritas need tanpa duplikat', () => {
    expect(hitungMasaTunggu(50_000, 4_500_000, 'want', null)).toBe(0)
    expect(hitungMasaTunggu(200_000, 4_500_000, 'want', null)).toBe(3)
    expect(hitungMasaTunggu(600_000, 4_500_000, 'want', null)).toBe(7)
    expect(hitungMasaTunggu(1_500_000, 4_500_000, 'want', null)).toBe(14)
    expect(hitungMasaTunggu(3_000_000, 4_500_000, 'want', null)).toBe(30)

    // Prioritas need tanpa duplikat dipangkas maksimal 3 hari
    expect(hitungMasaTunggu(3_000_000, 4_500_000, 'need', null)).toBe(3)

    // Jika sudah punya yang mirip, tidak dipangkas
    expect(
      hitungMasaTunggu(3_000_000, 4_500_000, 'need', {
        alreadyOwnSimilar: true,
        wouldBuyWithoutDiscount: true,
        canPayCashWithoutDebt: true,
        hasSpaceAndTimeToUse: true,
        stillWantAfterSleep: true,
      }),
    ).toBe(30)
  })

  it('menghitung penalti ceklis anti-impulsif secara akurat', () => {
    const impulsif = evaluasiPembelian(
      buatBeliSekali({
        impulseCheck: {
          alreadyOwnSimilar: true,
          wouldBuyWithoutDiscount: false,
          canPayCashWithoutDebt: false,
          hasSpaceAndTimeToUse: false,
          stillWantAfterSleep: false,
        },
      }),
      PROFIL,
      WAKTU_ACUAN,
    )

    expect(impulsif.impulseWarningCount).toBe(5)
    expect(impulsif.scoreBreakdown.find((f) => f.key === 'impulse_risk')?.score).toBe(0)
    expect(impulsif.reasons.some((r) => r.code === 'impulse_warning')).toBe(true)
  })

  it('aman terhadap input angka negatif tanpa menghasilkan NaN atau Infinity', () => {
    const hasil = evaluasiPembelian(
      buatBeliSekali({
        price: -500_000,
        extraOwnershipCost: -100_000,
        annualMaintenanceCost: -50_000,
        resaleValue: -10_000,
        lifespanMonths: -12,
        usageCount: -5,
      }),
      {
        ...PROFIL,
        netAmount: -1_000_000,
        workHoursPerWeek: -40,
      },
      WAKTU_ACUAN,
    )

    expect(Number.isFinite(hasil.score)).toBe(true)
    expect(hasil.metrics.kind).toBe('one_time')
    if (hasil.metrics.kind === 'one_time') {
      expect(hasil.metrics.grossTotalCost).toBe(0)
      expect(hasil.metrics.netTotalCost).toBe(0)
      expect(hasil.metrics.totalUses).toBe(0)
      expect(hasil.metrics.costPerUse).toBeNull()
    }
  })

  it('sudah terintegrasi dengan src/data/sumber.ts (PAKAI_DUMMY = false)', () => {
    expect(PAKAI_DUMMY).toBe(false)

    const item = buatLangganan({ pricePerCycle: 200_000, sharedMembers: 2, monthlyUsageSessions: 10 })
    const hasil = layanan.evaluasi(item, PROFIL)
    expect(hasil.metrics.kind).toBe('subscription')
    if (hasil.metrics.kind === 'subscription') {
      expect(hasil.metrics.effectivePricePerCycle).toBe(100_000)
      expect(hasil.metrics.costPerSession).toBe(10_000)
    }

    const skenario = skenarioPakai(item, PROFIL)
    expect(skenario).toEqual([6_666.67, 10_000, 20_000])
  })
})
