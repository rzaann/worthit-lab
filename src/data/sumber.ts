// Satu-satunya pintu dari tampilan ke logika.
// Saat src/lib siap, ganti isi `layanan` di sini. Komponen tidak perlu disentuh.
import { HASIL_DUMMY } from './hasilDummy'
import { contohUntuk } from './preset'
import type { Layanan } from './tipe'

/** true = angka hasil masih contoh. Ubah ke false setelah logika asli dipasang. */
export const PAKAI_DUMMY = true

export const layanan: Layanan = {
  hitung: (data) => HASIL_DUMMY[data.idContoh ?? ''] ?? HASIL_DUMMY[contohUntuk(data.mode).idContoh!],
  // muat, simpan             -> penyimpanan lokal
  // buatTautan, bacaTautan   -> shareLink.ts
  // buatKalender             -> pembuat file .ics
  // ekspor, impor            -> cadangan JSON
}
