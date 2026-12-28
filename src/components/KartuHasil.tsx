import type { EvaluationInput, EvaluationResult, IncomeProfile, ReasonTone } from '../types/worthit'
import { KOMENTAR, LABEL_VERDICT } from '../data/komentar'
import { PAKAI_DUMMY } from '../data/sumber'
import { AngkaPutar } from './AngkaPutar'
import { BarJam } from './BarJam'
import { angka, persen, rupiah, tanggal } from './format'
import { saatTampak } from './gerak'
import { GrafikProyeksi } from './GrafikHasil'
import { GrafikPakai } from './GrafikPakai'
import { Ikon } from './Ikon'
import { PanelCeklis } from './PanelCeklis'

const NADA: Record<ReasonTone, 'cek' | 'minus' | 'awas'> = { positive: 'cek', neutral: 'minus', warning: 'awas' }
const IKON = { worth_it: 'cek', consider: 'minus', rethink: 'jam', skip: 'silang' } as const
const ZONA = ['skip', 'rethink', 'consider', 'worth_it'] as const

function ringkasan({ metrics: m, upfrontWorkTime, effectiveWorkTime }: EvaluationResult): [string, string][] {
  const beli = m.kind === 'one_time'
  const waktu = beli ? upfrontWorkTime : effectiveWorkTime
  const persenGaji = effectiveWorkTime.percentOfMonthlyIncome
  const adaProfil = waktu.hours !== null && persenGaji !== null
  return beli ? [
    ['Per bulan', rupiah(m.costPerMonth)],
    ['Biaya bersih', rupiah(m.netTotalCost)],
    adaProfil ? ['Setara kerja', `${angka(waktu.hours!)} jam`] : ['Per hari', rupiah(m.costPerDay)],
    adaProfil ? ['Dari pemasukan', `${angka(persenGaji)}%`] : ['Total pemakaian', `${angka(m.totalUses)} kali`],
  ] : [
    ['Per bulan', rupiah(m.monthlyEquivalent)],
    ['Setahun', rupiah(m.annualCost)],
    adaProfil ? ['Kerja tiap bulan', `${angka(waktu.hours!)} jam`] : ['Bagianmu tiap bayar', rupiah(m.effectivePricePerCycle)],
    adaProfil ? ['Dari pemasukan', `${angka(persenGaji)}%`] : ['Tiga tahun', rupiah(m.threeYearCost)],
  ]
}

interface Props {
  data: EvaluationInput; hasil: EvaluationResult; profil: IncomeProfile | null; ubah: (d: EvaluationInput) => void
  simpan: () => void; /** Ada kalau barangnya sudah di rak. */ perbarui?: () => void; bagikan: () => void; isiProfil: () => void
}
export function KartuHasil({ data, hasil, profil, ubah, simpan, perbarui, bagikan, isiProfil }: Props) {
  const langganan = data.type === 'subscription'
  const hari = hasil.recommendedCoolingOffDays
  const skor = Math.max(0, Math.min(100, hasil.score))
  return (
    <section className="hasil" aria-label="Hasil">
      <div className="hasil-atas">
        <h2>{data.name.trim() || 'Tanpa nama'}</h2>
        <div className="aksi">
          <button type="button" className="tombol" onClick={bagikan}><Ikon nama="bagikan" ukuran={18} />Buat struk</button>
          {perbarui ? (
            <>
              <button type="button" className="tombol" onClick={simpan}>Simpan jadi baru</button>
              <button type="button" className="tombol utama" onClick={perbarui}>Perbarui di rak</button>
            </>
          ) : <button type="button" className="tombol utama" onClick={simpan}>{hari > 0 ? 'Simpan dan tunggu' : 'Simpan ke rak'}</button>}
        </div>
      </div>
      {PAKAI_DUMMY && <p className="tanda-contoh">Angka hasil masih contoh, belum mengikuti isianmu.</p>}

      <div className="hasil-utama">
        <div>
          <p className="hasil-label">Biaya tiap kali pakai</p>
          <p className="hasil-angka">{hasil.headlineCost === null ? 'Belum kepakai' : <AngkaPutar teks={rupiah(hasil.headlineCost)} />}</p>
        </div>
        <div className="vonis-blok" aria-live="polite">
          <div className="vonis-baris">
            <strong key={hasil.verdict} className={`vonis ${hasil.verdict}`}><Ikon nama={IKON[hasil.verdict]} ukuran={26} />{LABEL_VERDICT[hasil.verdict]}</strong>
            <span className="skor">Skor <b><AngkaPutar teks={String(Math.round(hasil.score))} /></b> dari 100</span>
          </div>
          <div className="meter" aria-hidden="true">
            {ZONA.map((z) => <i key={z} className={z === hasil.verdict ? z : ''} />)}
            <b style={{ left: `${skor}%` }} />
          </div>
          <p>{hari > 0 ? <><strong>Tunggu {hari} hari dulu.</strong>{hasil.recommendedReviewDate && ` Cek lagi ${tanggal(hasil.recommendedReviewDate)}.`}</> : <strong>Nggak perlu masa tunggu.</strong>}</p>
          <p className="bantuan">{KOMENTAR[hasil.verdict]}</p>
          {hasil.metrics.kind === 'one_time' && hasil.metrics.isResaleProfit && <p className="bantuan">Harga jualnya lebih tinggi dari total biayanya.</p>}
        </div>
      </div>

      <dl className="ringkasan">{ringkasan(hasil).map(([l, n]) => <div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}</dl>
      <BarJam waktu={langganan ? hasil.effectiveWorkTime : hasil.upfrontWorkTime} perBulan={langganan} isiProfil={isiProfil} />

      <div className="dua-kolom">
        <GrafikPakai data={data} profil={profil} />
        <section className="blok" aria-label="Yang memengaruhi skor">
          <h3>Yang memengaruhi skor</h3>
          <div ref={saatTampak} className="faktor-bungkus">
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
      </div>

      <PanelCeklis key={data.id} awal={data.impulseCheck} ubah={(impulseCheck) => ubah({ ...data, impulseCheck })} />
      {hasil.metrics.kind === 'subscription' && <GrafikProyeksi metrik={hasil.metrics} />}
      <details className="lipat">
        <summary>Kenapa skornya segitu<Ikon nama="bawah" /></summary>
        <div className="lipat-isi">
          <ul className="alasan">{hasil.reasons.map((r) => <li key={r.code} className={r.tone}><Ikon nama={NADA[r.tone]} ukuran={18} />{r.message}</li>)}</ul>
          <ul className="bobot">{hasil.scoreBreakdown.map((f) => <li key={f.key}><strong>{f.label}</strong> {f.detail}. Bobotnya {persen(f.weight * 100)}.</li>)}</ul>
        </div>
      </details>
    </section>
  )
}
