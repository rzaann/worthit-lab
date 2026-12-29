import type {
  BillingCycle,
  CurrencyCode,
  EvaluationInput,
  ImpulseChecklist,
  IncomeMode,
  IncomeProfile,
  ItemCategory,
  ItemStatus,
  PriorityLevel,
  StoragePayload,
  UsagePeriod,
  WorthItState,
} from '../types/worthit'
import { SCHEMA_VERSION, STORAGE_KEY, isFiniteNumber } from './konstanta'

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export type SavedData = Pick<WorthItState, 'incomeProfile' | 'items'>

export const KEY_RUSAK = 'worthit-lab:state:rusak'

const VALID_CURRENCIES: readonly CurrencyCode[] = ['IDR', 'USD']
const VALID_INCOME_MODES: readonly IncomeMode[] = ['monthly', 'hourly', 'allowance']
const VALID_USAGE_PERIODS: readonly UsagePeriod[] = ['day', 'week', 'month', 'year', 'total']
const VALID_BILLING_CYCLES: readonly BillingCycle[] = [
  'weekly',
  'monthly',
  'quarterly',
  'yearly',
]
const VALID_PRIORITIES: readonly PriorityLevel[] = ['need', 'want', 'investment']
const VALID_CATEGORIES: readonly ItemCategory[] = [
  'gadget',
  'fashion',
  'food_drink',
  'health_fitness',
  'entertainment',
  'productivity',
  'transport',
  'hobby',
  'home',
  'other',
]
const VALID_STATUSES: readonly ItemStatus[] = [
  'draft',
  'waiting',
  'bought',
  'skipped',
  'active',
  'cancelled',
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isOneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (list as readonly string[]).includes(value)
}

function isValidImpulseChecklist(value: unknown): value is ImpulseChecklist {
  if (!isRecord(value)) return false
  return (
    typeof value.alreadyOwnSimilar === 'boolean' &&
    typeof value.wouldBuyWithoutDiscount === 'boolean' &&
    typeof value.canPayCashWithoutDebt === 'boolean' &&
    typeof value.hasSpaceAndTimeToUse === 'boolean' &&
    typeof value.stillWantAfterSleep === 'boolean'
  )
}

function isValidIncomeProfile(value: unknown): value is IncomeProfile {
  if (!isRecord(value)) return false
  return (
    isOneOf(VALID_INCOME_MODES, value.mode) &&
    isOneOf(VALID_CURRENCIES, value.currency) &&
    isFiniteNumber(value.netAmount) &&
    isFiniteNumber(value.workHoursPerWeek) &&
    isFiniteNumber(value.commuteHoursPerWeek) &&
    isFiniteNumber(value.monthlyWorkCost) &&
    typeof value.updatedAt === 'string'
  )
}

function isValidEvaluationInput(value: unknown): value is EvaluationInput {
  if (!isRecord(value)) return false
  const hasBase =
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    isOneOf(VALID_CATEGORIES, value.category) &&
    isOneOf(VALID_PRIORITIES, value.priority) &&
    isOneOf(VALID_STATUSES, value.status) &&
    (value.reviewDate === null || typeof value.reviewDate === 'string') &&
    typeof value.notes === 'string' &&
    (value.impulseCheck === null || isValidImpulseChecklist(value.impulseCheck)) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'

  if (!hasBase) return false

  if (value.type === 'one_time') {
    return (
      isFiniteNumber(value.price) &&
      isFiniteNumber(value.extraOwnershipCost) &&
      isFiniteNumber(value.annualMaintenanceCost) &&
      isFiniteNumber(value.resaleValue) &&
      isFiniteNumber(value.lifespanMonths) &&
      isFiniteNumber(value.usageCount) &&
      isOneOf(VALID_USAGE_PERIODS, value.usagePeriod)
    )
  }

  if (value.type === 'subscription') {
    return (
      isFiniteNumber(value.pricePerCycle) &&
      isOneOf(VALID_BILLING_CYCLES, value.billingCycle) &&
      isFiniteNumber(value.sharedMembers) &&
      (value.monthlyUsageSessions === null || isFiniteNumber(value.monthlyUsageSessions)) &&
      isFiniteNumber(value.annualReturnRatePct) &&
      typeof value.isAutoRenew === 'boolean'
    )
  }

  return false
}

export function buatStateKosong(storageWarning: string | null = null): WorthItState {
  return {
    schemaVersion: SCHEMA_VERSION,
    incomeProfile: null,
    items: [],
    activeItemId: null,
    storageWarning,
    lastUpdatedAt: new Date().toISOString(),
  }
}

