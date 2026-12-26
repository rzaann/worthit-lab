import { useState } from 'react'
import type { EvaluationInput, EvaluationResult, IncomeProfile } from '../types/worthit'
import { PRESET } from '../data/preset'
import { biayaBulanan, layanan, skenarioPakai } from '../data/sumber'
import { angka, rupiah } from './format'
import { GrafikImpas, type Garis } from './GrafikHasil'
import { Lencana } from './Lencana'

const garis = (nama: string, { metrics: m }: EvaluationResult): Garis => m.kind === 'one_time'
  ? { nama, awal: m.netTotalCost, perBulan: 0 } : { nama, awal: 0, perBulan: m.monthlyEquivalent }

export function Adu({ aktif, items, profil }: { aktif: EvaluationInput; items: EvaluationInput[]; profil: IncomeProfile | null }) {
  const [pilih, setPilih] = useState(['aktif', PRESET.find((p) => p.id !== aktif.id.split('--')[0] && p.type !== aktif.type)!.id])
  const cari = (id: string) => id === 'aktif' ? aktif : [...items, ...PRESET].find((x) => x.id === id) ?? aktif
  const sisi = pilih.map((id) => { const data = cari(id); return { data, hasil: layanan.evaluasi(data, profil), males: skenarioPakai(data, profil)[2] } })
  const banding = layanan.bandingkan(sisi[0].data, sisi[1].data, profil)
  const sama = sisi[0].data.id === sisi[1].data.id
  const menang = sama || banding.winnerItemId === null ? -1 : banding.winnerItemId === sisi[0].data.id ? 0 : 1
  const nama = (i: number) => sisi[i].data.name.trim() || 'Tanpa nama'
  const baris: { label: string; nilai: (number | null)[]; format: (n: number) => string; besarMenang?: boolean }[] = [
    { label: 'Skor', nilai: sisi.map((s) => s.hasil.score), format: (n) => String(Math.round(n)), besarMenang: true },
    { label: 'Biaya per bulan', nilai: sisi.map((s) => biayaBulanan(s.hasil)), format: rupiah },
    { label: 'Biaya tiap pakai', nilai: sisi.map((s) => s.hasil.headlineCost), format: rupiah },
    { label: 'Tiap pakai kalau pemakaian turun setengah', nilai: sisi.map((s) => s.males), format: rupiah },
    { label: 'Jam kerja per bulan', nilai: sisi.map((s) => s.data.type === 'subscription' ? s.hasil.effectiveWorkTime.hours : null), format: (n) => `${angka(n)} jam` },
  ]
  return (
    <section className="kaca adu" aria-label="Adu dua opsi">
      <h2 aria-live="polite">{sama ? 'Pilih dua hal yang berbeda' : menang < 0 ? 'Seri. Biaya bulanannya sama.' : `${nama(menang)} lebih ringan ${rupiah(banding.monthlyCostDelta)} sebulan`}</h2>
      <div className="adu-grid">
        {sisi.map((s, i) => (
          <div key={i} className={`adu-kepala ${menang === i ? 'menang' : ''}`}>
            <label htmlFor={`adu${i}`}>{i === 0 ? 'Opsi pertama' : 'Opsi kedua'}</label>
            <select id={`adu${i}`} value={pilih[i]} onChange={(e) => setPilih(pilih.map((p, j) => (j === i ? e.target.value : p)))}>
              <option value="aktif">{aktif.name.trim() || 'Tanpa nama'} (lagi dihitung)</option>
              {items.length > 0 && <optgroup label="Dari rak">{items.map((x) => <option key={x.id} value={x.id}>{x.name || 'Tanpa nama'}</option>)}</optgroup>}
              <optgroup label="Contoh">{PRESET.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>
            </select>
            <Lencana verdict={s.hasil.verdict} />
            {menang === i && <span className="paling">Paling hemat</span>}
          </div>
        ))}
        {baris.filter((x) => x.nilai.some((n) => n !== null)).map((x) => {
          const [p, q] = x.nilai
          const unggul = p === null || q === null || Math.round(p) === Math.round(q) ? -1 : (p < q) !== Boolean(x.besarMenang) ? 0 : 1
          return (
            <div className="adu-baris" key={x.label} role="group" aria-label={x.label}>
              <p>{x.label}</p>
              {x.nilai.map((n, i) => <span key={i} className={unggul === i ? 'unggul' : ''}>{n === null ? <em>Tidak ada</em> : x.format(n)}{unggul === i && <small>{x.besarMenang ? 'lebih tinggi' : 'lebih ringan'}</small>}</span>)}
            </div>
          )
        })}
      </div>
      {!sama && <GrafikImpas a={garis(nama(0), sisi[0].hasil)} b={garis(nama(1), sisi[1].hasil)} bulanImpas={banding.breakEvenMonths} />}
    </section>
  )
}
