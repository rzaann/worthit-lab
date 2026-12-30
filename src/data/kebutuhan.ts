import type { NamaPiksel } from '../components/gambar'
import type { BillingCycle, EvaluationInput, ItemCategory, PriorityLevel, UsagePeriod } from '../types/worthit'
import { PRESET, barangBaru } from './preset'

const P = { b: 'need', w: 'want', i: 'investment' } as const satisfies Record<string, PriorityLevel>
export interface Kebutuhan { gambar: NamaPiksel; data: EvaluationInput }
export interface Kelompok { nama: string; gambar: NamaPiksel; /** Kata lain yang mungkin diketik orang. */ kata: string; isi: Kebutuhan[] }

/** Bayar rutin: harga sekali bayar, dipakai berapa kali sebulan. */
const rutin = (id: string, name: string, gambar: NamaPiksel, category: ItemCategory, p: keyof typeof P, pricePerCycle: number, monthlyUsageSessions: number, billingCycle: BillingCycle = 'monthly', sharedMembers = 1): Kebutuhan =>
  ({ gambar, data: { ...barangBaru('subscription'), id, name, category, priority: P[p], pricePerCycle, monthlyUsageSessions, billingCycle, sharedMembers } as EvaluationInput })
/** Beli sekali: harga, awet berapa bulan, dipakai berapa kali per periode. */
const beli = (id: string, name: string, gambar: NamaPiksel, category: ItemCategory, p: keyof typeof P, price: number, lifespanMonths: number, usageCount: number, usagePeriod: UsagePeriod, lain: { resaleValue?: number; annualMaintenanceCost?: number; extraOwnershipCost?: number } = {}): Kebutuhan =>
  ({ gambar, data: { ...barangBaru('one_time'), id, name, category, priority: P[p], price, lifespanMonths, usageCount, usagePeriod, ...lain } as EvaluationInput })
const contoh = (id: string, gambar: NamaPiksel): Kebutuhan => ({ gambar, data: PRESET.find((x) => x.id === id)! })

