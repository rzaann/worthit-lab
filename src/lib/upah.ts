import type {
  IncomeProfile,
  RealHourlyWageResult,
  WorkTimeEquivalent,
} from '../types/worthit'
import {
  DEFAULT_WORK_HOURS_PER_DAY,
  WEEKS_PER_MONTH,
  roundTo,
  safeNumber,
} from './konstanta'

export function hitungJamKerjaPerHari(profil: IncomeProfile | null): number {
  if (!profil) return DEFAULT_WORK_HOURS_PER_DAY
  const workHoursPerWeek = safeNumber(profil.workHoursPerWeek, 0)
  const perDay = workHoursPerWeek / 5
  return perDay > 0 ? perDay : DEFAULT_WORK_HOURS_PER_DAY
}

interface UpahDetailInternal {
  result: RealHourlyWageResult
  exactEffectiveHourlyWage: number | null
  exactMonthlyNetIncome: number
}

function hitungUpahInternal(profil: IncomeProfile | null): UpahDetailInternal {
  if (!profil) {
    return {
      result: {
        status: 'missing_income_profile',
        effectiveHourlyWage: null,
        nominalHourlyWage: null,
        monthlyNetIncome: 0,
        monthlyDisposableWorkIncome: 0,
        monthlyTotalWorkHours: 0,
        workCostLeakRatioPct: 0,
      },
      exactEffectiveHourlyWage: null,
      exactMonthlyNetIncome: 0,
    }
  }

  const netAmount = Math.max(0, safeNumber(profil.netAmount, 0))
  const workHoursPerWeek = Math.max(0, safeNumber(profil.workHoursPerWeek, 0))
  const commuteHoursPerWeek = Math.max(0, safeNumber(profil.commuteHoursPerWeek, 0))
  const monthlyWorkCost = Math.max(0, safeNumber(profil.monthlyWorkCost, 0))

  const monthlyWorkHoursOnly = workHoursPerWeek * WEEKS_PER_MONTH
  const monthlyTotalWorkHoursRaw = (workHoursPerWeek + commuteHoursPerWeek) * WEEKS_PER_MONTH
  const monthlyNetIncomeRaw =
    profil.mode === 'hourly' ? netAmount * monthlyWorkHoursOnly : netAmount
  const monthlyDisposableRaw = monthlyNetIncomeRaw - monthlyWorkCost
  const workCostLeakRatioPct =
    monthlyNetIncomeRaw > 0 ? roundTo((monthlyWorkCost / monthlyNetIncomeRaw) * 100, 2) : 0

  if (workHoursPerWeek <= 0 || monthlyTotalWorkHoursRaw <= 0) {
    return {
      result: {
        status: 'missing_income_profile',
        effectiveHourlyWage: null,
        nominalHourlyWage: null,
        monthlyNetIncome: roundTo(monthlyNetIncomeRaw, 2),
        monthlyDisposableWorkIncome: roundTo(monthlyDisposableRaw, 2),
        monthlyTotalWorkHours: roundTo(monthlyTotalWorkHoursRaw, 2),
        workCostLeakRatioPct,
      },
      exactEffectiveHourlyWage: null,
      exactMonthlyNetIncome: monthlyNetIncomeRaw,
    }
  }

  const nominalHourlyWage =
    monthlyNetIncomeRaw > 0 && monthlyWorkHoursOnly > 0
      ? roundTo(monthlyNetIncomeRaw / monthlyWorkHoursOnly, 2)
      : null

  if (monthlyDisposableRaw <= 0 || monthlyNetIncomeRaw <= 0) {
    return {
      result: {
        status: 'non_positive_wage',
        effectiveHourlyWage: null,
        nominalHourlyWage,
        monthlyNetIncome: roundTo(monthlyNetIncomeRaw, 2),
        monthlyDisposableWorkIncome: roundTo(monthlyDisposableRaw, 2),
        monthlyTotalWorkHours: roundTo(monthlyTotalWorkHoursRaw, 2),
        workCostLeakRatioPct,
      },
      exactEffectiveHourlyWage: null,
      exactMonthlyNetIncome: monthlyNetIncomeRaw,
    }
  }

  const exactEffectiveHourlyWage = monthlyDisposableRaw / monthlyTotalWorkHoursRaw

  return {
    result: {
      status: 'ok',
      effectiveHourlyWage: roundTo(exactEffectiveHourlyWage, 2),
      nominalHourlyWage,
      monthlyNetIncome: roundTo(monthlyNetIncomeRaw, 2),
      monthlyDisposableWorkIncome: roundTo(monthlyDisposableRaw, 2),
      monthlyTotalWorkHours: roundTo(monthlyTotalWorkHoursRaw, 2),
      workCostLeakRatioPct,
    },
    exactEffectiveHourlyWage,
    exactMonthlyNetIncome: monthlyNetIncomeRaw,
  }
}

export function hitungUpahRiil(profil: IncomeProfile | null): RealHourlyWageResult {
  return hitungUpahInternal(profil).result
}

export function konversiKeWaktuKerja(
  amount: number,
  profil: IncomeProfile | null,
): WorkTimeEquivalent {
  const { result, exactEffectiveHourlyWage, exactMonthlyNetIncome } = hitungUpahInternal(profil)

  if (
    result.status !== 'ok' ||
    exactEffectiveHourlyWage === null ||
    exactEffectiveHourlyWage <= 0
  ) {
    return {
      status: result.status,
      hours: null,
      workDays: null,
      percentOfMonthlyIncome: null,
    }
  }

  const safeAmount = Math.max(0, safeNumber(amount, 0))
  const hoursRaw = safeAmount / exactEffectiveHourlyWage
  const workHoursPerDay = hitungJamKerjaPerHari(profil)
  const workDaysRaw = hoursRaw / workHoursPerDay
  const percentRaw =
    exactMonthlyNetIncome > 0 ? (safeAmount / exactMonthlyNetIncome) * 100 : null

  return {
    status: 'ok',
    hours: roundTo(hoursRaw, 2),
    workDays: roundTo(workDaysRaw, 2),
    percentOfMonthlyIncome: percentRaw === null ? null : roundTo(percentRaw, 2),
  }
}
