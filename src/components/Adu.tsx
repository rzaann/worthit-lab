import { useState, type CSSProperties } from 'react'
import type { EvaluationInput, EvaluationResult, IncomeProfile } from '../types/worthit'
import { BENCHMARK } from '../data/benchmark'
import { PRESET } from '../data/preset'
import { biayaBulanan, layanan, skenarioPakai } from '../data/sumber'
import { angka, rupiah, rupiahMuat } from './format'
import { GrafikImpas, type Garis } from './GrafikHasil'
import { gambarUntuk } from './gambar'
import { Lencana } from './Lencana'
import { Piksel, Struki } from './Piksel'

const garis = (nama: string, { metrics: m }: EvaluationResult): Garis => m.kind === 'one_time'
  ? { nama, awal: m.netTotalCost, perBulan: 0 } : { nama, awal: 0, perBulan: m.monthlyEquivalent }
const HARI = 31
const pakaiSebulan = (d: EvaluationInput, { metrics: m }: EvaluationResult) => m.kind === 'one_time' ? m.totalUses / (d.type === 'one_time' ? Math.max(1, d.lifespanMonths) : 1) : d.type === 'subscription' ? d.monthlyUsageSessions ?? 0 : 0

/** Dua bukit memakai skala yang sama, jadi yang lebih tinggi memang lebih mahal tiap pakainya. */
function BukitKecil({ data, hasil, skala, menang, nama }: { data: EvaluationInput; hasil: EvaluationResult; skala: number; menang: boolean; nama: string }) {
  const bulanan = biayaBulanan(hasil), kali = pakaiSebulan(data, hasil), { goodCostPerUseMax: bagus, fairCostPerUseMax: wajar } = BENCHMARK[data.category]
  const posisi = Math.max(1, Math.min(HARI, Math.round(kali)))
  const tinggi = (v: number) => `${Math.max(5, Math.round((Math.min(v, skala) / skala) * 50) * 2)}%`
  const kini = hasil.headlineCost ?? bulanan
  return (
    <div className="adu-bukit" data-menang={menang}>
      <div className="adu-nama"><Piksel nama={gambarUntuk(data)} ukuran={44} /><p><span>{nama}</span><b>{hasil.headlineCost === null ? 'Belum kepakai' : rupiahMuat(hasil.headlineCost)}</b><small>tiap pakai, {angka(kali)} kali sebulan</small></p></div>
      <div className="bukit" role="img" aria-label={`Bukit ${nama}. ${hasil.headlineCost === null ? 'Belum kepakai.' : `Biaya tiap pakai ${rupiah(hasil.headlineCost)}.`}`}>
        {Array.from({ length: HARI }, (_, i) => { const v = i + 1 === posisi ? kini : bulanan / (i + 1); return <span key={i} data-harga={v <= bagus ? 'bagus' : v <= wajar ? 'wajar' : 'mahal'} data-kini={i + 1 === posisi} style={{ height: tinggi(v), '--ke': i } as CSSProperties} /> })}
        <div className="struki" style={{ left: `${((posisi - 0.5) / HARI) * 100}%`, bottom: tinggi(kini) }}><div key={data.id}><Struki verdict={menang ? 'worth_it' : 'rethink'} /></div></div>
      </div>
    </div>
  )
}

