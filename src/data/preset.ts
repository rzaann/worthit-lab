import type { Ambang, DataHitung, Mode, PetaInput, Profil } from './tipe'

export const NAMA_MODE: Record<Mode, string> = {
  langganan: 'Langganan', barang: 'Barang', jamKerja: 'Jam kerja', kebiasaan: 'Kebiasaan',
}

export const PROFIL_AWAL: Profil = { pemasukan: 4500000, jamPerMinggu: 40, jatah: 750000, hargaMakan: 18000 }

export const AMBANG_AWAL: Ambang = {
  langganan: { hijau: 70, merah: 100 },
  barang: { hijau: 60, merah: 100 },
  jamKerja: { hijau: 10, merah: 30 },
  kebiasaan: { hijau: 75, merah: 100 },
}

export const ARTI_RASIO: Record<Mode, string> = {
  langganan: 'biaya tiap pakai dibanding bayar sekali',
  barang: 'biaya tiap pakai dibanding alternatifnya',
  jamKerja: 'harga dibanding pemasukan sebulan',
  kebiasaan: 'biaya bikin sendiri dibanding jajan',
}

/** Harga di sini cuma angka contoh, bukan harga resmi. */
export const PRESET: { id: string; data: DataHitung }[] = [
  { id: 'gym', data: { idContoh: 'gym', mode: 'langganan', nama: 'Gym bulanan', nilai: { hargaBulanan: 300000, hargaTahunan: 2700000, pakaiPerBulan: 8, hargaSekali: 50000, berhentiBulan: 4 } } },
  { id: 'streaming', data: { idContoh: 'streaming', mode: 'langganan', nama: 'Layanan streaming', nilai: { hargaBulanan: 65000, hargaTahunan: 650000, pakaiPerBulan: 10, hargaSekali: 12000, berhentiBulan: 6 } } },
  { id: 'sepatu', data: { idContoh: 'sepatu', mode: 'barang', nama: 'Sepatu lari', nilai: { harga: 900000, pakaiPerMinggu: 2, umurBulan: 18, hargaSekali: 15000, hargaJual: 200000 } } },
  { id: 'tws', data: { idContoh: 'tws', mode: 'barang', nama: 'TWS', nilai: { harga: 450000, pakaiPerMinggu: 6, umurBulan: 24, hargaSekali: 2000, hargaJual: 100000 } } },
  { id: 'kopi', data: { idContoh: 'kopi', mode: 'kebiasaan', nama: 'Kopi harian', nilai: { hargaJajan: 20000, kaliPerMinggu: 5, hargaAlat: 650000, biayaBahan: 5000, rentangBulan: 12, imbalHasil: 4 } } },
  { id: 'servis', data: { idContoh: 'servis', mode: 'jamKerja', nama: 'Servis rutin motor', nilai: { harga: 250000, nabungBulan: 2 } } },
]

export const contohUntuk = (mode: Mode) => PRESET.find((p) => p.data.mode === mode)!.data

export interface Kolom {
  kunci: string
  label: string
  jenis: 'rupiah' | 'angka' | 'persen'
  satuan?: string
  min: number
  max: number
  langkah: number
  bantuan?: string
  /** Nilainya milik profil, jadi dipakai bersama semua mode. */
  profil?: boolean
}
type KolomMode<M extends Mode> = Omit<Kolom, 'kunci'> & ({ kunci: keyof PetaInput[M]; profil?: false } | { kunci: keyof Profil; profil: true })

const rp = (max: number, langkah: number) => ({ jenis: 'rupiah' as const, min: 0, max, langkah })
const angka = (min: number, max: number, satuan: string, langkah = 1) => ({ jenis: 'angka' as const, min, max, langkah, satuan })

export const KOLOM: { [M in Mode]: { utama: KolomMode<M>[]; lanjutan: KolomMode<M>[] } } = {
  langganan: {
    utama: [
      { kunci: 'hargaBulanan', label: 'Harga per bulan', ...rp(1000000, 5000) },
      { kunci: 'pakaiPerBulan', label: 'Dipakai berapa kali sebulan', ...angka(0, 31, 'kali'), bantuan: 'Yang realistis, bukan yang diniatin.' },
      { kunci: 'hargaSekali', label: 'Harga kalau bayar sekali pakai', ...rp(200000, 1000), bantuan: 'Misalnya tiket harian atau sewa satuan.' },
      { kunci: 'hargaTahunan', label: 'Harga paket setahun', ...rp(10000000, 50000) },
    ],
    lanjutan: [{ kunci: 'berhentiBulan', label: 'Kalau berhenti di bulan ke', ...angka(1, 12, 'bulan') }],
  },
  barang: {
    utama: [
      { kunci: 'harga', label: 'Harga barang', ...rp(15000000, 50000) },
      { kunci: 'pakaiPerMinggu', label: 'Dipakai berapa kali seminggu', ...angka(0, 21, 'kali') },
      { kunci: 'umurBulan', label: 'Kira-kira awet berapa lama', ...angka(1, 60, 'bulan') },
      { kunci: 'hargaSekali', label: 'Biaya alternatif sekali pakai', ...rp(200000, 1000), bantuan: 'Kalau nggak beli, tiap butuh keluar berapa?' },
    ],
    lanjutan: [{ kunci: 'hargaJual', label: 'Perkiraan harga jual kembali', ...rp(15000000, 50000) }],
  },
  jamKerja: {
    utama: [
      { kunci: 'harga', label: 'Harga yang mau dibeli', ...rp(15000000, 50000) },
      { kunci: 'pemasukan', label: 'Gaji atau uang saku sebulan', ...rp(20000000, 100000), profil: true },
      { kunci: 'jamPerMinggu', label: 'Jam kerja atau kuliah seminggu', ...angka(1, 80, 'jam'), profil: true },
    ],
    lanjutan: [
      { kunci: 'hargaMakan', label: 'Harga sekali makan kamu', ...rp(100000, 1000), profil: true },
      { kunci: 'nabungBulan', label: 'Mau ditabung berapa bulan', ...angka(1, 24, 'bulan') },
    ],
  },
  kebiasaan: {
    utama: [
      { kunci: 'hargaJajan', label: 'Harga sekali jajan', ...rp(150000, 1000) },
      { kunci: 'kaliPerMinggu', label: 'Berapa kali seminggu', ...angka(0, 21, 'kali') },
      { kunci: 'hargaAlat', label: 'Harga alat buat bikin sendiri', ...rp(5000000, 25000) },
      { kunci: 'biayaBahan', label: 'Bahan sekali bikin', ...rp(100000, 500) },
    ],
    lanjutan: [
      { kunci: 'rentangBulan', label: 'Dihitung selama', ...angka(1, 36, 'bulan') },
      { kunci: 'imbalHasil', label: 'Imbal hasil tabungan setahun', jenis: 'persen', satuan: '%', min: 0, max: 12, langkah: 0.5, bantuan: 'Cuma perkiraan. Hasil sebenarnya bisa beda.' },
    ],
  },
}
