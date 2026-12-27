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
import { KEY_RUSAK } from '../lib/penyimpanan'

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
  it('menyimpan, memuat, dan menghapus state dengan schemaVersion: 1 tanpa membuat key rusak', () => {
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
    expect(storage.getItem(KEY_RUSAK)).toBeNull()

    // Pastikan data valid normal juga tidak menimpa cadangan rusak lama jika sudah ada
    storage.setItem(KEY_RUSAK, 'cadangan-lama')
    const muatLagi = muatState(storage)
    expect(muatLagi.storageWarning).toBeNull()
    expect(storage.getItem(KEY_RUSAK)).toBe('cadangan-lama')

    expect(hapusState(storage)).toBe(true)
    const sesudahHapus = muatState(storage)
    expect(sesudahHapus.items).toEqual([])
    expect(sesudahHapus.incomeProfile).toBeNull()
  })

  it('mencadangkan JSON rusak ke key cadangan sebelum mereset key utama', () => {
    const storage = buatMemoryStorage()
    const urutanTulis: string[] = []
    const trackedStorage: StorageLike = {
      getItem: (key) => storage.getItem(key),
      setItem: (key, value) => {
        urutanTulis.push(key)
        storage.setItem(key, value)
      },
      removeItem: (key) => storage.removeItem(key),
    }

    const rawRusak = '{bukan-json'
    storage.setItem(STORAGE_KEY, rawRusak)

    const hasil = muatState(trackedStorage)
    expect(hasil.items).toEqual([])
    expect(hasil.incomeProfile).toBeNull()
    expect(hasil.storageWarning).not.toBeNull()
    expect(storage.getItem(KEY_RUSAK)).toBe(rawRusak)
    expect(urutanTulis).toEqual([KEY_RUSAK, STORAGE_KEY])

    // Setelah reset, key utama sekarang memuat state bersih tanpa warning
    const muatBerikutnya = muatState(storage)
    expect(muatBerikutnya.storageWarning).toBeNull()
    expect(muatBerikutnya.items).toEqual([])
  })

  it('mencadangkan raw saat schemaVersion tidak cocok atau struktur objek tidak valid', () => {
    const storage = buatMemoryStorage()

    const rawVersiSalah = JSON.stringify({
      schemaVersion: 99,
      incomeProfile: null,
      items: [ITEM_ONE_TIME],
    })
    storage.setItem(STORAGE_KEY, rawVersiSalah)
    const dariVersiSalah = muatState(storage)
    expect(dariVersiSalah.items).toEqual([])
    expect(dariVersiSalah.storageWarning).toContain('Versi')
    expect(storage.getItem(KEY_RUSAK)).toBe(rawVersiSalah)

    const rawBukanObjek = '[1, 2, 3]'
    storage.setItem(STORAGE_KEY, rawBukanObjek)
    const dariArray = muatState(storage)
    expect(dariArray.items).toEqual([])
    expect(dariArray.storageWarning).not.toBeNull()
    expect(storage.getItem(KEY_RUSAK)).toBe(rawBukanObjek)

    const rawItemsBukanArray = JSON.stringify({
      schemaVersion: 1,
      incomeProfile: null,
      items: 'bukan-array',
    })
    storage.setItem(STORAGE_KEY, rawItemsBukanArray)
    const dariItemsSalah = muatState(storage)
    expect(dariItemsSalah.items).toEqual([])
    expect(dariItemsSalah.storageWarning).not.toBeNull()
    expect(storage.getItem(KEY_RUSAK)).toBe(rawItemsBukanArray)
  })

  it('menyelamatkan item valid saat ada satu item cacat di rak dan tetap mencadangkan raw', () => {
    const storage = buatMemoryStorage()
    const rawCampuran = JSON.stringify({
      schemaVersion: 1,
      incomeProfile: PROFIL_VALID,
      items: [ITEM_ONE_TIME, { id: 123, type: 'one_time', price: 'cacat' }, ITEM_SUBSCRIPTION],
      activeItemId: null,
      storageWarning: null,
      lastUpdatedAt: ISO_AWAL,
    })
    storage.setItem(STORAGE_KEY, rawCampuran)

    const hasil = muatState(storage)
    expect(hasil.incomeProfile?.netAmount).toBe(5_000_000)
    expect(hasil.items).toHaveLength(2)
    expect(hasil.items.map((item) => item.id)).toEqual(['laptop-1', 'ai-1'])
    expect(hasil.storageWarning).not.toBeNull()
    expect(storage.getItem(KEY_RUSAK)).toBe(rawCampuran)

    // Key utama sudah diperbarui hanya berisi item valid
    const muatUlang = muatState(storage)
    expect(muatUlang.storageWarning).toBeNull()
    expect(muatUlang.items).toHaveLength(2)
  })

  it('tidak crash jika localStorage melempar error saat backup, reset, atau simpan', () => {
    const storageGagalTulis: StorageLike = {
      getItem: (key) => (key === STORAGE_KEY ? '{bukan-json' : null),
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
      removeItem: () => {},
    }

    const hasilMuat = muatState(storageGagalTulis)
    expect(hasilMuat.items).toEqual([])
    expect(hasilMuat.incomeProfile).toBeNull()
    expect(hasilMuat.storageWarning).not.toBeNull()

    const gagalSimpan = simpanState({ incomeProfile: null, items: [] }, storageGagalTulis)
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
