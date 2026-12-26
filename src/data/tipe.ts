// Bentuk data yang dipakai tampilan. Sementara di sini karena src/types/worthit.ts masih kosong.
// Kalau sudah disepakati, pindahkan isinya ke sana dan ganti import-nya.

export type Mode = 'langganan' | 'barang' | 'jamKerja' | 'kebiasaan'

export interface InputLangganan {
  hargaBulanan: number
  hargaTahunan: number
  pakaiPerBulan: number
  /** Harga sekali pakai tanpa langganan, misalnya tiket harian gym. */
  hargaSekali: number
  /** Berhenti setelah bulan ke berapa (1-12). */
  berhentiBulan: number
}

export interface InputBarang {
  harga: number
  pakaiPerMinggu: number
  umurBulan: number
  /** Biaya sewa atau alternatif untuk sekali pakai. */
  hargaSekali: number
  hargaJual: number
}

export interface InputJamKerja {
  harga: number
  /** Mau ditabung berapa bulan sebelum beli. */
  nabungBulan: number
}

export interface InputKebiasaan {
  hargaJajan: number
  kaliPerMinggu: number
  hargaAlat: number
  /** Biaya bahan sekali bikin sendiri. */
  biayaBahan: number
  rentangBulan: number
  /** Perkiraan imbal hasil per tahun, dalam persen. */
  imbalHasil: number
}

export interface PetaInput {
  langganan: InputLangganan
  barang: InputBarang
  jamKerja: InputJamKerja
  kebiasaan: InputKebiasaan
}

export type DataHitung = {
  [M in Mode]: { mode: M; nama: string; nilai: PetaInput[M]; /** YYYY-MM-DD */ tanggalPerpanjangan?: string; /** Asal contoh, dipakai data dummy. */ idContoh?: string }
}[Mode]

export interface Profil {
  /** Gaji atau uang saku per bulan. */
  pemasukan: number
  jamPerMinggu: number
  /** Jatah bulanan untuk langganan dan belanja keinginan. */
  jatah: number
  hargaMakan: number
}

export type Satuan = 'rupiah' | 'kali' | 'bulan' | 'jam' | 'porsi'

export interface Rincian {
  label: string
  /** null berarti tidak bisa dihitung atau tidak tercapai. */
  nilai: number | null
  satuan: Satuan
  /** Teks pengganti saat nilai null. */
  kosong?: string
}

export interface Skenario {
  id: 'rajin' | 'normal' | 'males'
  kaliPerBulan: number
  biayaPerPakai: number | null
}

export interface Grafik {
  /** A = pilihan yang bayarnya terus jalan, B = pilihan bayar di depan. */
  labelA: string
  labelB: string
  titik: { bulan: number; a: number; b: number }[]
  /** Bulan saat B mulai sama atau lebih murah. null = tidak tercapai. */
  bulanImpas: number | null
}

export interface HasilHitung {
  utama: Rincian
  /** Dasar lencana warna. Makin kecil makin bagus. null = datanya belum cukup. */
  rasioPersen: number | null
  biayaPerPakai: number | null
  bebanBulanan: number
  totalBiaya: number
  jamKerja: number | null
  rincian: Rincian[]
  skenario: Skenario[] | null
  grafik: Grafik | null
}

export type Status = 'hijau' | 'kuning' | 'merah'

/** Hijau sampai batas `hijau`, merah di atas batas `merah`. Dalam persen. */
export type Ambang = Record<Mode, { hijau: number; merah: number }>

export interface ItemRak {
  id: string
  data: DataHitung
}

export interface DataTersimpan {
  rak: ItemRak[]
  profil: Profil
  ambang: Ambang
}

/** Semua yang dibutuhkan tampilan dari sisi logika. */
export interface Layanan {
  hitung(data: DataHitung, profil: Profil): HasilHitung
  // Fungsi di bawah opsional. Tombolnya baru muncul setelah fungsinya diisi.
  muat?(): Partial<DataTersimpan> | null
  simpan?(data: DataTersimpan): void
  buatTautan?(data: DataHitung): string
  bacaTautan?(url: string): DataHitung | null
  buatKalender?(data: DataHitung, hariSebelum: 3 | 7): string
  ekspor?(data: DataTersimpan): string
  impor?(teks: string): DataTersimpan
}
