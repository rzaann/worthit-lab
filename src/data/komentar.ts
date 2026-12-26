import type { VerdictLevel } from '../types/worthit'

export const LABEL_VERDICT: Record<VerdictLevel, string> = { worth_it: 'Layak Beli', consider: 'Pertimbangkan', rethink: 'Tahan Dulu', skip: 'Lewati Saja' }

export const KOMENTAR: Record<VerdictLevel, string> = {
  worth_it: 'Kepakai banget ini mah. Asal rutin, gas aja.',
  consider: 'Boleh, tapi pastiin beneran dipakai, bukan jadi pajangan.',
  rethink: 'Tidur dulu semalam. Besok lihat masih pengin apa nggak.',
  skip: 'Simpan aja duitnya. Kamu bakal berterima kasih nanti.',
}
