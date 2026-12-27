import type {
  BillingCycle,
  OpportunityCostProjection,
  SubscriptionInput,
  SubscriptionMetrics,
} from '../types/worthit'
import { WEEKS_PER_MONTH, roundTo, safeNumber } from './konstanta'

export function hitungAnggotaPatungan(sharedMembers: number): number {
  const safe = safeNumber(sharedMembers, 1)
  return Math.max(1, Math.floor(safe))
}

export function konversiSiklusKeBulanan(amountPerCycle: number, cycle: BillingCycle): number {
  const safeAmount = Math.max(0, safeNumber(amountPerCycle, 0))
  switch (cycle) {
    case 'weekly':
      return safeAmount * WEEKS_PER_MONTH
    case 'monthly':
      return safeAmount
    case 'quarterly':
      return safeAmount / 3
    case 'yearly':
      return safeAmount / 12
  }
}

export function hitungOpportunityCost(
  monthlyAmount: number,
  annualReturnRatePct: number,
): OpportunityCostProjection {
  const p = Math.max(0, safeNumber(monthlyAmount, 0))
  const ratePct = Math.max(0, safeNumber(annualReturnRatePct, 0))

  const futureValue = (months: number): number => {
    if (p === 0) return 0
    if (ratePct === 0) return p * months
    const monthlyRate = ratePct / 100 / 12
    return p * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate)
  }

  return {
    annualReturnRatePct: roundTo(ratePct, 2),
    oneYear: roundTo(futureValue(12), 2),
    threeYears: roundTo(futureValue(36), 2),
    fiveYears: roundTo(futureValue(60), 2),
  }
}

export function hitungMetrikLangganan(input: SubscriptionInput): SubscriptionMetrics {
  const pricePerCycle = Math.max(0, safeNumber(input.pricePerCycle, 0))
  const members = hitungAnggotaPatungan(input.sharedMembers)
  const effectivePricePerCycleRaw = pricePerCycle / members
  const monthlyEquivalentRaw = konversiSiklusKeBulanan(
    effectivePricePerCycleRaw,
    input.billingCycle,
  )

  const sessions =
    input.monthlyUsageSessions === null
      ? null
      : Math.max(0, safeNumber(input.monthlyUsageSessions, 0))

  const costPerSession =
    sessions !== null && sessions > 0
      ? roundTo(monthlyEquivalentRaw / sessions, 2)
      : null

  return {
    kind: 'subscription',
    effectivePricePerCycle: roundTo(effectivePricePerCycleRaw, 2),
    monthlyEquivalent: roundTo(monthlyEquivalentRaw, 2),
    annualCost: roundTo(monthlyEquivalentRaw * 12, 2),
    threeYearCost: roundTo(monthlyEquivalentRaw * 36, 2),
    fiveYearCost: roundTo(monthlyEquivalentRaw * 60, 2),
    costPerSession,
    opportunityCost: hitungOpportunityCost(monthlyEquivalentRaw, input.annualReturnRatePct),
  }
}
