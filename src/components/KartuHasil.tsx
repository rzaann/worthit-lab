import type { EvaluationInput, EvaluationResult, ReasonTone } from '../types/worthit'
import { KOMENTAR } from '../data/komentar'
import { PAKAI_DUMMY } from '../data/sumber'
import { AngkaPutar } from './AngkaPutar'
import { BarJam } from './BarJam'
import { angka, persen, rupiah, rupiahMuat, tanggal } from './format'
import { saatTampak } from './gerak'
import { GrafikProyeksi } from './GrafikHasil'
import { Ikon } from './Ikon'
import { PanelCeklis } from './PanelCeklis'
import { gambarUntuk } from './gambar'
import { Piksel } from './Piksel'
import { Setara } from './Setara'

const NADA: Record<ReasonTone, 'cek' | 'minus' | 'awas'> = { positive: 'cek', neutral: 'minus', warning: 'awas' }

function ringkasan({ metrics: m, upfrontWorkTime, effectiveWorkTime }: EvaluationResult): [string, string][] {
  const beli = m.kind === 'one_time'
  const waktu = beli ? upfrontWorkTime : effectiveWorkTime
  const persenGaji = effectiveWorkTime.percentOfMonthlyIncome
  const adaProfil = waktu.hours !== null && persenGaji !== null
  return beli ? [
    ['Per bulan', rupiahMuat(m.costPerMonth)],
    ['Biaya bersih', rupiahMuat(m.netTotalCost)],
    adaProfil ? ['Setara kerja', `${angka(waktu.hours!)} jam`] : ['Per hari', rupiahMuat(m.costPerDay)],
    adaProfil ? ['Dari pemasukan', `${angka(persenGaji)}%`] : ['Total pemakaian', `${angka(m.totalUses)} kali`],
  ] : [
    ['Per bulan', rupiahMuat(m.monthlyEquivalent)],
    ['Setahun', rupiahMuat(m.annualCost)],
    adaProfil ? ['Kerja tiap bulan', `${angka(waktu.hours!)} jam`] : ['Bagianmu tiap bayar', rupiahMuat(m.effectivePricePerCycle)],
    adaProfil ? ['Dari pemasukan', `${angka(persenGaji)}%`] : ['Tiga tahun', rupiahMuat(m.threeYearCost)],
  ]
}

/** Biaya dibagi jumlah pakai, ditulis apa adanya supaya hasilnya gampang dicek. */
export function Hitungan({ data, hasil: { metrics: m, headlineCost } }: { data: EvaluationInput; hasil: EvaluationResult }) {
  const beli = m.kind === 'one_time'
  const pakai = beli ? m.totalUses : data.type === 'subscription' ? data.monthlyUsageSessions ?? 0 : 0
  return (
    <section className="hitungan" aria-label="Hitungannya">
      <div className="slot">
        <span key={data.id} className="jatuh"><Piksel nama={gambarUntuk(data)} ukuran={68} /></span>
        <p><small>{beli ? 'Biaya bersih' : 'Biaya sebulan'}</small><b>{rupiahMuat(beli ? m.netTotalCost : m.monthlyEquivalent)}</b></p>
      </div>
      <svg className="bagi" width="36" height="36" viewBox="0 0 9 9" shapeRendering="crispEdges" role="img" aria-label="dibagi"><path d="M3 0h3v3H3zM0 4h9v1H0zM3 6h3v3H3z" fill="currentColor" /></svg>
      <div className="slot"><p><small>{beli ? 'Total dipakai' : 'Dipakai sebulan'}</small><b>{angka(pakai)} kali</b></p></div>
      <svg className="jadi" width="56" height="48" viewBox="0 0 14 12" shapeRendering="crispEdges" role="img" aria-label="jadi"><path d="M0 4h7V0h2v2h2v2h2v4h-2v2H9v2H7V8H0z" fill="currentColor" /></svg>
      <div className="slot tua"><p><small>Jadinya tiap pakai</small><b className="hasil-angka">{headlineCost === null ? 'Belum kepakai' : <AngkaPutar teks={rupiahMuat(headlineCost)} />}</b></p></div>
    </section>
  )
}

