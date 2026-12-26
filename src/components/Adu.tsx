import { useState } from 'react'
import type { Ambang, DataHitung, ItemRak, Profil } from '../data/tipe'
import { PRESET } from '../data/preset'
import { angka, rupiah, statusDari } from './format'
import { layanan } from '../data/sumber'
import { Lencana } from './Lencana'

export function Adu({ aktif, rak, profil, ambang }: { aktif: DataHitung; rak: ItemRak[]; profil: Profil; ambang: Ambang }) {
  const [pilih, setPilih] = useState(['aktif', PRESET.find((p) => p.id !== aktif.idContoh)!.id])
  const cari = (id: string) => id === 'aktif' ? aktif : rak.find((r) => r.id === id)?.data ?? PRESET.find((p) => p.id === id)?.data ?? aktif
  const sisi = pilih.map((id) => {
    const data = cari(id)
    const hasil = layanan.hitung(data, profil)
    return { data, hasil, status: statusDari(hasil.rasioPersen, data.mode, ambang) }
  })
  const [a, b] = sisi
  const beda = Math.round(b.hasil.bebanBulanan) - Math.round(a.hasil.bebanBulanan)
  const menang = beda === 0 ? -1 : beda > 0 ? 0 : 1
  const nama = (i: number) => sisi[i].data.nama.trim() || 'Tanpa nama'
  const baris: { label: string; nilai: (number | null)[]; format: (n: number) => string }[] = [
    { label: 'Beban per bulan', nilai: sisi.map((s) => s.hasil.bebanBulanan), format: rupiah },
    { label: 'Biaya tiap pakai', nilai: sisi.map((s) => s.hasil.biayaPerPakai), format: rupiah },
    { label: 'Tiap pakai kalau pemakaian turun setengah', nilai: sisi.map((s) => s.hasil.skenario?.find((k) => k.id === 'males')?.biayaPerPakai ?? null), format: rupiah },
    { label: 'Total biaya yang dihitung', nilai: sisi.map((s) => s.hasil.totalBiaya), format: rupiah },
    { label: 'Setara jam kerja', nilai: sisi.map((s) => s.hasil.jamKerja), format: (n) => `${angka(n)} jam` },
  ]
  return (
    <section className="kaca adu" aria-label="Adu dua opsi">
      <h2 aria-live="polite">{menang < 0 ? 'Seri. Beban bulanannya sama.' : `${nama(menang)} lebih ringan ${rupiah(Math.abs(beda))} sebulan`}</h2>
      <div className="adu-grid">
        {sisi.map((s, i) => (
          <div key={i} className={`adu-kepala ${menang === i ? 'menang' : ''}`}>
            <label htmlFor={`adu${i}`}>{i === 0 ? 'Opsi pertama' : 'Opsi kedua'}</label>
            <select id={`adu${i}`} value={pilih[i]} onChange={(e) => setPilih(pilih.map((p, j) => (j === i ? e.target.value : p)))}>
              <option value="aktif">{aktif.nama.trim() || 'Tanpa nama'} (lagi dihitung)</option>
              {rak.length > 0 && <optgroup label="Dari rak">{rak.map((r) => <option key={r.id} value={r.id}>{r.data.nama || 'Tanpa nama'}</option>)}</optgroup>}
              <optgroup label="Contoh">{PRESET.map((p) => <option key={p.id} value={p.id}>{p.data.nama}</option>)}</optgroup>
            </select>
            <Lencana status={s.status} />
            {menang === i && <span className="paling">Paling hemat</span>}
          </div>
        ))}
        {baris.map((x) => {
          const [p, q] = x.nilai
          const unggul = p === null || q === null || Math.round(p * 10) === Math.round(q * 10) ? -1 : p < q ? 0 : 1
          return (
            <div className="adu-baris" key={x.label} role="group" aria-label={x.label}>
              <p>{x.label}</p>
              {x.nilai.map((n, i) => <span key={i} className={unggul === i ? 'unggul' : ''}>{n === null ? <em>Tidak ada</em> : x.format(n)}{unggul === i && <small>lebih murah</small>}</span>)}
            </div>
          )
        })}
      </div>
    </section>
  )
}
