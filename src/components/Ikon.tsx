import { Calculator, Check, CircleAlert, ChevronDown, Clock, Download, House, Link, Minus, Moon, Package, Plus, Scale, Share, Sun, Trash2, Volume2, VolumeX, Wallet, X } from 'lucide-react'

const IKON = {
  cek: Check, silang: X, minus: Minus, tambah: Plus, rak: Package, hitung: Calculator, adu: Scale, rumah: House, tautan: Link, suara: Volume2, bisu: VolumeX, matahari: Sun, bulan: Moon,
  bagikan: Share, unduh: Download, hapus: Trash2, bawah: ChevronDown, awas: CircleAlert, jam: Clock, profil: Wallet,
}
export type NamaIkon = keyof typeof IKON

export function Ikon({ nama, ukuran = 20 }: { nama: NamaIkon; ukuran?: number }) {
  const Gambar = IKON[nama]
  return <Gambar size={ukuran} strokeWidth={3} strokeLinecap="butt" strokeLinejoin="miter" aria-hidden="true" />
}