function resolveStorage(customStorage?: StorageLike | null): StorageLike | null {
  if (customStorage !== undefined) return customStorage
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      return globalThis.localStorage
    }
  } catch {
    return null
  }
  return null
}

function parseSavedPayload(raw: unknown): {
  ok: true
  data: SavedData
  lastUpdatedAt: string
} | {
  ok: false
  reason: 'invalid_shape' | 'schema_mismatch'
} {
  if (!isRecord(raw)) return { ok: false, reason: 'invalid_shape' }
  if (raw.schemaVersion !== SCHEMA_VERSION) return { ok: false, reason: 'schema_mismatch' }

  const incomeProfile = raw.incomeProfile
  if (incomeProfile !== null && !isValidIncomeProfile(incomeProfile)) {
    return { ok: false, reason: 'invalid_shape' }
  }

  if (!Array.isArray(raw.items)) return { ok: false, reason: 'invalid_shape' }
  for (const item of raw.items) {
    if (!isValidEvaluationInput(item)) {
      return { ok: false, reason: 'invalid_shape' }
    }
  }

  const lastUpdatedAt =
    typeof raw.lastUpdatedAt === 'string'
      ? raw.lastUpdatedAt
      : typeof raw.exportedAt === 'string'
        ? raw.exportedAt
        : new Date().toISOString()

  return {
    ok: true,
    data: {
      incomeProfile,
      items: raw.items,
    },
    lastUpdatedAt,
  }
}

let lastBackupTimestamp = 0
let backupSeq = 0

function buatKeyCadanganRusak(storage: StorageLike): string {
  const now = Date.now()
  if (now === lastBackupTimestamp) {
    backupSeq += 1
  } else {
    lastBackupTimestamp = now
    backupSeq = 0
  }

  let candidate = backupSeq === 0 ? `${KEY_RUSAK}:${now}` : `${KEY_RUSAK}:${now}-${backupSeq}`
  try {
    while (storage.getItem(candidate) !== null) {
      backupSeq += 1
      candidate = `${KEY_RUSAK}:${now}-${backupSeq}`
    }
  } catch {
    // Jika getItem gagal, gunakan candidate berbasis timestamp + seq
  }
  return candidate
}

function cadangkanRawRusak(
  storage: StorageLike,
  rawText: string,
): { ok: true; key: string } | { ok: false } {
  const backupKey = buatKeyCadanganRusak(storage)
  try {
    storage.setItem(backupKey, rawText)
    return { ok: true, key: backupKey }
  } catch {
    // Abaikan error storage (kuota penuh / diblokir) agar aplikasi tidak crash
    return { ok: false }
  }
}

function simpanStateAmanKeKeyUtama(storage: StorageLike, state: WorthItState): void {
  const record: WorthItState = {
    schemaVersion: SCHEMA_VERSION,
    incomeProfile: state.incomeProfile,
    items: state.items,
    activeItemId: null,
    storageWarning: null,
    lastUpdatedAt: state.lastUpdatedAt,
  }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(record))
  } catch {
    // Abaikan error storage (kuota penuh / diblokir) agar aplikasi tidak crash
  }
}

function resetDenganCadangan(
  storage: StorageLike,
  rawText: string,
  alasan: string,
): WorthItState {
  const backup = cadangkanRawRusak(storage, rawText)
  if (!backup.ok) {
    return buatStateKosong(
      `${alasan} Salinan cadangan gagal disimpan, sehingga data lama di penyimpanan utama dibiarkan utuh (tidak ditimpa).`,
    )
  }

  const kosong = buatStateKosong(
    `${alasan} Salinan mentah diamankan ke ${backup.key} dan state direset otomatis.`,
  )
  simpanStateAmanKeKeyUtama(storage, kosong)
  return kosong
}

