import type {
  EvaluationInput,
  IncomeProfile,
  ValidationIssue,
} from '../types/worthit'
import { isFiniteNumber } from './konstanta'

function cekAngkaNonNegatif(
  issues: ValidationIssue[],
  field: string,
  value: unknown,
  label: string,
  maxReasonable?: number,
): void {
  if (!isFiniteNumber(value)) {
    issues.push({
      field,
      code: 'invalid_number',
      message: `${label} harus berupa angka yang valid.`,
    })
    return
  }

  if (value < 0) {
    issues.push({
      field,
      code: 'negative_value',
      message: `${label} tidak boleh negatif.`,
    })
    return
  }

  if (maxReasonable !== undefined && value > maxReasonable) {
    issues.push({
      field,
      code: 'extreme_value',
      message: `${label} terlihat terlalu ekstrem, periksa kembali angkanya.`,
    })
  }
}

export function validasiProfil(profil: IncomeProfile): ValidationIssue[] {
  const issues: ValidationIssue[] = []

  cekAngkaNonNegatif(issues, 'netAmount', profil.netAmount, 'Nominal pemasukan')
  cekAngkaNonNegatif(
    issues,
    'workHoursPerWeek',
    profil.workHoursPerWeek,
    'Jam kerja per minggu',
    168,
  )
  cekAngkaNonNegatif(
    issues,
    'commuteHoursPerWeek',
    profil.commuteHoursPerWeek,
    'Jam perjalanan per minggu',
    80,
  )
  cekAngkaNonNegatif(
    issues,
    'monthlyWorkCost',
    profil.monthlyWorkCost,
    'Ongkos kerja per bulan',
  )

  if (
    isFiniteNumber(profil.workHoursPerWeek) &&
    isFiniteNumber(profil.commuteHoursPerWeek) &&
    profil.workHoursPerWeek >= 0 &&
    profil.commuteHoursPerWeek >= 0 &&
    profil.workHoursPerWeek + profil.commuteHoursPerWeek > 168
  ) {
    issues.push({
      field: 'workHoursPerWeek',
      code: 'total_hours_exceed_week',
      message: 'Total jam kerja dan perjalanan melebihi 168 jam dalam seminggu.',
    })
  }

  return issues
}

export function validasiEvaluasi(input: EvaluationInput): ValidationIssue[] {
  const issues: ValidationIssue[] = []

  if (input.type === 'one_time') {
    cekAngkaNonNegatif(issues, 'price', input.price, 'Harga barang')
    cekAngkaNonNegatif(
      issues,
      'extraOwnershipCost',
      input.extraOwnershipCost,
      'Biaya tambahan di awal',
    )
    cekAngkaNonNegatif(
      issues,
      'annualMaintenanceCost',
      input.annualMaintenanceCost,
      'Biaya perawatan tahunan',
    )
    cekAngkaNonNegatif(
      issues,
      'resaleValue',
      input.resaleValue,
      'Perkiraan harga jual kembali',
    )
    cekAngkaNonNegatif(
      issues,
      'lifespanMonths',
      input.lifespanMonths,
      'Umur pakai (bulan)',
      600,
    )
    cekAngkaNonNegatif(issues, 'usageCount', input.usageCount, 'Jumlah pemakaian', 100_000)

    if (isFiniteNumber(input.lifespanMonths) && input.lifespanMonths === 0) {
      issues.push({
        field: 'lifespanMonths',
        code: 'zero_lifespan',
        message: 'Umur pakai 0 bulan membuat biaya tidak bisa disebar per bulan.',
      })
    }

    if (isFiniteNumber(input.usageCount) && input.usageCount === 0) {
      issues.push({
        field: 'usageCount',
        code: 'zero_usage',
        message: 'Jumlah pemakaian 0 membuat biaya tiap pakai belum bisa dihitung.',
      })
    }

    return issues
  }

  cekAngkaNonNegatif(
    issues,
    'pricePerCycle',
    input.pricePerCycle,
    'Harga langganan per siklus',
  )

  if (!isFiniteNumber(input.sharedMembers)) {
    issues.push({
      field: 'sharedMembers',
      code: 'invalid_number',
      message: 'Jumlah anggota patungan harus berupa angka yang valid.',
    })
  } else if (input.sharedMembers < 1) {
    issues.push({
      field: 'sharedMembers',
      code: 'invalid_shared_members',
      message: 'Jumlah anggota patungan minimal 1 orang.',
    })
  } else if (input.sharedMembers > 100) {
    issues.push({
      field: 'sharedMembers',
      code: 'extreme_value',
      message: 'Jumlah anggota patungan terlalu ekstrem.',
    })
  }

  if (input.monthlyUsageSessions !== null) {
    cekAngkaNonNegatif(
      issues,
      'monthlyUsageSessions',
      input.monthlyUsageSessions,
      'Jumlah pemakaian per bulan',
      10_000,
    )
    if (isFiniteNumber(input.monthlyUsageSessions) && input.monthlyUsageSessions === 0) {
      issues.push({
        field: 'monthlyUsageSessions',
        code: 'zero_usage',
        message: 'Jumlah pemakaian bulanan 0 membuat biaya tiap sesi belum bisa dihitung.',
      })
    }
  }

  cekAngkaNonNegatif(
    issues,
    'annualReturnRatePct',
    input.annualReturnRatePct,
    'Persentase imbal hasil tahunan',
    50,
  )

  return issues
}
