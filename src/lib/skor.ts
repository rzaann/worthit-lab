import { BENCHMARK } from '../data/benchmark'
import type {
  EvaluationInput,
  EvaluationReason,
  EvaluationResult,
  ImpulseChecklist,
  IncomeProfile,
  OneTimeMetrics,
  PriorityLevel,
  RealHourlyWageResult,
  ScoreFactor,
  SubscriptionMetrics,
  VerdictLevel,
  WorkTimeEquivalent,
} from '../types/worthit'
import { hitungMetrikBeliSekali } from './beliSekali'
import {
  SCORE_WEIGHTS,
  VERDICT_THRESHOLDS,
  addDaysIsoDate,
  clamp,
  formatAngkaId,
  formatRupiahText,
  roundTo,
  safeNumber,
} from './konstanta'
import { hitungMetrikLangganan } from './langganan'
import { hitungUpahRiil, konversiKeWaktuKerja } from './upah'

export function tentukanVerdict(score: number): VerdictLevel {
  const safe = clamp(safeNumber(score, 0), 0, 100)
  if (safe >= VERDICT_THRESHOLDS.worth_it) return 'worth_it'
  if (safe >= VERDICT_THRESHOLDS.consider) return 'consider'
  if (safe >= VERDICT_THRESHOLDS.rethink) return 'rethink'
  return 'skip'
}

export function analisisCeklisImpulsif(check: ImpulseChecklist | null): {
  warningCount: number
  warningLabels: string[]
} {
  if (!check) {
    return { warningCount: 0, warningLabels: [] }
  }

  const warningLabels: string[] = []
  if (check.alreadyOwnSimilar) warningLabels.push('sudah punya yang mirip')
  if (!check.wouldBuyWithoutDiscount) warningLabels.push('hanya tertarik karena diskon')
  if (!check.canPayCashWithoutDebt) warningLabels.push('butuh utang atau paylater')
  if (!check.hasSpaceAndTimeToUse) warningLabels.push('belum punya ruang/waktu pakai')
  if (!check.stillWantAfterSleep) warningLabels.push('belum yakin setelah tidur semalam')

  return {
    warningCount: warningLabels.length,
    warningLabels,
  }
}

export function hitungMasaTunggu(
  upfrontCost: number,
  monthlyNetIncome: number,
  priority: PriorityLevel,
  impulseCheck: ImpulseChecklist | null,
): number {
  const cost = Math.max(0, safeNumber(upfrontCost, 0))
  if (cost <= 0) return 0

  let days: number
  if (monthlyNetIncome > 0) {
    const ratioPct = (cost / monthlyNetIncome) * 100
    if (ratioPct < 2) days = 0
    else if (ratioPct < 10) days = 3
    else if (ratioPct < 25) days = 7
    else if (ratioPct < 50) days = 14
    else days = 30
  } else {
    if (cost < 100_000) days = 0
    else if (cost < 500_000) days = 3
    else if (cost < 2_000_000) days = 7
    else if (cost < 5_000_000) days = 14
    else days = 30
  }

  if (priority === 'need' && impulseCheck?.alreadyOwnSimilar !== true) {
    days = Math.min(days, 3)
  }

  return days
}

