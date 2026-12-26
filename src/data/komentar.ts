import type { HasilHitung, Mode, Status } from './tipe'

export const LABEL_STATUS: Record<Status, string> = { hijau: 'Worth it', kuning: 'Pikir lagi', merah: 'Tahan dulu' }

const KOMENTAR: Record<Mode, Record<Status, string>> = {
  langganan: {
    hijau: 'Kepakai banget ini mah. Asal rutinnya jalan terus, gas aja.',
    kuning: 'Tipis nih. Bolos beberapa kali aja udah mending bayar satuan.',
    merah: 'Kamu lagi nyumbang ke mereka. Bayar satuan masih lebih murah.',
  },
  barang: {
    hijau: 'Bakal balik modal. Rawat yang bener biar makin murah.',
    kuning: 'Boleh, tapi pastiin beneran dipakai, bukan jadi pajangan.',
    merah: 'Sewa atau pinjam dulu deh. Belum sebanding sama pemakaianmu.',
  },
  jamKerja: {
    hijau: 'Aman, nggak bikin kamu makan mi instan sampai akhir bulan.',
    kuning: 'Lumayan kerasa. Nyicil nabung dulu biar nggak kaget.',
    merah: 'Berat ini. Tidur dulu semalam, besok lihat masih pengin apa nggak.',
  },
  kebiasaan: {
    hijau: 'Bikin sendiri jauh lebih irit. Dompetmu bakal berterima kasih.',
    kuning: 'Ada hematnya, tapi alatnya harus rajin dipakai.',
    merah: 'Jajan aja nggak apa-apa. Beli alatnya malah lebih boros.',
  },
}

export function komentar(mode: Mode, status: Status | null, h: HasilHitung) {
  if (status === null) return 'Angkanya belum lengkap. Isi kolom yang masih nol, nanti aku nilai.'
  if (mode !== 'jamKerja' && h.biayaPerPakai === null) return 'Nggak pernah dipakai? Ya jangan dibeli dong.'
  return KOMENTAR[mode][status]
}
