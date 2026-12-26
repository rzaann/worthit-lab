import { describe, expect, it } from 'vitest'
import type { IncomeProfile, OneTimeInput, SubscriptionInput } from '../types/worthit'
import {
  STORAGE_KEY,
  eksporCadangan,
  hapusState,
  imporCadangan,
  imporCadanganAman,
  muatState,
  simpanState,
  validasiEvaluasi,
  validasiProfil,
  type StorageLike,
} from '../lib'

const ISO_AWAL = '2026-12-26T00:00:00.000Z'

const PROFIL_VALID: IncomeProfile = {
  mode: 'monthly',
  currency: 'IDR',
  netAmount: 5_000_000,
  workHoursPerWeek: 40,
  commuteHoursPerWeek: 5,
  monthlyWorkCost: 400_000,
  updatedAt: ISO_AWAL,
}

const ITEM_ONE_TIME: OneTimeInput = {
  id: 'laptop-1',
  name: 'Laptop kerja',
  category: 'gadget',
  priority: 'investment',
  status: 'waiting',
  reviewDate: '2027-01-10',
  notes: '',
  impulseCheck: null,
  createdAt: ISO_AWAL,
  updatedAt: ISO_AWAL,
  type: 'one_time',
  price: 10_000_000,
  extraOwnershipCost: 200_000,
  annualMaintenanceCost: 100_000,
  resaleValue: 3_000_000,
  lifespanMonths: 36,
  usageCount: 5,
  usagePeriod: 'week',
}

const ITEM_SUBSCRIPTION: SubscriptionInput = {
  id: 'ai-1',
  name: 'Asisten AI',
  category: 'productivity',
  priority: 'investment',
  status: 'active',
  reviewDate: null,
  notes: '',
  impulseCheck: null,
  createdAt: ISO_AWAL,
  updatedAt: ISO_AWAL,
  type: 'subscription',
  pricePerCycle: 300_000,
  billingCycle: 'monthly',
  sharedMembers: 1,
  monthlyUsageSessions: 25,
  annualReturnRatePct: 4,
  isAutoRenew: true,
}

function buatMemoryStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>()
  return {
    store,
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value)
    },
    removeItem: (key) => {
      store.delete(key)
    },
  }
}

describe('Validasi input (validasi.ts)', () => {
  it('mengembalikan array kosong untuk profil dan evaluasi yang valid', () => {
    expect(validasiProfil(PROFIL_VALID)).toEqual([])
    expect(validasiEvaluasi(ITEM_ONE_TIME)).toEqual([])
    expect(validasiEvaluasi(ITEM_SUBSCRIPTION)).toEqual([])
  })

  it('menangkap input negatif dan ekstrem pada profil penghasilan', () => {
    const issues = validasiProfil({
      ...PROFIL_VALID,
      netAmount: -100,
      workHoursPerWeek: -10,
      commuteHoursPerWeek: 90,
      monthlyWorkCost: -50_000,
    })

    const fields = issues.map((i) => i.field)
    expect(fields).toContain('netAmount')
    expect(fields).toContain('workHoursPerWeek')
    expect(fields).toContain('commuteHoursPerWeek')
    expect(fields).toContain('monthlyWorkCost')
  })

  it('menangkap nilai negatif dan nol yang memicu pembagian nol pada evaluasi', () => {
    const issuesOneTime = validasiEvaluasi({
      ...ITEM_ONE_TIME,
      price: -1,
      extraOwnershipCost: -5_000,
      lifespanMonths: 0,
      usageCount: 0,
    })
    expect(issuesOneTime.some((i) => i.field === 'price' && i.code === 'negative_value')).toBe(true)
    expect(issuesOneTime.some((i) => i.field === 'extraOwnershipCost')).toBe(true)
    expect(issuesOneTime.some((i) => i.field === 'lifespanMonths' && i.code === 'zero_lifespan')).toBe(true)
    expect(issuesOneTime.some((i) => i.field === 'usageCount' && i.code === 'zero_usage')).toBe(true)

    const issuesSub = validasiEvaluasi({
      ...ITEM_SUBSCRIPTION,
      pricePerCycle: -10_000,
      sharedMembers: 0,
      monthlyUsageSessions: 0,
      annualReturnRatePct: -2,
    })
    expect(issuesSub.some((i) => i.field === 'pricePerCycle')).toBe(true)
    expect(issuesSub.some((i) => i.field === 'sharedMembers' && i.code === 'invalid_shared_members')).toBe(true)
    expect(issuesSub.some((i) => i.field === 'monthlyUsageSessions' && i.code === 'zero_usage')).toBe(true)
    expect(issuesSub.some((i) => i.field === 'annualReturnRatePct')).toBe(true)
  })
})

