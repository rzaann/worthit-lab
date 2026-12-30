import { Check, CircleAlert, ChevronDown, Clock, Download, Minus, Moon, Plus, Share, SlidersHorizontal, Sun, Trash2, Wallet, X } from 'lucide-react'

const IKON = {
  cek: Check, silang: X, minus: Minus, tambah: Plus, rak: SlidersHorizontal, matahari: Sun, bulan: Moon,
  bagikan: Share, unduh: Download, hapus: Trash2, bawah: ChevronDown, awas: CircleAlert, jam: Clock, profil: Wallet,
}
export type NamaIkon = keyof typeof IKON

export function Ikon({ nama, ukuran = 20 }: { nama: NamaIkon; ukuran?: number }) {
  const Gambar = IKON[nama]
  return <Gambar size={ukuran} strokeWidth={3} strokeLinecap="butt" strokeLinejoin="miter" aria-hidden="true" />
}
