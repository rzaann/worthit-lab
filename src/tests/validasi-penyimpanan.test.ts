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

function ambilKeyBackup(store: Map<string, string>): string[] {
  return [...store.keys()].filter((key) => key.startsWith(`${KEY_RUSAK}:`))
}

describe('Penyimpanan localStorage & ekspor/impor JSON (penyimpanan.ts)', () => {
  it('menyimpan, memuat, dan menghapus state dengan schemaVersion: 1 tanpa membuat key backup rusak', () => {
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
    expect(ambilKeyBackup(storage.store)).toEqual([])

    expect(hapusState(storage)).toBe(true)
    const sesudahHapus = muatState(storage)
    expect(sesudahHapus.items).toEqual([])
    expect(sesudahHapus.incomeProfile).toBeNull()
    expect(ambilKeyBackup(storage.store)).toEqual([])
  })

  it('mencadangkan JSON rusak ke key backup unik sebelum mereset key utama', () => {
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
    const keysBackup = ambilKeyBackup(storage.store)

    expect(hasil.items).toEqual([])
    expect(hasil.incomeProfile).toBeNull()
    expect(keysBackup).toHaveLength(1)
    expect(storage.getItem(keysBackup[0])).toBe(rawRusak)
    expect(hasil.storageWarning).toBe(
      'Data tersimpan rusak. Salinannya sudah diamankan dan rak dimulai dari kosong.',
    )
    expect(hasil.storageWarning).not.toContain(KEY_RUSAK)
    expect(urutanTulis).toEqual([keysBackup[0], STORAGE_KEY])

    // Setelah reset, key utama sekarang memuat state bersih tanpa warning
    const muatBerikutnya = muatState(storage)
    expect(muatBerikutnya.storageWarning).toBeNull()
    expect(muatBerikutnya.items).toEqual([])
  })

  it('mencadangkan raw ke key unik saat schemaVersion tidak cocok atau struktur tidak valid', () => {
    const storage = buatMemoryStorage()

    const pesanReset =
      'Data tersimpan rusak. Salinannya sudah diamankan dan rak dimulai dari kosong.'

    const rawVersiSalah = JSON.stringify({
      schemaVersion: 99,
      incomeProfile: null,
      items: [ITEM_ONE_TIME],
    })
    storage.setItem(STORAGE_KEY, rawVersiSalah)
    const dariVersiSalah = muatState(storage)
    expect(dariVersiSalah.items).toEqual([])
    expect(dariVersiSalah.storageWarning).toBe(pesanReset)
    expect(dariVersiSalah.storageWarning).not.toContain(KEY_RUSAK)

    const rawBukanObjek = '[1, 2, 3]'
    storage.setItem(STORAGE_KEY, rawBukanObjek)
    const dariArray = muatState(storage)
    expect(dariArray.items).toEqual([])
    expect(dariArray.storageWarning).toBe(pesanReset)

    const rawItemsBukanArray = JSON.stringify({
      schemaVersion: 1,
      incomeProfile: null,
      items: 'bukan-array',
    })
    storage.setItem(STORAGE_KEY, rawItemsBukanArray)
    const dariItemsSalah = muatState(storage)
    expect(dariItemsSalah.items).toEqual([])
    expect(dariItemsSalah.storageWarning).toBe(pesanReset)

    const keysBackup = ambilKeyBackup(storage.store)
    expect(keysBackup).toHaveLength(3)
    expect(new Set(keysBackup).size).toBe(3)
    expect(keysBackup.map((k) => storage.getItem(k))).toEqual([
      rawVersiSalah,
      rawBukanObjek,
      rawItemsBukanArray,
    ])
  })

  it('menyimpan dua kejadian data rusak berturut-turut di dua key backup berbeda tanpa saling menimpa', () => {
    const storage = buatMemoryStorage()

    const rawPertama = '{rusak-pertama'
    storage.setItem(STORAGE_KEY, rawPertama)
    muatState(storage)

    const rawKedua = '{rusak-kedua'
    storage.setItem(STORAGE_KEY, rawKedua)
    muatState(storage)

    const keysBackup = ambilKeyBackup(storage.store)
    expect(keysBackup).toHaveLength(2)
    expect(keysBackup[0]).not.toBe(keysBackup[1])
    expect(storage.getItem(keysBackup[0])).toBe(rawPertama)
    expect(storage.getItem(keysBackup[1])).toBe(rawKedua)
  })

  it('menyelamatkan item valid saat ada satu item cacat di rak dan mencadangkan raw ke key unik', () => {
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
    const keysBackup = ambilKeyBackup(storage.store)

    expect(hasil.incomeProfile?.netAmount).toBe(5_000_000)
    expect(hasil.items).toHaveLength(2)
    expect(hasil.items.map((item) => item.id)).toEqual(['laptop-1', 'ai-1'])
    expect(keysBackup).toHaveLength(1)
    expect(storage.getItem(keysBackup[0])).toBe(rawCampuran)
    expect(hasil.storageWarning).toContain('diamankan')
    expect(hasil.storageWarning).not.toContain(KEY_RUSAK)

    // Key utama sudah diperbarui hanya berisi item valid
    const muatUlang = muatState(storage)
    expect(muatUlang.storageWarning).toBeNull()
    expect(muatUlang.items).toHaveLength(2)
  })

  it('tidak menimpa key utama dan tidak mengklaim backup berhasil saat penulisan backup gagal', () => {
    const storage = buatMemoryStorage()
    const rawRusak = '{bukan-json-asli'
    storage.setItem(STORAGE_KEY, rawRusak)

    const keyDitulis: string[] = []
    const storageGagalBackup: StorageLike = {
      getItem: (key) => storage.getItem(key),
      setItem: (key, value) => {
        keyDitulis.push(key)
        if (key.startsWith(`${KEY_RUSAK}:`)) {
          throw new Error('QuotaExceededError')
        }
        storage.setItem(key, value)
      },
      removeItem: (key) => storage.removeItem(key),
    }

    const hasilMuat = muatState(storageGagalBackup)
    expect(hasilMuat.items).toEqual([])
    expect(hasilMuat.incomeProfile).toBeNull()
    expect(hasilMuat.storageWarning).not.toBeNull()
    expect(hasilMuat.storageWarning).toContain('gagal')
    expect(hasilMuat.storageWarning).not.toContain('diamankan')

    // Key utama tetap utuh dan tidak pernah ditimpa
    expect(storage.getItem(STORAGE_KEY)).toBe(rawRusak)
    expect(keyDitulis).toHaveLength(1)
    expect(keyDitulis[0].startsWith(`${KEY_RUSAK}:`)).toBe(true)
    expect(ambilKeyBackup(storage.store)).toEqual([])

    // Pastikan simpanState tetap aman saat storage gagal tulis total
    const storagePenuhTotal: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
      removeItem: () => {},
    }
    const gagalSimpan = simpanState({ incomeProfile: null, items: [] }, storagePenuhTotal)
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