function skorEfisiensiBiaya(
  input: EvaluationInput,
  unitCost: number | null,
  isFreeItem: boolean,
): ScoreFactor {
  const benchmark = BENCHMARK[input.category] ?? BENCHMARK.other
  const goodMax = Math.max(1, benchmark.goodCostPerUseMax)
  const fairMax = Math.max(goodMax + 1, benchmark.fairCostPerUseMax)

  if (isFreeItem) {
    return {
      key: 'cost_efficiency',
      label: 'Biaya tiap pakai',
      score: 100,
      weight: SCORE_WEIGHTS.cost_efficiency,
      detail: 'Gratis (Rp 0), sangat hemat',
    }
  }

  if (unitCost === null) {
    return {
      key: 'cost_efficiency',
      label: 'Biaya tiap pakai',
      score: 20,
      weight: SCORE_WEIGHTS.cost_efficiency,
      detail: 'Belum ada rencana pemakaian sehingga biaya tiap pakai belum bisa dihitung',
    }
  }

  if (unitCost === 0) {
    return {
      key: 'cost_efficiency',
      label: 'Biaya tiap pakai',
      score: 100,
      weight: SCORE_WEIGHTS.cost_efficiency,
      detail: 'Biaya bersih Rp 0 tiap pakai',
    }
  }

  let score: number
  let detail: string

  if (unitCost <= goodMax) {
    score = 100 - (unitCost / goodMax) * 20
    detail = `${formatRupiahText(unitCost)} tiap pakai, patokan bagus di bawah ${formatRupiahText(goodMax)}`
  } else if (unitCost <= fairMax) {
    const ratio = (unitCost - goodMax) / (fairMax - goodMax)
    score = 80 - ratio * 35
    detail = `${formatRupiahText(unitCost)} tiap pakai, di atas patokan bagus (${formatRupiahText(goodMax)})`
  } else {
    const excessRatio = (unitCost - fairMax) / (fairMax * 2)
    score = clamp(45 - excessRatio * 45, 0, 45)
    detail = `${formatRupiahText(unitCost)} tiap pakai, melewati patokan wajar (${formatRupiahText(fairMax)})`
  }

  return {
    key: 'cost_efficiency',
    label: 'Biaya tiap pakai',
    score: roundTo(clamp(score, 0, 100), 2),
    weight: SCORE_WEIGHTS.cost_efficiency,
    detail,
  }
}

function skorBebanJamKerja(
  type: EvaluationInput['type'],
  workTime: WorkTimeEquivalent,
  isFreeItem: boolean,
): ScoreFactor {
  if (isFreeItem) {
    return {
      key: 'work_time_burden',
      label: 'Beban jam kerja',
      score: 100,
      weight: SCORE_WEIGHTS.work_time_burden,
      detail: 'Tidak mengorbankan jam kerja karena biayanya Rp 0',
    }
  }

  if (workTime.status === 'missing_income_profile' || workTime.hours === null) {
    if (workTime.status === 'non_positive_wage') {
      return {
        key: 'work_time_burden',
        label: 'Beban jam kerja',
        score: 20,
        weight: SCORE_WEIGHTS.work_time_burden,
        detail: 'Ongkos kerja melebihi pemasukan sehingga beban jam kerja terlalu tinggi',
      }
    }
    return {
      key: 'work_time_burden',
      label: 'Beban jam kerja',
      score: 60,
      weight: SCORE_WEIGHTS.work_time_burden,
      detail: 'Profil pemasukan belum diisi, jadi dinilai netral',
    }
  }

  const hours = Math.max(0, workTime.hours)
  let score: number

  if (type === 'one_time') {
    if (hours <= 8) score = 100 - (hours / 8) * 10
    else if (hours <= 40) score = 90 - ((hours - 8) / 32) * 38
    else if (hours <= 80) score = 52 - ((hours - 40) / 40) * 27
    else score = clamp(25 - ((hours - 80) / 80) * 25, 0, 25)
  } else {
    if (hours <= 2) score = 100 - (hours / 2) * 5
    else if (hours <= 10) score = 95 - ((hours - 2) / 8) * 20
    else if (hours <= 25) score = 75 - ((hours - 10) / 15) * 40
    else score = clamp(35 - ((hours - 25) / 35) * 35, 0, 35)
  }

  const suffix = type === 'one_time' ? 'di awal' : 'tiap bulan'

  return {
    key: 'work_time_burden',
    label: 'Beban jam kerja',
    score: roundTo(clamp(score, 0, 100), 2),
    weight: SCORE_WEIGHTS.work_time_burden,
    detail: `Setara ${formatAngkaId(hours, 1)} jam kerja ${suffix}`,
  }
}

