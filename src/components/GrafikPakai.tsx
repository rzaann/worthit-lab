import { useState, type CSSProperties } from 'react'
import type { EvaluationInput, EvaluationResult, IncomeProfile, UsagePeriod } from '../types/worthit'
import { BENCHMARK } from '../data/benchmark'
import { layanan } from '../data/sumber'
import { AngkaPutar } from './AngkaPutar'
import { rupiah } from './format'
import { Struki } from './Piksel'

const PERIODE: Record<UsagePeriod, [string, number]> = { day: ['sehari', 8], week: ['seminggu', 14], month: ['sebulan', 31], year: ['setahun', 31], total: ['total', 100] }
const MAKS_BALOK = 31

/** Satu kalimat yang bisa langsung diikuti. */
function kesimpulan({ verdict, recommendedCoolingOffDays: hari }: EvaluationResult) {
  if (verdict === 'skip') return 'Lewati saja'
  if (verdict === 'rethink') return hari > 0 ? `Tahan dulu ${hari} hari` : 'Tahan dulu'
  if (verdict === 'consider') return hari > 0 ? `Tunggu ${hari} hari dulu` : 'Boleh, asal kepakai'
  return hari > 0 ? `Layak beli, tunggu ${hari} hari` : 'Layak beli'
}

/** Biaya tiap pakai sebagai bukit balok: kiri jarang dipakai, kanan sering dipakai. Semua angkanya dari `evaluasi`. */
export function GrafikPakai({ data, hasil, profil }: { data: EvaluationInput; hasil: EvaluationResult; profil: IncomeProfile | null }) {
  const [tunjuk, setTunjuk] = useState<number | null>(null)
  const kali = data.type === 'one_time' ? data.usageCount : data.monthlyUsageSessions ?? 0
  const [periode, batas] = data.type === 'one_time' ? PERIODE[data.usagePeriod] : PERIODE.month
  const maks = Math.max(batas, Math.ceil(kali * 1.25))
  // Biaya berbanding terbalik dengan jumlah pakai, jadi cukup satu titik untuk seluruh bukit.
  const satu = layanan.evaluasi(data.type === 'one_time' ? { ...data, usageCount: 1 } : { ...data, monthlyUsageSessions: 1 }, profil).headlineCost ?? 0
  const { goodCostPerUseMax: bagus, fairCostPerUseMax: wajar } = BENCHMARK[data.category]
  const kini = kali > 0 ? satu / kali : null

  const jumlah = Math.min(maks, MAKS_BALOK)
  const nilai = Array.from({ length: jumlah }, (_, i) => Math.round(1 + (i * (maks - 1)) / (jumlah - 1)))
  const posisi = kali > 0 ? nilai.reduce((t, n, i) => (Math.abs(n - kali) < Math.abs(nilai[t] - kali) ? i : t), 0) : 0
  const skala = Math.max(wajar * 1.5, (kini ?? 0) * 1.15, (satu / maks) * 2.6)
  // Dibulatkan ke 2% supaya puncaknya naik turun per undakan.
  const tinggi = (v: number) => `${Math.max(6, Math.round((Math.min(v, skala) / skala) * 50) * 2)}%`
  const tinggiKini = kini === null ? tinggi(satu) : tinggi(kini)

  const cukup = satu === 0 ? 1 : Math.ceil(satu / bagus - 1e-9)
  const lanjut = kali === 0 ? 'Belum pernah dipakai, jadi belum ketahuan sepadan atau nggak.'
    : satu === 0 ? 'Berapa kali pun dipakai, biayanya nol.'
      : kini! <= bagus ? (hasil.verdict === 'worth_it' || hasil.verdict === 'consider' ? `Dipakai ${kali} kali ${periode} sudah sepadan.` : 'Pemakaiannya sudah oke, yang berat harganya.')
        : cukup > maks ? 'Sesering apa pun dipakai, biaya tiap pakainya masih kemahalan.'
          : `${hasil.verdict === 'worth_it' ? 'Lebih mantap' : 'Baru sepadan'} kalau dipakai ${cukup} kali ${periode}.`
  const ringkas = `Bukit biaya tiap pakai. Dipakai 1 kali ${periode} biayanya ${rupiah(satu)}, dipakai ${maks} kali jadi ${rupiah(satu / maks)}. Batas sepadan ${rupiah(bagus)}.`

  return (
    <section className="pemandangan" aria-label="Kesimpulan">
      <i className="matahari" aria-hidden="true" />
      <svg className="awan" width="720" height="90" viewBox="0 0 720 90" shapeRendering="crispEdges" aria-hidden="true"><path d="M120 56h32V40h96v16h48v24H120zM560 24h24V8h72v16h40v20H560z" /></svg>
      <div className="langit-teks" aria-live="polite">
        <p className="langit-nama">{data.name.trim() || 'Barangku'}</p>
        <h2 key={hasil.verdict}>{kesimpulan(hasil)}</h2>
        <p>{lanjut}</p>
        <div className="skor">
          <span>Skor <b><AngkaPutar teks={String(Math.round(hasil.score))} /></b> dari 100</span>
          <div className="skor-balok" aria-hidden="true">{Array.from({ length: 20 }, (_, i) => <i key={i} data-isi={hasil.score >= (i + 1) * 5 - 2} style={{ transitionDelay: `${i * 12}ms` }} />)}</div>
        </div>
      </div>
      <div className="bukit" role="img" aria-label={ringkas} onPointerLeave={() => setTunjuk(null)}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setTunjuk(Math.max(0, Math.min(jumlah - 1, Math.floor(((e.clientX - r.left) / r.width) * jumlah)))) }}>
        {nilai.map((n, i) => {
          const v = i === posisi && kini !== null ? kini : satu / n
          return <span key={i} data-harga={v <= bagus ? 'bagus' : v <= wajar ? 'wajar' : 'mahal'} data-kini={i === posisi && kini !== null} data-tunjuk={i === tunjuk} style={{ height: tinggi(v), '--ke': i } as CSSProperties} />
        })}
        <div className="batas" style={{ bottom: tinggi(bagus) }}><span>Batas sepadan {rupiah(bagus)}</span></div>
        <div className="struki" style={{ left: `${((posisi + 0.5) / jumlah) * 100}%`, bottom: tinggiKini }}><div key={`${data.id}${kali}`}><Struki verdict={hasil.verdict} /></div></div>
        {tunjuk !== null && <div className="tip bukit-tip" style={{ left: `clamp(84px, ${((tunjuk + 0.5) / jumlah) * 100}%, 100% - 84px)`, bottom: `min(${tinggi(satu / nilai[tunjuk])} + 10px, 100% - 40px)` }}><p>{nilai[tunjuk]} kali {periode}</p><strong>{rupiah(satu / nilai[tunjuk])}</strong></div>}
      </div>
      <div className="keterangan" aria-hidden="true">
        <span>1 kali: {rupiah(satu)}</span>
        <span className="keterangan-tengah">makin sering dipakai, makin murah <svg width="28" height="20" viewBox="0 0 14 10" shapeRendering="crispEdges"><path d="M0 4h8V1h2v1h2v1h2v4h-2v1h-2v1H8V6H0z" fill="currentColor" /></svg></span>
        <span>{maks} kali: {rupiah(satu / maks)}</span>
      </div>
    </section>
  )
}
