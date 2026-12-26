import type { OneTimeInput, OneTimeMetrics, UsagePeriod } from '../types/worthit'
import { DAYS_PER_MONTH, WEEKS_PER_MONTH, roundTo, safeNumber } from './konstanta'

export function hitungTotalPemakaianRaw(
  usageCount: number,
  usagePeriod: UsagePeriod,
  lifespanMonths: number,
): number {
  const count = Math.max(0, safeNumber(usageCount, 0))
  const months = Math.max(0, safeNumber(lifespanMonths, 0))

  if (count === 0) return 0
  if (usagePeriod === 'total') return count
  if (months === 0) return 0

  switch (usagePeriod) {
    case 'day':
      return count * months * DAYS_PER_MONTH
    case 'week':
      return count * months * WEEKS_PER_MONTH
    case 'month':
      return count * months
    case 'year':
      return count * (months / 12)
  }
}

export function hitungMetrikBeliSekali(input: OneTimeInput): OneTimeMetrics {
  const price = Math.max(0, safeNumber(input.price, 0))
  const extraOwnershipCost = Math.max(0, safeNumber(input.extraOwnershipCost, 0))
  const annualMaintenanceCost = Math.max(0, safeNumber(input.annualMaintenanceCost, 0))
  const resaleValue = Math.max(0, safeNumber(input.resaleValue, 0))
  const lifespanMonths = Math.max(0, safeNumber(input.lifespanMonths, 0))

  const totalMaintenance = annualMaintenanceCost * (lifespanMonths / 12)
  const grossTotalCostRaw = price + extraOwnershipCost + totalMaintenance
  const isResaleProfit = resaleValue > grossTotalCostRaw
  const netTotalCostRaw = Math.max(0, grossTotalCostRaw - resaleValue)

  const totalUsesRaw = hitungTotalPemakaianRaw(
    input.usageCount,
    input.usagePeriod,
    lifespanMonths,
  )

  const costPerUse =
    totalUsesRaw > 0 ? roundTo(netTotalCostRaw / totalUsesRaw, 2) : null
  const costPerMonth =
    lifespanMonths > 0
      ? roundTo(netTotalCostRaw / lifespanMonths, 2)
      : roundTo(netTotalCostRaw, 2)
  const costPerDay =
    lifespanMonths > 0
      ? roundTo(netTotalCostRaw / (lifespanMonths * DAYS_PER_MONTH), 2)
      : roundTo(netTotalCostRaw, 2)

  return {
    kind: 'one_time',
    grossTotalCost: roundTo(grossTotalCostRaw, 2),
    netTotalCost: roundTo(netTotalCostRaw, 2),
    totalUses: roundTo(totalUsesRaw, 2),
    costPerUse,
    costPerDay,
    costPerMonth,
    isResaleProfit,
  }
}