function skorPorsiPemasukan(
  upah: RealHourlyWageResult,
  effectiveWorkTime: WorkTimeEquivalent,
  monthlyCost: number,
  isFreeItem: boolean,
): ScoreFactor {
  if (isFreeItem || monthlyCost <= 0) {
    return {
      key: 'income_share',
      label: 'Porsi pemasukan',
      score: 100,
      weight: SCORE_WEIGHTS.income_share,
      detail: '0% dari pemasukan sebulan karena biaya bersih Rp 0',
    }
  }

  if (upah.status === 'missing_income_profile') {
    return {
      key: 'income_share',
      label: 'Porsi pemasukan',
      score: 60,
      weight: SCORE_WEIGHTS.income_share,
      detail: 'Profil pemasukan belum diisi, jadi dinilai netral',
    }
  }

  if (upah.monthlyNetIncome <= 0) {
    return {
      key: 'income_share',
      label: 'Porsi pemasukan',
      score: 20,
      weight: SCORE_WEIGHTS.income_share,
      detail: 'Pemasukan bulanan belum positif',
    }
  }

  const pct =
    effectiveWorkTime.percentOfMonthlyIncome !== null
      ? Math.max(0, effectiveWorkTime.percentOfMonthlyIncome)
      : roundTo((monthlyCost / upah.monthlyNetIncome) * 100, 2)

  let score: number
  if (pct <= 2) score = 100 - (pct / 2) * 10
  else if (pct <= 5) score = 90 - ((pct - 2) / 3) * 15
  else if (pct <= 10) score = 75 - ((pct - 5) / 5) * 25
  else if (pct <= 25) score = 50 - ((pct - 10) / 15) * 35
  else score = clamp(15 - ((pct - 25) / 25) * 15, 0, 15)

  return {
    key: 'income_share',
    label: 'Porsi pemasukan',
    score: roundTo(clamp(score, 0, 100), 2),
    weight: SCORE_WEIGHTS.income_share,
    detail: `${formatAngkaId(pct, 1)}% dari pemasukan sebulan`,
  }
}

function skorPrioritas(priority: PriorityLevel): ScoreFactor {
  const map: Record<PriorityLevel, { score: number; detail: string }> = {
    investment: { score: 95, detail: 'Kamu anggap investasi diri' },
    need: { score: 85, detail: 'Kamu anggap kebutuhan' },
    want: { score: 45, detail: 'Kamu anggap keinginan' },
  }
  const chosen = map[priority]

  return {
    key: 'priority_fit',
    label: 'Prioritas',
    score: chosen.score,
    weight: SCORE_WEIGHTS.priority_fit,
    detail: chosen.detail,
  }
}

function skorRisikoImpulsif(
  impulseCheck: ImpulseChecklist | null,
  warningCount: number,
): ScoreFactor {
  if (!impulseCheck) {
    return {
      key: 'impulse_risk',
      label: 'Risiko impulsif',
      score: 75,
      weight: SCORE_WEIGHTS.impulse_risk,
      detail: 'Ceklis belum diisi, jadi dinilai netral',
    }
  }

  const score = clamp(100 - warningCount * 20, 0, 100)
  const detail =
    warningCount === 0
      ? 'Lolos semua 5 ceklis anti-impulsif'
      : `Ada ${warningCount} dari 5 tanda belanja impulsif`

  return {
    key: 'impulse_risk',
    label: 'Risiko impulsif',
    score,
    weight: SCORE_WEIGHTS.impulse_risk,
    detail,
  }
}