export function Adu({ aktif, items, profil }: { aktif: EvaluationInput; items: EvaluationInput[]; profil: IncomeProfile | null }) {
  const [pilih, setPilih] = useState(['aktif', PRESET.find((p) => p.id !== aktif.id.split('--')[0] && p.type !== aktif.type)!.id])
  const cari = (id: string) => id === 'aktif' ? aktif : [...items, ...PRESET].find((x) => x.id === id) ?? aktif
  const sisi = pilih.map((id) => { const data = cari(id); return { data, hasil: layanan.evaluasi(data, profil), males: skenarioPakai(data, profil)[2] } })
  const banding = layanan.bandingkan(sisi[0].data, sisi[1].data, profil)
  const sama = sisi[0].data.id === sisi[1].data.id
  const menang = sama || banding.winnerItemId === null ? -1 : banding.winnerItemId === sisi[0].data.id ? 0 : 1
  const nama = (i: number) => sisi[i].data.name.trim() || 'Barangku'
  const skala = Math.max(...sisi.map((s) => (s.hasil.headlineCost ?? biayaBulanan(s.hasil)) * 1.25), 1)
  const impas = sama ? null : banding.breakEvenMonths
  const beli = sisi.findIndex((s) => s.data.type === 'one_time')
  const barang = beli >= 0 ? sisi[beli].data : null, awet = barang?.type === 'one_time' ? barang.lifespanMonths : 0
  const baris: { label: string; nilai: (number | null)[]; format: (n: number) => string; unggul: string; besarMenang?: boolean }[] = [
    { label: 'Biaya per bulan', nilai: sisi.map((s) => biayaBulanan(s.hasil)), format: rupiahMuat, unggul: 'lebih murah' },
    { label: 'Skor', nilai: sisi.map((s) => s.hasil.score), format: (n) => String(Math.round(n)), unggul: 'lebih tinggi', besarMenang: true },
    { label: 'Tiap pakai kalau cuma kepakai setengahnya', nilai: sisi.map((s) => s.males), format: rupiahMuat, unggul: 'lebih murah' },
    { label: 'Jam kerja per bulan', nilai: sisi.map((s) => s.data.type === 'subscription' ? s.hasil.effectiveWorkTime.hours : null), format: (n) => `${angka(n)} jam`, unggul: 'lebih ringan' },
  ]
  return (
    <div className="layar-adu">
      <section className="pemandangan arena" aria-label="Adu dua opsi">
        <div className="arena-teks" aria-live="polite">
          <h1>{sama ? 'Pilih dua hal yang beda' : menang < 0 ? 'Seri, biayanya sama' : `${nama(menang)} lebih hemat`}</h1>
          {!sama && menang >= 0 && <p>Selisihnya {rupiahMuat(banding.monthlyCostDelta)} sebulan.</p>}
        </div>
        <div className="arena-bukit">{sisi.map((s, i) => <BukitKecil key={i} data={s.data} hasil={s.hasil} skala={skala} menang={menang === i} nama={nama(i)} />)}</div>
        <div className="keterangan" aria-hidden="true"><span>Bukit lebih tinggi = lebih mahal tiap pakai</span></div>
      </section>
      <div className="tanah"><div className="papan adu">
        <div className="adu-grid">
          {sisi.map((s, i) => (
            <div key={i} className="adu-kepala">
              <label htmlFor={`adu${i}`}>{i === 0 ? 'Opsi pertama' : 'Opsi kedua'}</label>
              <select id={`adu${i}`} value={pilih[i]} onChange={(e) => setPilih(pilih.map((p, j) => (j === i ? e.target.value : p)))}>
                <option value="aktif">{aktif.name.trim() || 'Barangku'} (lagi dihitung)</option>
                {items.length > 0 && <optgroup label="Dari rak">{items.map((x) => <option key={x.id} value={x.id}>{x.name || 'Tanpa nama'}</option>)}</optgroup>}
                <optgroup label="Contoh">{PRESET.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>
              </select>
              <Lencana verdict={s.hasil.verdict} />
            </div>
          ))}
          {baris.filter((x) => x.nilai.some((n) => n !== null)).map((x) => {
            const [p, q] = x.nilai
            const unggul = p === null || q === null || Math.round(p) === Math.round(q) ? -1 : (p < q) !== Boolean(x.besarMenang) ? 0 : 1
            return (
              <div className="adu-baris" key={x.label} role="group" aria-label={x.label}>
                <p>{x.label}</p>
                {x.nilai.map((n, i) => <span key={i} data-unggul={unggul === i}>{n === null ? <em>Tidak ada</em> : x.format(n)}{unggul === i && <small>{x.unggul}</small>}</span>)}
              </div>
            )
          })}
        </div>
        {!sama && (
          <div className="slot grafik-slot">
            {impas !== null && beli >= 0 && <p className="impas-kata">{impas <= awet ? `Kalau dipakai lebih dari ${impas} bulan, ${nama(beli)} jadi lebih murah daripada ${nama(1 - beli)}.` : `${nama(beli)} baru balik modal di bulan ke-${impas}, padahal kira-kira cuma awet ${awet} bulan.`}</p>}
            <GrafikImpas a={garis(nama(0), sisi[0].hasil)} b={garis(nama(1), sisi[1].hasil)} bulanImpas={impas} />
          </div>
        )}
      </div></div>
    </div>
  )
}