export function muatState(customStorage?: StorageLike | null): WorthItState {
  const storage = resolveStorage(customStorage)
  if (!storage) {
    return buatStateKosong(null)
  }

  let rawText: string | null
  try {
    rawText = storage.getItem(STORAGE_KEY)
  } catch {
    return buatStateKosong('Penyimpanan browser tidak dapat diakses; data berjalan sementara.')
  }

  if (!rawText) {
    return buatStateKosong(null)
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch {
    return resetDenganCadangan(storage, rawText, 'Data tersimpan di browser rusak.')
  }

  if (!isRecord(parsed)) {
    return resetDenganCadangan(storage, rawText, 'Format data tersimpan tidak valid.')
  }

  if (parsed.schemaVersion !== SCHEMA_VERSION) {
    return resetDenganCadangan(storage, rawText, 'Versi data tersimpan tidak cocok.')
  }

  if (!Array.isArray(parsed.items)) {
    return resetDenganCadangan(storage, rawText, 'Format data tersimpan tidak valid.')
  }

  const incomeProfileValid =
    parsed.incomeProfile === null || isValidIncomeProfile(parsed.incomeProfile)
  const incomeProfile: IncomeProfile | null = incomeProfileValid
    ? (parsed.incomeProfile as IncomeProfile | null)
    : null

  const validItems: EvaluationInput[] = []
  let invalidItemCount = 0
  for (const item of parsed.items) {
    if (isValidEvaluationInput(item)) {
      validItems.push(item)
    } else {
      invalidItemCount += 1
    }
  }

  const lastUpdatedAt =
    typeof parsed.lastUpdatedAt === 'string'
      ? parsed.lastUpdatedAt
      : typeof parsed.exportedAt === 'string'
        ? parsed.exportedAt
        : new Date().toISOString()

  if (incomeProfileValid && invalidItemCount === 0) {
    return {
      schemaVersion: SCHEMA_VERSION,
      incomeProfile,
      items: validItems,
      activeItemId: null,
      storageWarning: null,
      lastUpdatedAt,
    }
  }

  let ringkasan: string
  if (!incomeProfileValid && invalidItemCount > 0) {
    ringkasan = `Profil pemasukan dan ${invalidItemCount} item rusak dilewati.`
  } else if (!incomeProfileValid) {
    ringkasan = 'Profil pemasukan rusak dan direset; item valid dipertahankan.'
  } else {
    ringkasan = `${invalidItemCount} item di rak rusak dan dilewati; item valid dipertahankan.`
  }

  const backup = cadangkanRawRusak(storage, rawText)
  if (!backup.ok) {
    return {
      schemaVersion: SCHEMA_VERSION,
      incomeProfile,
      items: validItems,
      activeItemId: null,
      storageWarning: `${ringkasan} Salinan cadangan gagal disimpan, sehingga data lama di penyimpanan utama dibiarkan utuh (tidak ditimpa).`,
      lastUpdatedAt,
    }
  }

  const pulih: WorthItState = {
    schemaVersion: SCHEMA_VERSION,
    incomeProfile,
    items: validItems,
    activeItemId: null,
    storageWarning: `${ringkasan} Salinan mentah diamankan ke ${backup.key}.`,
    lastUpdatedAt,
  }
  simpanStateAmanKeKeyUtama(storage, pulih)
  return pulih
}

export function simpanState(
  state: SavedData,
  customStorage?: StorageLike | null,
): { ok: boolean; warning: string | null } {
  const storage = resolveStorage(customStorage)
  if (!storage) {
    return { ok: false, warning: 'Penyimpanan browser tidak tersedia.' }
  }

  const record: WorthItState = {
    schemaVersion: SCHEMA_VERSION,
    incomeProfile: state.incomeProfile,
    items: state.items,
    activeItemId: null,
    storageWarning: null,
    lastUpdatedAt: new Date().toISOString(),
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(record))
    return { ok: true, warning: null }
  } catch {
    return { ok: false, warning: 'Penyimpanan browser penuh atau diblokir.' }
  }
}

export function hapusState(customStorage?: StorageLike | null): boolean {
  const storage = resolveStorage(customStorage)
  if (!storage) return false
  try {
    storage.removeItem(STORAGE_KEY)
    return true
  } catch {
    return false
  }
}

export function eksporCadangan(state: SavedData): string {
  const payload: StoragePayload = {
    schemaVersion: SCHEMA_VERSION,
    incomeProfile: state.incomeProfile,
    items: state.items,
    exportedAt: new Date().toISOString(),
  }
  return JSON.stringify(payload, null, 2)
}

export function imporCadanganAman(
  teks: string,
): { ok: true; data: SavedData } | { ok: false; error: string } {
  let parsed: unknown
  try {
    parsed = JSON.parse(teks)
  } catch {
    return { ok: false, error: 'File JSON cadangan rusak atau tidak bisa dibaca.' }
  }

  const checked = parseSavedPayload(parsed)
  if (!checked.ok) {
    return {
      ok: false,
      error:
        checked.reason === 'schema_mismatch'
          ? 'Versi skema cadangan tidak cocok dengan versi aplikasi saat ini.'
          : 'Isi file bukan format cadangan WorthIt Lab yang valid.',
    }
  }

  return { ok: true, data: checked.data }
}

export function imporCadangan(teks: string): SavedData {
  const result = imporCadanganAman(teks)
  if (!result.ok) {
    throw new Error(result.error)
  }
  return result.data
}