function buatAlasan(params: {
  input: EvaluationInput
  metrics: OneTimeMetrics | SubscriptionMetrics
  upah: RealHourlyWageResult
  upfrontWorkTime: WorkTimeEquivalent
  effectiveWorkTime: WorkTimeEquivalent
  unitCost: number | null
  isFreeItem: boolean
  impulseWarningCount: number
  impulseWarningLabels: string[]
}): EvaluationReason[] {
  const {
    input,
    metrics,
    upah,
    upfrontWorkTime,
    effectiveWorkTime,
    unitCost,
    isFreeItem,
    impulseWarningCount,
    impulseWarningLabels,
  } = params
  const benchmark = BENCHMARK[input.category] ?? BENCHMARK.other
  const reasons: EvaluationReason[] = []

  if (isFreeItem) {
    reasons.push({
      code: 'free_item',
      tone: 'positive',
      message: 'Item ini gratis (Rp 0) sehingga tidak membebani arus kasmu.',
    })
  } else if (metrics.kind === 'one_time' && metrics.isResaleProfit) {
    reasons.push({
      code: 'resale_profit',
      tone: 'positive',
      message: 'Estimasi harga jual kembalinya melebihi total biaya kepemilikan.',
    })
  }

  if (unitCost === null) {
    reasons.push({
      code: 'usage_zero',
      tone: 'warning',
      message: 'Rencana pemakaian masih 0, jadi biaya per pakainya belum bisa dihitung.',
    })
  } else if (!isFreeItem) {
    if (unitCost <= benchmark.goodCostPerUseMax) {
      reasons.push({
        code: 'cpu_good',
        tone: 'positive',
        message: `Biaya ${formatRupiahText(unitCost)} tiap pakai masih di bawah patokan bagus kategori ini (${formatRupiahText(benchmark.goodCostPerUseMax)}).`,
      })
    } else if (unitCost <= benchmark.fairCostPerUseMax) {
      reasons.push({
        code: 'cpu_fair',
        tone: 'neutral',
        message: `Biaya ${formatRupiahText(unitCost)} tiap pakai di atas patokan bagus (${formatRupiahText(benchmark.goodCostPerUseMax)}), tapi masih dalam batas wajar.`,
      })
    } else {
      reasons.push({
        code: 'cpu_high',
        tone: 'warning',
        message: `Biaya ${formatRupiahText(unitCost)} tiap pakai melewati batas wajar kategori ini (${formatRupiahText(benchmark.fairCostPerUseMax)}).`,
      })
    }
  }

  if (!isFreeItem) {
    if (upah.status === 'ok' && effectiveWorkTime.percentOfMonthlyIncome !== null) {
      const pct = effectiveWorkTime.percentOfMonthlyIncome
      const hoursFocus =
        input.type === 'subscription' ? effectiveWorkTime.hours : upfrontWorkTime.hours
      const jamTeks =
        hoursFocus !== null
          ? ` (setara ${formatAngkaId(hoursFocus, 1)} jam kerja${input.type === 'subscription' ? ' per bulan' : ''})`
          : ''

      if (pct <= 3) {
        reasons.push({
          code: 'income_light',
          tone: 'positive',
          message: `Hanya memakan ${formatAngkaId(pct, 1)}% pemasukan bulananmu${jamTeks}.`,
        })
      } else if (pct <= 10) {
        reasons.push({
          code: 'income_moderate',
          tone: 'neutral',
          message: `Memakan ${formatAngkaId(pct, 1)}% pemasukan bulananmu${jamTeks}.`,
        })
      } else {
        reasons.push({
          code: 'income_heavy',
          tone: 'warning',
          message: `Cukup berat: memakan ${formatAngkaId(pct, 1)}% pemasukan bulananmu${jamTeks}.`,
        })
      }
    } else if (upah.status === 'non_positive_wage') {
      reasons.push({
        code: 'non_positive_wage',
        tone: 'warning',
        message: 'Ongkos kerjamu melebihi pemasukan bulanan; periksa lagi profil pemasukan.',
      })
    } else {
      reasons.push({
        code: 'missing_profile',
        tone: 'neutral',
        message: 'Isi profil pemasukan supaya beban jam kerja dan porsi gajinya ikut terhitung.',
      })
    }
  }

  if (metrics.kind === 'subscription' && metrics.annualCost > 0) {
    reasons.push({
      code: 'subscription_horizon',
      tone: metrics.threeYearCost >= 10_000_000 ? 'warning' : 'neutral',
      message: `Kalau lanjut 3 tahun, total keluar ${formatRupiahText(metrics.threeYearCost)}${metrics.opportunityCost.annualReturnRatePct > 0 ? ` (nilai peluang ${formatRupiahText(metrics.opportunityCost.threeYears)})` : ''}.`,
    })
  }

  if (input.impulseCheck === null) {
    reasons.push({
      code: 'impulse_unchecked',
      tone: 'neutral',
      message: 'Isi ceklis anti-impulsif biar skornya lebih sesuai kondisimu.',
    })
  } else if (impulseWarningCount === 0) {
    reasons.push({
      code: 'impulse_clear',
      tone: 'positive',
      message: 'Lolos semua 5 pertanyaan ceklis anti-impulsif.',
    })
  } else {
    const contoh = impulseWarningLabels.slice(0, 2).join(' dan ')
    reasons.push({
      code: 'impulse_warning',
      tone: 'warning',
      message: `Ada ${impulseWarningCount} tanda impulsif: ${contoh}.`,
    })
  }

  return reasons
}