interface Props {
  data: EvaluationInput; hasil: EvaluationResult; ubah: (d: EvaluationInput) => void
  simpan: () => void; /** Ada kalau barangnya sudah di rak. */ perbarui?: () => void; bagikan: () => void; tautkan: () => void; isiProfil: () => void
}
export function KartuHasil({ data, hasil, ubah, simpan, perbarui, bagikan, tautkan, isiProfil }: Props) {
  const langganan = data.type === 'subscription'
  const hari = hasil.recommendedCoolingOffDays
  return (
    <section className="hasil" aria-label="Hasil">
      {PAKAI_DUMMY && <p className="tanda-contoh">Angka hasil masih contoh, belum mengikuti isianmu.</p>}
      <div className="slot saran">
        <h3>{hari > 0 ? hasil.recommendedReviewDate ? `Simpan dulu, cek lagi ${tanggal(hasil.recommendedReviewDate)}` : `Tunggu ${hari} hari dulu` : 'Nggak perlu masa tunggu'}</h3>
        <p>{KOMENTAR[hasil.verdict]}</p>
        {hasil.headlineCost !== null && hasil.headlineCost > 0 && <p>Kalau cuma kepakai setengahnya, tiap pakai jadi {rupiah(hasil.headlineCost * 2)}.</p>}
        {hasil.metrics.kind === 'one_time' && hasil.metrics.isResaleProfit && <p>Harga jualnya lebih tinggi dari total biayanya.</p>}
      </div>
      <dl className="ringkasan">{ringkasan(hasil).map(([l, n]) => <div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}</dl>
      <Setara nominal={hasil.metrics.kind === 'one_time' ? hasil.metrics.grossTotalCost : hasil.metrics.monthlyEquivalent} perBulan={langganan} />
      <BarJam waktu={langganan ? hasil.effectiveWorkTime : hasil.upfrontWorkTime} perBulan={langganan} isiProfil={isiProfil} />
      <div className="aksi">
        {perbarui ? (
          <>
            <button type="button" className="tombol rumput" data-suara="simpan" onClick={perbarui}>Perbarui di rak</button>
            <button type="button" className="tombol" onClick={simpan}>Simpan jadi baru</button>
          </>
        ) : <button type="button" className="tombol rumput" data-suara="simpan" onClick={simpan}>{hari > 0 ? 'Simpan dan tunggu' : 'Simpan ke rak'}</button>}
        <button type="button" className="tombol" onClick={bagikan}>Buat struk</button>
        <button type="button" className="tombol" onClick={tautkan}><Ikon nama="tautan" />Bagikan link</button>
      </div>
      <PanelCeklis key={data.id} awal={data.impulseCheck} ubah={(impulseCheck) => ubah({ ...data, impulseCheck })} />
    </section>
  )
}

/** Bagian buat yang mau tahu lebih jauh. */
export function Rincian({ hasil }: { hasil: EvaluationResult }) {
  const langganan = hasil.metrics.kind === 'subscription' ? hasil.metrics : null
  const alasan = <ul className="alasan">{hasil.reasons.map((r) => <li key={r.code} className={r.tone}><Ikon nama={NADA[r.tone]} />{r.message}</li>)}</ul>
  return (
    <section className="papan rincian" aria-label="Rincian">
      <div className="dua-kolom">
        <section aria-label="Yang memengaruhi skor">
          <h3>Yang memengaruhi skor</h3>
          <div ref={saatTampak}>
            <ul className="faktor">
              {hasil.scoreBreakdown.map((f, i) => (
                <li key={f.key} title={f.detail}>
                  <p><span>{f.label}</span><b>{Math.round(f.score)}</b></p>
                  <div aria-hidden="true"><i data-rendah={f.score < 60} style={{ width: `${Math.max(0, Math.min(100, f.score))}%`, animationDelay: `${i * 70}ms` }} /></div>
                </li>
              ))}
            </ul>
          </div>
        </section>
        {langganan ? <div className="slot grafik-slot"><GrafikProyeksi metrik={langganan} /></div> : <section className="slot grafik-slot" aria-label="Alasannya"><h3>Alasannya</h3>{alasan}</section>}
      </div>
      <details className="lipat">
        <summary>Kenapa skornya segitu<Ikon nama="bawah" /></summary>
        <div className="lipat-isi">
          {langganan && alasan}
          <ul className="bobot">{hasil.scoreBreakdown.map((f) => <li key={f.key}><strong>{f.label}</strong> {f.detail}. Bobotnya {persen(f.weight * 100)}.</li>)}</ul>
        </div>
      </details>
    </section>
  )
}
