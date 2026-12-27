import type { EvaluationInput, EvaluationResult, ReasonTone } from '../types/worthit'
import { KOMENTAR } from '../data/komentar'
import { PAKAI_DUMMY } from '../data/sumber'
import { AngkaPutar } from './AngkaPutar'
import { BarJam } from './BarJam'
import { angka, persen, rupiah, tanggal } from './format'
import { Ikon } from './Ikon'
import { Lencana } from './Lencana'

const NADA: Record<ReasonTone, 'cek' | 'minus' | 'awas'> = { positive: 'cek', neutral: 'minus', warning: 'awas' }

function rincian({ metrics: m }: EvaluationResult): [string, string][] {
  return m.kind === 'one_time' ? [
    ['Biaya bersih selama dipakai', rupiah(m.netTotalCost)],
    ['Biaya per bulan', rupiah(m.costPerMonth)],
    ['Biaya per hari', rupiah(m.costPerDay)],
    ['Total pemakaian', `${angka(m.totalUses)} kali`],
  ] : [
    ['Bagianmu tiap bayar', rupiah(m.effectivePricePerCycle)],
    ['Biaya per bulan', rupiah(m.monthlyEquivalent)],
    ['Setahun', rupiah(m.annualCost)],
  ]
}

interface Props { data: EvaluationInput; hasil: EvaluationResult; simpan: () => void; /** Ada kalau barangnya sudah di rak. */ perbarui?: () => void; bagikan: () => void; isiProfil: () => void }
export function KartuHasil({ data, hasil, simpan, perbarui, bagikan, isiProfil }: Props) {
  const langganan = data.type === 'subscription'
  const hari = hasil.recommendedCoolingOffDays
  return (
    <section className="kaca hasil" aria-label="Hasil">
      <div className="hasil-atas"><h2>{data.name.trim() || 'Tanpa nama'}</h2><Lencana verdict={hasil.verdict} /></div>
      {PAKAI_DUMMY && <p className="tanda-contoh">Angka hasil masih contoh, belum mengikuti isianmu.</p>}
      <div className="utama-baris">
        <div>
          <p className="hasil-label">Biaya tiap kali pakai</p>
          <p className="hasil-angka">{hasil.headlineCost === null ? 'Belum kepakai' : <AngkaPutar teks={rupiah(hasil.headlineCost)} />}</p>
        </div>
        <div className="skor"><p className="hasil-label">Skor</p><p className="skor-angka"><AngkaPutar teks={String(Math.round(hasil.score))} /><small>/100</small></p></div>
      </div>
      <div className="meter" aria-hidden="true"><div className="meter-jalur">
        <i className="skip" /><i className="rethink" /><i className="consider" /><i className="worth_it" />
        <b style={{ left: `${Math.max(0, Math.min(100, hasil.score))}%` }} />
      </div></div>
      <p className="komentar">{KOMENTAR[hasil.verdict]}</p>
      <p className="bantuan">{hasil.summary}</p>
      {data.type === 'one_time' && hasil.metrics.kind === 'one_time' && hasil.metrics.isResaleProfit && <p className="bantuan">Harga jualnya lebih tinggi dari total biayanya.</p>}

      <div className="tunggu"><Ikon nama="jam" /><p>{hari > 0
        ? <><strong>Tunggu {hari} hari dulu.</strong>{hasil.recommendedReviewDate && ` Cek lagi ${tanggal(hasil.recommendedReviewDate)}.`}</>
        : <strong>Nggak perlu masa tunggu.</strong>}</p></div>
      <div className="aksi">
        {perbarui ? (
          <>
            <button type="button" className="tombol utama" onClick={perbarui}><Ikon nama="cek" />Perbarui di rak</button>
            <button type="button" className="tombol" onClick={simpan}><Ikon nama="tambah" />Simpan jadi baru</button>
          </>
        ) : <button type="button" className="tombol utama" onClick={simpan}><Ikon nama="tambah" />{hari > 0 ? 'Simpan dan tunggu' : 'Simpan ke rak'}</button>}
        <button type="button" className="tombol" onClick={bagikan}><Ikon nama="bagikan" />Buat struk</button>
      </div>

      <BarJam waktu={langganan ? hasil.effectiveWorkTime : hasil.upfrontWorkTime} perBulan={langganan} isiProfil={isiProfil} />
      <dl className="rincian">{rincian(hasil).map(([l, n]) => <div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}</dl>

      <h3>Kenapa skornya segitu</h3>
      <ul className="alasan">{hasil.reasons.map((r) => <li key={r.code} className={r.tone}><Ikon nama={NADA[r.tone]} ukuran={18} />{r.message}</li>)}</ul>
      <details className="lipat kecil">
        <summary>Lihat rincian skor<Ikon nama="bawah" ukuran={18} /></summary>
        <ul className="faktor">
          {hasil.scoreBreakdown.map((f) => (
            <li key={f.key}>
              <p><strong>{f.label}</strong><span>{Math.round(f.score)}</span></p>
              <div className="faktor-bar" aria-hidden="true"><i style={{ width: `${Math.max(0, Math.min(100, f.score))}%` }} /></div>
              <p className="bantuan">{f.detail}. Bobotnya {persen(f.weight * 100)}.</p>
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}