/** Semua harga cuma perkiraan supaya ada angka awal. Pengguna bisa menggantinya langsung di layar Adu. */
export const KELOMPOK: Kelompok[] = [
  { nama: 'Kuliah dan sekolah', gambar: 'buku', kata: 'mahasiswa mahasiswi kampus pelajar siswa kos skripsi', isi: [
    beli('laptop', 'Laptop kuliah', 'laptop', 'productivity', 'b', 7500000, 48, 1, 'day', { resaleValue: 2000000 }),
    beli('tablet', 'Tablet buat catatan', 'hp', 'productivity', 'w', 5000000, 48, 5, 'week', { resaleValue: 1500000 }),
    beli('printer', 'Printer sendiri', 'laptop', 'productivity', 'w', 1300000, 48, 2, 'week', { annualMaintenanceCost: 400000 }),
    rutin('fotokopi', 'Cetak di fotokopian', 'buku', 'productivity', 'b', 40000, 8),
    beli('buku-cetak', 'Buku kuliah cetak', 'buku', 'productivity', 'i', 150000, 12, 2, 'week', { resaleValue: 50000 }),
    rutin('ebook', 'Langganan buku digital', 'hp', 'productivity', 'w', 50000, 10),
    rutin('ai', 'Aplikasi AI berbayar', 'laptop', 'productivity', 'w', 330000, 22),
    rutin('kursus', 'Kursus online', 'laptop', 'productivity', 'i', 150000, 8),
    rutin('kos', 'Kos dekat kampus', 'rumah', 'home', 'b', 1200000, 30),
    rutin('pp-kampus', 'Pulang pergi naik kereta', 'kereta', 'transport', 'b', 250000, 22),
    rutin('wifi-kos', 'WiFi kos patungan', 'wifi', 'home', 'b', 300000, 30, 'monthly', 4),
    beli('tas-kuliah', 'Tas kuliah', 'tas', 'fashion', 'b', 350000, 24, 5, 'week'),
  ] },
  { nama: 'Makan dan jajan', gambar: 'makan', kata: 'makanan minuman kuliner bekal kopi boba', isi: [
    contoh('kopi', 'kopi'),
    beli('alat-kopi', 'Alat bikin kopi sendiri', 'kopi', 'food_drink', 'w', 350000, 36, 5, 'week', { annualMaintenanceCost: 900000 }),
    rutin('pesan-makan', 'Pesan makan online', 'makan', 'food_drink', 'w', 1050000, 30),
    rutin('masak', 'Belanja dan masak sendiri', 'makan', 'food_drink', 'b', 600000, 30),
    rutin('katering', 'Katering makan siang', 'makan', 'food_drink', 'w', 660000, 22),
    beli('kotak-bekal', 'Kotak bekal', 'makan', 'food_drink', 'w', 150000, 24, 5, 'week'),
    rutin('boba', 'Boba dan minuman manis', 'kopi', 'food_drink', 'w', 50000, 9, 'weekly'),
    rutin('jajan', 'Jajan camilan', 'mie', 'food_drink', 'w', 60000, 13, 'weekly'),
    rutin('kafe', 'Nongkrong di kafe', 'kopi', 'food_drink', 'w', 300000, 6),
  ] },
  { nama: 'Gaya dan perawatan', gambar: 'botol', kata: 'cewek cewe cowok cowo wanita pria perempuan laki skincare makeup rambut baju', isi: [
    rutin('skincare', 'Skincare rutin', 'botol', 'health_fitness', 'w', 250000, 60),
    rutin('klinik', 'Perawatan wajah di klinik', 'botol', 'health_fitness', 'w', 400000, 1),
    beli('makeup', 'Makeup lengkap', 'botol', 'fashion', 'w', 900000, 12, 4, 'week'),
    beli('parfum', 'Parfum', 'botol', 'fashion', 'w', 350000, 6, 1, 'day'),
    rutin('barbershop', 'Potong rambut di barbershop', 'gunting', 'health_fitness', 'b', 60000, 1),
    beli('cukur', 'Alat cukur sendiri', 'gunting', 'health_fitness', 'w', 350000, 36, 2, 'month'),
    rutin('salon', 'Perawatan rambut di salon', 'gunting', 'health_fitness', 'w', 300000, 1),
    beli('hairdryer', 'Hair dryer', 'gunting', 'health_fitness', 'w', 350000, 48, 4, 'week'),
    beli('sneakers', 'Sneakers', 'sepatu', 'fashion', 'w', 800000, 24, 4, 'week'),
    contoh('sepatu', 'sepatu'),
    beli('tas-merek', 'Tas bermerek', 'tas', 'fashion', 'w', 1500000, 48, 3, 'week', { resaleValue: 500000 }),
    beli('jaket', 'Jaket', 'baju', 'fashion', 'w', 400000, 36, 3, 'week'),
    beli('jam-tangan', 'Jam tangan', 'jam', 'fashion', 'w', 700000, 48, 5, 'week', { resaleValue: 200000 }),
    beli('baju-pesta', 'Beli baju pesta', 'gaun', 'fashion', 'w', 800000, 36, 3, 'year', { resaleValue: 200000 }),
    rutin('sewa-baju', 'Sewa baju pesta', 'gaun', 'fashion', 'w', 900000, 0.25, 'yearly'),
  ] },
  { nama: 'Game, hobi, hiburan', gambar: 'stik', kata: 'cowok cewek main nonton musik konser gaming liburan', isi: [
    beli('konsol', 'Konsol game', 'stik', 'entertainment', 'w', 6500000, 60, 3, 'week', { resaleValue: 2500000 }),
    beli('pc-gaming', 'PC gaming', 'laptop', 'entertainment', 'w', 12000000, 60, 5, 'week', { resaleValue: 4000000 }),
    rutin('topup', 'Top up game', 'stik', 'entertainment', 'w', 150000, 25),
    rutin('rental', 'Main di rental atau warnet', 'stik', 'entertainment', 'w', 120000, 8),
    contoh('streaming', 'streaming'),
    rutin('bioskop', 'Nonton di bioskop', 'tiket', 'entertainment', 'w', 100000, 2),
    rutin('musik', 'Musik tanpa iklan', 'streaming', 'entertainment', 'w', 60000, 30),
    beli('konser', 'Tiket konser', 'tiket', 'entertainment', 'w', 1500000, 1, 1, 'total'),
    beli('gitar', 'Gitar', 'gitar', 'hobby', 'w', 1200000, 60, 3, 'week', { resaleValue: 500000 }),
    beli('kamera', 'Kamera', 'kamera', 'hobby', 'w', 7000000, 60, 1, 'week', { resaleValue: 3000000 }),
    rutin('sewa-kamera', 'Sewa kamera', 'kamera', 'hobby', 'w', 150000, 1),
    rutin('komik', 'Komik dan novel', 'buku', 'hobby', 'w', 100000, 8),
  ] },
  { nama: 'Olahraga', gambar: 'gym', kata: 'gym fitness sehat futsal badminton yoga renang lari', isi: [
    contoh('gym', 'gym'),
    beli('alat-gym', 'Alat olahraga di rumah', 'gym', 'health_fitness', 'i', 1000000, 48, 3, 'week', { resaleValue: 300000 }),
    rutin('yoga', 'Kelas yoga atau pilates', 'gym', 'health_fitness', 'w', 500000, 4),
    beli('matras', 'Matras yoga', 'gym', 'health_fitness', 'i', 200000, 36, 3, 'week'),
    rutin('futsal', 'Patungan futsal', 'bola', 'health_fitness', 'w', 140000, 4),
    rutin('badminton', 'Patungan lapangan badminton', 'bola', 'health_fitness', 'w', 120000, 4),
    rutin('renang', 'Renang', 'bola', 'health_fitness', 'w', 160000, 4),
    beli('sepeda', 'Sepeda', 'sepeda', 'health_fitness', 'w', 3500000, 72, 2, 'week', { resaleValue: 1500000, annualMaintenanceCost: 200000 }),
  ] },
  { nama: 'Kendaraan', gambar: 'motor', kata: 'transportasi motor mobil ojek kereta bus bensin', isi: [
    beli('motor', 'Motor bekas plus bensin', 'motor', 'transport', 'b', 10000000, 60, 44, 'month', { resaleValue: 5000000, annualMaintenanceCost: 3600000 }),
    beli('motor-listrik', 'Motor listrik plus cas', 'motor', 'transport', 'w', 18000000, 60, 44, 'month', { resaleValue: 6000000, annualMaintenanceCost: 1200000 }),
    rutin('ojek', 'Ojek online', 'hp', 'transport', 'w', 800000, 44),
    rutin('kereta', 'Kereta atau bus', 'kereta', 'transport', 'b', 250000, 44),
    beli('mobil', 'Mobil bekas plus bensin', 'mobil', 'transport', 'w', 120000000, 60, 30, 'month', { resaleValue: 70000000, annualMaintenanceCost: 15000000 }),
    rutin('taksi', 'Taksi online', 'mobil', 'transport', 'w', 900000, 15),
    rutin('sewa-mobil', 'Sewa mobil', 'mobil', 'transport', 'w', 700000, 2),
    contoh('servis', 'servis'),
    rutin('parkir', 'Parkir bulanan', 'mobil', 'transport', 'b', 200000, 22),
  ] },
  { nama: 'Anak dan bayi', gambar: 'susu', kata: 'anak anak balita bayi ibu ayah orang tua mama papa mainan sekolah', isi: [
    rutin('popok', 'Popok sekali pakai', 'susu', 'home', 'b', 400000, 60),
    beli('popok-kain', 'Popok kain', 'susu', 'home', 'b', 1200000, 24, 2, 'day', { annualMaintenanceCost: 600000 }),
    beli('stroller', 'Stroller', 'susu', 'home', 'w', 1500000, 30, 3, 'week', { resaleValue: 600000 }),
    beli('gendongan', 'Gendongan bayi', 'susu', 'home', 'b', 400000, 24, 1, 'day', { resaleValue: 100000 }),
    beli('mainan', 'Beli mainan', 'mainan', 'hobby', 'w', 250000, 12, 3, 'week'),
    rutin('sewa-mainan', 'Sewa mainan', 'mainan', 'hobby', 'w', 120000, 15),
    rutin('playground', 'Main di playground', 'mainan', 'entertainment', 'w', 200000, 2),
    beli('buku-anak', 'Buku cerita anak', 'buku', 'hobby', 'i', 80000, 24, 2, 'week'),
    beli('tablet-anak', 'Tablet buat anak', 'hp', 'entertainment', 'w', 2000000, 36, 4, 'week', { resaleValue: 500000 }),
    rutin('les', 'Les anak', 'buku', 'productivity', 'i', 400000, 8),
    rutin('daycare', 'Daycare', 'rumah', 'home', 'b', 1800000, 22),
    rutin('pengasuh', 'Pengasuh di rumah', 'rumah', 'home', 'b', 2800000, 26),
    rutin('uang-jajan', 'Uang jajan sekolah', 'mie', 'food_drink', 'b', 60000, 22, 'weekly'),
    beli('sepeda-anak', 'Sepeda anak', 'sepeda', 'hobby', 'w', 900000, 30, 3, 'week', { resaleValue: 300000 }),
  ] },
  { nama: 'Rumah dan pasangan', gambar: 'rumah', kata: 'suami istri pasutri keluarga pacar berdua rumah tangga nikah dapur', isi: [
    beli('mesin-cuci', 'Mesin cuci', 'cuci', 'home', 'b', 2500000, 84, 12, 'month', { resaleValue: 500000, annualMaintenanceCost: 500000 }),
    rutin('laundry', 'Laundry kiloan', 'cuci', 'home', 'w', 240000, 8),
    beli('ac', 'AC plus listriknya', 'kipas', 'home', 'w', 4000000, 84, 1, 'day', { annualMaintenanceCost: 2400000 }),
    beli('kipas-angin', 'Kipas angin', 'kipas', 'home', 'b', 300000, 48, 1, 'day', { annualMaintenanceCost: 200000 }),
    beli('rice-cooker', 'Rice cooker', 'makan', 'home', 'b', 450000, 60, 1, 'day'),
    beli('air-fryer', 'Air fryer', 'makan', 'home', 'w', 800000, 48, 3, 'week'),
    beli('robot-vakum', 'Robot vacuum', 'kipas', 'home', 'w', 2500000, 48, 4, 'week', { annualMaintenanceCost: 200000 }),
    rutin('art', 'Asisten rumah tangga', 'rumah', 'home', 'w', 1200000, 12),
    beli('kasur', 'Kasur', 'kasur', 'home', 'b', 3000000, 96, 1, 'day'),
    beli('tv', 'TV', 'streaming', 'entertainment', 'w', 3000000, 84, 5, 'week', { resaleValue: 500000 }),
    rutin('internet', 'Internet rumah', 'wifi', 'home', 'b', 350000, 30),
    rutin('galon', 'Air galon', 'botol', 'home', 'b', 22000, 30, 'weekly'),
    beli('filter-air', 'Filter air minum', 'botol', 'home', 'w', 600000, 36, 1, 'day', { annualMaintenanceCost: 300000 }),
    rutin('makan-berdua', 'Makan malam berdua di luar', 'hati', 'food_drink', 'w', 400000, 2),
    rutin('piknik', 'Masak spesial di rumah', 'hati', 'food_drink', 'w', 150000, 2),
    rutin('liburan', 'Liburan keluarga', 'hati', 'entertainment', 'w', 5000000, 0.5, 'yearly'),
    rutin('kontrakan', 'Kontrakan', 'rumah', 'home', 'b', 24000000, 30, 'yearly'),
  ] },
  { nama: 'Kerja dan gadget', gambar: 'laptop', kata: 'kantor karyawan freelance hp wfh gadget', isi: [
    beli('hp-baru', 'HP baru', 'hp', 'gadget', 'b', 4500000, 36, 1, 'day', { resaleValue: 1200000 }),
    beli('hp-bekas', 'HP bekas', 'hp', 'gadget', 'b', 2200000, 24, 1, 'day', { resaleValue: 600000 }),
    contoh('tws', 'tws'),
    beli('smartwatch', 'Smartwatch', 'jam', 'gadget', 'w', 1000000, 36, 1, 'day', { resaleValue: 200000 }),
    beli('monitor', 'Monitor', 'laptop', 'productivity', 'w', 1800000, 60, 5, 'week', { resaleValue: 500000 }),
    beli('kursi-kerja', 'Kursi kerja', 'kursi', 'productivity', 'i', 1200000, 60, 5, 'week'),
    rutin('coworking', 'Coworking space', 'kursi', 'productivity', 'w', 800000, 12),
    rutin('kerja-kafe', 'Kerja dari kafe', 'kopi', 'productivity', 'w', 400000, 8),
    rutin('paket-data', 'Paket data', 'wifi', 'gadget', 'b', 100000, 30),
    rutin('cloud', 'Penyimpanan online', 'wifi', 'productivity', 'w', 45000, 20),
  ] },
  { nama: 'Hewan peliharaan', gambar: 'kucing', kata: 'kucing anjing ikan hewan anabul', isi: [
    rutin('makan-kucing', 'Makanan dan pasir kucing', 'kucing', 'home', 'b', 350000, 60),
    rutin('grooming', 'Grooming di pet shop', 'kucing', 'home', 'w', 100000, 1),
    beli('alat-grooming', 'Alat grooming sendiri', 'kucing', 'home', 'w', 250000, 24, 2, 'month'),
    beli('akuarium', 'Akuarium', 'kucing', 'hobby', 'w', 700000, 48, 1, 'day', { annualMaintenanceCost: 600000 }),
  ] },
]
export const SEMUA_KEBUTUHAN = KELOMPOK.flatMap((k) => k.isi)
export const GAMBAR_KEBUTUHAN: Record<string, NamaPiksel> = Object.fromEntries(SEMUA_KEBUTUHAN.map((x) => [x.data.id, x.gambar]))

/** Pasangan yang sering bikin orang bingung. */
export const ADU_SIAP: [kiri: string, kanan: string, nama: string][] = [
  ['kos', 'pp-kampus', 'Kos atau pulang pergi'],
  ['motor', 'ojek', 'Motor atau ojek online'],
  ['mesin-cuci', 'laundry', 'Mesin cuci atau laundry'],
  ['popok', 'popok-kain', 'Popok sekali pakai atau kain'],
  ['pesan-makan', 'masak', 'Pesan makan atau masak'],
  ['gym', 'alat-gym', 'Gym atau alat di rumah'],
  ['barbershop', 'cukur', 'Barbershop atau cukur sendiri'],
  ['baju-pesta', 'sewa-baju', 'Beli atau sewa baju pesta'],
  ['hp-baru', 'hp-bekas', 'HP baru atau bekas'],
  ['mainan', 'sewa-mainan', 'Beli atau sewa mainan'],
  ['konsol', 'rental', 'Konsol atau rental'],
  ['makan-berdua', 'piknik', 'Makan di luar atau masak berdua'],
]