export function evaluasiPembelian(
  input: EvaluationInput,
  profil: IncomeProfile | null,
  sekarang: Date = new Date(),
): EvaluationResult {
  const upah = hitungUpahRiil(profil)

  const metrics: OneTimeMetrics | SubscriptionMetrics =
    input.type === 'one_time'
      ? hitungMetrikBeliSekali(input)
      : hitungMetrikLangganan(input)

  const upfrontAmount =
    input.type === 'one_time'
      ? Math.max(0, safeNumber(input.price, 0))
      : (metrics as SubscriptionMetrics).effectivePricePerCycle

  const monthlyCost =
    metrics.kind === 'one_time' ? metrics.costPerMonth : metrics.monthlyEquivalent

  const unitCost =
    metrics.kind === 'one_time' ? metrics.costPerUse : metrics.costPerSession

  const isFreeItem =
    metrics.kind === 'one_time'
      ? metrics.grossTotalCost === 0
      : metrics.monthlyEquivalent === 0

  const upfrontWorkTime = konversiKeWaktuKerja(upfrontAmount, profil)
  const effectiveWorkTime = konversiKeWaktuKerja(monthlyCost, profil)

  const { warningCount: impulseWarningCount, warningLabels: impulseWarningLabels } =
    analisisCeklisImpulsif(input.impulseCheck)

  const primaryWorkTime =
    input.type === 'subscription' ? effectiveWorkTime : upfrontWorkTime

  const scoreBreakdown: ScoreFactor[] = [
    skorEfisiensiBiaya(input, unitCost, isFreeItem),
    skorBebanJamKerja(input.type, primaryWorkTime, isFreeItem),
    skorPorsiPemasukan(upah, effectiveWorkTime, monthlyCost, isFreeItem),
    skorPrioritas(input.priority),
    skorRisikoImpulsif(input.impulseCheck, impulseWarningCount),
  ]

  const weightedTotal = scoreBreakdown.reduce(
    (sum, factor) => sum + factor.score * factor.weight,
    0,
  )
  const score = Math.round(clamp(weightedTotal, 0, 100))
  const verdict = tentukanVerdict(score)

  const recommendedCoolingOffDays = hitungMasaTunggu(
    upfrontAmount,
    upah.monthlyNetIncome,
    input.priority,
    input.impulseCheck,
  )
  const recommendedReviewDate =
    recommendedCoolingOffDays > 0
      ? addDaysIsoDate(recommendedCoolingOffDays, sekarang)
      : null

  const reasons = buatAlasan({
    input,
    metrics,
    upah,
    upfrontWorkTime,
    effectiveWorkTime,
    unitCost,
    isFreeItem,
    impulseWarningCount,
    impulseWarningLabels,
  })

  const summary = isFreeItem
    ? 'Item gratis (Rp 0) dengan beban Rp 0 per bulan.'
    : unitCost !== null
      ? `${formatRupiahText(unitCost)} tiap pakai dan ${formatRupiahText(monthlyCost)} per bulan.`
      : `Pemakaian belum terisi; beban rata-rata ${formatRupiahText(monthlyCost)} per bulan.`

  return {
    itemId: input.id,
    type: input.type,
    score,
    verdict,
    summary,
    recommendedCoolingOffDays,
    recommendedReviewDate,
    headlineCost: unitCost,
    upfrontWorkTime,
    effectiveWorkTime,
    metrics,
    scoreBreakdown,
    reasons,
    impulseWarningCount,
  }
}