describe('Penyimpanan localStorage & ekspor/impor JSON (penyimpanan.ts)', () => {
  it('menyimpan, memuat, dan menghapus state dengan schemaVersion: 1', () => {
    const storage = buatMemoryStorage()
    const simpan = simpanState(
      { incomeProfile: PROFIL_VALID, items: [ITEM_ONE_TIME, ITEM_SUBSCRIPTION] },
      storage,
    )
    expect(simpan.ok).toBe(true)
    expect(simpan.warning).toBeNull()

    const muat = muatState(storage)
    expect(muat.schemaVersion).toBe(1)
    expect(muat.storageWarning).toBeNull()
    expect(muat.incomeProfile?.netAmount).toBe(5_000_000)
    expect(muat.items).toHaveLength(2)

    expect(hapusState(storage)).toBe(true)
    const sesudahHapus = muatState(storage)
    expect(sesudahHapus.items).toEqual([])
    expect(sesudahHapus.incomeProfile).toBeNull()
  })

  it('tidak crash jika JSON di localStorage rusak, schemaVersion salah, atau kuota penuh', () => {
    const storage = buatMemoryStorage()

    storage.setItem(STORAGE_KEY, '{json-rusak')
    const dariRusak = muatState(storage)
    expect(dariRusak.items).toEqual([])
    expect(dariRusak.storageWarning).not.toBeNull()

    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ schemaVersion: 99, incomeProfile: null, items: [] }),
    )
    const dariVersiSalah = muatState(storage)
    expect(dariVersiSalah.items).toEqual([])
    expect(dariVersiSalah.storageWarning).toContain('Versi')

    const storagePenuh: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
      removeItem: () => {},
    }
    const gagalSimpan = simpanState({ incomeProfile: null, items: [] }, storagePenuh)
    expect(gagalSimpan.ok).toBe(false)
    expect(gagalSimpan.warning).not.toBeNull()
  })

  it('ekspor dan impor cadangan JSON berfungsi normal serta menolak JSON rusak / schemaVersion salah', () => {
    const json = eksporCadangan({
      incomeProfile: PROFIL_VALID,
      items: [ITEM_ONE_TIME],
    })
    const hasil = imporCadangan(json)
    expect(hasil.incomeProfile?.netAmount).toBe(5_000_000)
    expect(hasil.items).toHaveLength(1)
    expect(hasil.items[0].id).toBe('laptop-1')

    expect(() => imporCadangan('bukan json')).toThrow()
    expect(() =>
      imporCadangan(JSON.stringify({ schemaVersion: 2, incomeProfile: null, items: [] })),
    ).toThrow()

    const amanRusak = imporCadanganAman('{tidak valid')
    expect(amanRusak.ok).toBe(false)

    const amanVersiSalah = imporCadanganAman(
      JSON.stringify({ schemaVersion: 99, incomeProfile: null, items: [] }),
    )
    expect(amanVersiSalah.ok).toBe(false)

    const amanItemRusak = imporCadanganAman(
      JSON.stringify({ schemaVersion: 1, incomeProfile: null, items: [{ id: 123 }] }),
    )
    expect(amanItemRusak.ok).toBe(false)
  })
})
