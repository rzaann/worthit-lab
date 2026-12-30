import { useState } from 'react'
import { SETARA } from '../data/setara'
import { bacaRupiah, rupiah } from './format'
import { Piksel } from './Piksel'

const KUNCI = 'worthit-setara'
const MAKS_GAMBAR = 20
interface Simpanan { pilih: number; harga: Record<string, number> }
function baca(): Simpanan {
  try {
    const s = JSON.parse(localStorage.getItem(KUNCI) ?? 'null') as Partial<Simpanan> | null
    const harga = Object.fromEntries(Object.entries(s?.harga ?? {}).filter(([, n]) => typeof n === 'number' && n > 0))
    return { pilih: Number.isInteger(s?.pilih) && SETARA[s!.pilih!] ? s!.pilih! : 0, harga }
  } catch { return { pilih: 0, harga: {} } }
}

/** Nominalnya diterjemahkan ke barang yang gampang dibayangkan. */
export function Setara({ nominal, perBulan }: { nominal: number; perBulan: boolean }) {
  const [s, setS] = useState(baca)
  const [draf, setDraf] = useState<string | null>(null)
  const b = SETARA[s.pilih], harga = s.harga[b.kunci] ?? b.harga
  function ganti(baru: Simpanan) {
    setS(baru)
    try { localStorage.setItem(KUNCI, JSON.stringify(baru)) } catch { /* mode privat: pilihannya tidak diingat */ }
  }
  if (nominal <= 0) return null
  const jumlah = Math.floor(nominal / harga + 1e-9), tampil = Math.min(jumlah, MAKS_GAMBAR)
  return (
    <section className="slot setara" aria-label="Setara apa">
      <h3>{jumlah < 1 ? `Belum sampai satu ${b.nama}` : `Setara ${jumlah.toLocaleString('id-ID')} ${b.nama}${perBulan ? ' tiap bulan' : ''}`}</h3>
      {tampil > 0 && <div className="setara-gambar" aria-hidden="true">{Array.from({ length: tampil }, (_, i) => <Piksel key={`${b.kunci}${i}`} nama={b.kunci} ukuran={28} />)}{jumlah > tampil && <span>+{(jumlah - tampil).toLocaleString('id-ID')}</span>}</div>}
      <div className="setara-atur">
        <label>Harga satuannya <span className="kotak"><span>Rp</span><span className="ukur"><span aria-hidden="true">{draf ?? harga.toLocaleString('id-ID')}</span>
          <input inputMode="numeric" autoComplete="off" value={draf ?? harga.toLocaleString('id-ID')} onBlur={() => setDraf(null)}
            onChange={(e) => { const n = bacaRupiah(e.target.value); setDraf(n > 0 ? null : ''); if (n > 0) ganti({ ...s, harga: { ...s.harga, [b.kunci]: n } }) }} /></span></span></label>
        <button type="button" className="tombol" onClick={() => { setDraf(null); ganti({ ...s, pilih: (s.pilih + 1) % SETARA.length }) }}>Ganti pembanding</button>
      </div>
      <p className="sr">{rupiah(nominal)} dibagi {rupiah(harga)}</p>
    </section>
  )
}
