import { Check, ChevronDown, Download, Minus, Moon, Plus, Share, SlidersHorizontal, Sun, Trash2, X } from 'lucide-react'

const IKON = {
  cek: Check, silang: X, minus: Minus, tambah: Plus, rak: SlidersHorizontal, matahari: Sun, bulan: Moon,
  bagikan: Share, unduh: Download, hapus: Trash2, bawah: ChevronDown,
}
export type NamaIkon = keyof typeof IKON

export function Ikon({ nama, ukuran = 20 }: { nama: NamaIkon; ukuran?: number }) {
  const Gambar = IKON[nama]
  return <Gambar size={ukuran} aria-hidden="true" />
}
