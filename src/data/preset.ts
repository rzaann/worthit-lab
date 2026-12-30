import type { BillingCycle, EvaluationInput, EvaluationType, ImpulseChecklist, IncomeProfile, ItemStatus, PriorityLevel, UsagePeriod } from '../types/worthit'

const AWAL = '2026-12-26T00:00:00.000Z'
const dasar = { status: 'draft' as const, reviewDate: null, notes: '', impulseCheck: null, createdAt: AWAL, updatedAt: AWAL }

/** Harga di sini cuma angka contoh, bukan harga resmi. */
export const PRESET: EvaluationInput[] = [
  { ...dasar, id: 'gym', name: 'Gym bulanan', category: 'health_fitness', priority: 'want', type: 'subscription', pricePerCycle: 300000, billingCycle: 'monthly', sharedMembers: 1, monthlyUsageSessions: 8, annualReturnRatePct: 4, isAutoRenew: true },
  { ...dasar, id: 'streaming', name: 'Layanan streaming', category: 'entertainment', priority: 'want', type: 'subscription', pricePerCycle: 120000, billingCycle: 'monthly', sharedMembers: 3, monthlyUsageSessions: 12, annualReturnRatePct: 4, isAutoRenew: true },
  { ...dasar, id: 'sepatu', name: 'Sepatu lari', category: 'fashion', priority: 'investment', type: 'one_time', price: 900000, extraOwnershipCost: 50000, annualMaintenanceCost: 0, resaleValue: 200000, lifespanMonths: 18, usageCount: 2, usagePeriod: 'week' },
  { ...dasar, id: 'tws', name: 'TWS', category: 'gadget', priority: 'want', type: 'one_time', price: 450000, extraOwnershipCost: 0, annualMaintenanceCost: 0, resaleValue: 100000, lifespanMonths: 24, usageCount: 1, usagePeriod: 'day' },
  { ...dasar, id: 'kopi', name: 'Kopi harian', category: 'food_drink', priority: 'want', type: 'subscription', pricePerCycle: 100000, billingCycle: 'weekly', sharedMembers: 1, monthlyUsageSessions: 22, annualReturnRatePct: 4, isAutoRenew: false },
  { ...dasar, id: 'servis', name: 'Servis rutin motor', category: 'transport', priority: 'need', type: 'subscription', pricePerCycle: 250000, billingCycle: 'quarterly', sharedMembers: 1, monthlyUsageSessions: 26, annualReturnRatePct: 0, isAutoRenew: false },
]
export const contohUntuk = (type: EvaluationType) => PRESET.find((p) => p.type === type)!

/** Isian kosong buat barang milik pengguna sendiri. */
export const barangBaru = (type: EvaluationType): EvaluationInput => type === 'one_time'
  ? { ...dasar, id: 'baru', name: '', category: 'other', priority: 'want', type, price: 500000, extraOwnershipCost: 0, annualMaintenanceCost: 0, resaleValue: 0, lifespanMonths: 24, usageCount: 2, usagePeriod: 'week' }
  : { ...dasar, id: 'baru', name: '', category: 'other', priority: 'want', type, pricePerCycle: 100000, billingCycle: 'monthly', sharedMembers: 1, monthlyUsageSessions: 8, annualReturnRatePct: 4, isAutoRenew: true }

export const PROFIL_CONTOH: IncomeProfile = { mode: 'monthly', currency: 'IDR', netAmount: 4500000, workHoursPerWeek: 40, commuteHoursPerWeek: 5, monthlyWorkCost: 300000, updatedAt: AWAL }

export const NAMA_JENIS: Record<EvaluationType, string> = { one_time: 'Beli sekali', subscription: 'Langganan' }
export const NAMA_PRIORITAS: Record<PriorityLevel, string> = { need: 'Butuh', want: 'Pengin', investment: 'Investasi diri' }
export const NAMA_PERIODE: Record<UsagePeriod, string> = { day: 'Hari', week: 'Minggu', month: 'Bulan', year: 'Tahun', total: 'Total' }
export const NAMA_SIKLUS: Record<BillingCycle, string> = { weekly: 'Mingguan', monthly: 'Bulanan', quarterly: '3 bulan', yearly: 'Tahunan' }
export const NAMA_STATUS: Record<ItemStatus, string> = { draft: 'Draf', waiting: 'Lagi ditunggu', bought: 'Jadi dibeli', skipped: 'Batal', active: 'Aktif', cancelled: 'Berhenti' }
export const STATUS_UNTUK: Record<EvaluationType, ItemStatus[]> = { one_time: ['waiting', 'bought', 'skipped'], subscription: ['waiting', 'active', 'skipped', 'cancelled'] }

export const PERTANYAAN: { kunci: keyof ImpulseChecklist; teks: string }[] = [
  { kunci: 'alreadyOwnSimilar', teks: 'Udah punya yang mirip?' },
  { kunci: 'wouldBuyWithoutDiscount', teks: 'Tetap beli walau nggak diskon?' },
  { kunci: 'canPayCashWithoutDebt', teks: 'Bisa bayar tanpa utang atau paylater?' },
  { kunci: 'hasSpaceAndTimeToUse', teks: 'Ada tempat dan waktu buat makainya?' },
  { kunci: 'stillWantAfterSleep', teks: 'Masih pengin setelah tidur semalam?' },
]

export interface Kolom { label: string; jenis: 'rupiah' | 'angka' | 'persen'; satuan?: string; min: number; max: number; langkah: number; bantuan?: string }
const rp = (label: string, max: number, langkah: number, bantuan?: string): Kolom => ({ label, jenis: 'rupiah', min: 0, max, langkah, bantuan })
const angka = (label: string, min: number, max: number, satuan: string, bantuan?: string): Kolom => ({ label, jenis: 'angka', min, max, langkah: 1, satuan, bantuan })

export const KOLOM_BELI: Record<'price' | 'usageCount' | 'lifespanMonths' | 'resaleValue' | 'extraOwnershipCost' | 'annualMaintenanceCost', Kolom> = {
  price: rp('Harga barang', 15000000, 50000),
  usageCount: angka('Dipakai berapa kali', 0, 31, 'kali', 'Yang realistis, bukan yang diniatin.'),
  lifespanMonths: angka('Kira-kira awet berapa lama', 1, 120, 'bulan'),
  resaleValue: rp('Perkiraan harga jual kembali', 15000000, 50000),
  extraOwnershipCost: rp('Biaya tambahan di awal', 3000000, 10000, 'Misalnya ongkir, casing, atau aksesori.'),
  annualMaintenanceCost: rp('Perawatan per tahun', 3000000, 10000),
}
export const KOLOM_LANGGANAN: Record<'pricePerCycle' | 'monthlyUsageSessions' | 'sharedMembers' | 'annualReturnRatePct', Kolom> = {
  pricePerCycle: rp('Harga sekali bayar', 3000000, 5000),
  monthlyUsageSessions: angka('Dipakai berapa kali sebulan', 0, 60, 'kali', 'Yang realistis, bukan yang diniatin.'),
  sharedMembers: angka('Patungan berapa orang', 1, 10, 'orang'),
  annualReturnRatePct: { label: 'Imbal hasil kalau uangnya ditabung', jenis: 'persen', satuan: '%', min: 0, max: 12, langkah: 0.5, bantuan: 'Per tahun, cuma perkiraan. Hasil sebenarnya bisa beda.' },
}
