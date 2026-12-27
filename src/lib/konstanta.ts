import type { ScoreFactorKey, VerdictLevel } from '../types/worthit'

export const WEEKS_PER_MONTH = 4.33
export const DAYS_PER_MONTH = 30.44
export const DEFAULT_WORK_HOURS_PER_DAY = 8
export const SCHEMA_VERSION = 1 as const
export const STORAGE_KEY = 'worthit-lab:state:v1'

export const SCORE_WEIGHTS: Record<ScoreFactorKey, number> = {
  cost_efficiency: 0.3,
  work_time_burden: 0.25,
  income_share: 0.2,
  priority_fit: 0.15,
  impulse_risk: 0.1,
}

export const VERDICT_THRESHOLDS: Record<Exclude<VerdictLevel, 'skip'>, number> = {
  worth_it: 80,
  consider: 60,
  rethink: 40,
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export function safeNumber(value: unknown, fallback = 0): number {
  return isFiniteNumber(value) ? value : fallback
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

export function roundTo(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return 0
  const factor = Math.pow(10, decimals)
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor
  return Object.is(rounded, -0) ? 0 : rounded
}

const formatterRupiah = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })

export function formatRupiahText(value: number): string {
  const safe = Math.max(0, Math.round(safeNumber(value, 0)))
  return `Rp ${formatterRupiah.format(safe)}`
}

export function formatAngkaId(value: number, maxDecimals = 1): string {
  const safe = safeNumber(value, 0)
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(safe)
}

export function addDaysIsoDate(days: number, baseDate: Date = new Date()): string {
  const target = new Date(baseDate.getTime())
  target.setDate(target.getDate() + Math.max(0, Math.round(safeNumber(days, 0))))
  const year = target.getFullYear()
  const month = String(target.getMonth() + 1).padStart(2, '0')
  const day = String(target.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
