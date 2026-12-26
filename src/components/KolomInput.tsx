import { useId, useState } from 'react'
import type { Kolom } from '../data/preset'
import { bacaAngka, bacaRupiah } from './format'

export function KolomInput({ kolom, nilai, ubah }: { kolom: Omit<Kolom, 'kunci'>; nilai: number; ubah: (n: number) => void }) {
  const id = useId()
  const [draf, setDraf] = useState<string | null>(null)
  const rupiah = kolom.jenis === 'rupiah'
  const rapi = nilai.toLocaleString('id-ID', { maximumFractionDigits: 2 })

  function ketik(t: string) {
    if (rupiah) { ubah(bacaRupiah(t)); setDraf(t.replace(/\D/g, '') === '' ? '' : null); return }
    setDraf(t)
    ubah(Math.min(kolom.max, bacaAngka(t)))
  }
  function selesai() {
    setDraf(null)
    if (!rupiah) ubah(Math.max(kolom.min, Math.min(kolom.max, kolom.jenis === 'angka' ? Math.round(nilai) : nilai)))
  }
  const isi = Math.min(100, ((Math.min(nilai, kolom.max) - kolom.min) / (kolom.max - kolom.min)) * 100)

  return (
    <div className="kolom">
      <div className="kolom-atas">
        <label htmlFor={id}>{kolom.label}</label>
        <div className="kotak">
          {rupiah && <span>Rp</span>}
          <input id={id} inputMode={rupiah ? 'numeric' : 'decimal'} autoComplete="off" value={draf ?? rapi}
            size={Math.max(2, (draf ?? rapi).length)} aria-describedby={kolom.bantuan ? `${id}-b` : undefined}
            onFocus={(e) => e.target.select()} onChange={(e) => ketik(e.target.value)} onBlur={selesai} />
          {kolom.satuan && <span>{kolom.satuan}</span>}
        </div>
      </div>
      <input type="range" aria-label={`Geser ${kolom.label.toLowerCase()}`} min={kolom.min} max={kolom.max} step={kolom.langkah}
        value={Math.min(nilai, kolom.max)} style={{ '--isi': `${Math.max(0, isi)}%` } as React.CSSProperties}
        onChange={(e) => { setDraf(null); ubah(Number(e.target.value)) }} />
      {kolom.bantuan && <p className="bantuan" id={`${id}-b`}>{kolom.bantuan}</p>}
    </div>
  )
}
