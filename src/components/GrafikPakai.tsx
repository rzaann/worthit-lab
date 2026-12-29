import { useEffect, useRef, useState } from 'react'
import type { EvaluationInput, IncomeProfile, UsagePeriod } from '../types/worthit'
import { BENCHMARK } from '../data/benchmark'
import { layanan } from '../data/sumber'
import { rupiah, rupiahPendek } from './format'
import { saatTampak } from './gerak'

const PERIODE: Record<UsagePeriod, [string, number]> = { day: ['sehari', 5], week: ['seminggu', 14], month: ['sebulan', 31], year: ['setahun', 31], total: ['total', 100] }
const TINGGI = 240, ATAS = 14, BAWAH = 212, KIRI = 54

/** Bilangan bulat 1, 2, 5, 10, 20, ... terkecil yang membagi rentang jadi paling banyak `n` langkah. */
function langkahRapi(maks: number, n: number) {
  const p = Math.pow(10, Math.floor(Math.log10(maks / n)))
  return [1, 2, 5, 10].map((k) => k * p).find((k) => maks / k <= n) ?? p * 10
}

/** Biaya tiap pakai kalau lebih sering atau lebih jarang dipakai. Semua titiknya dari `evaluasi`. */
export function GrafikPakai({ data, profil }: { data: EvaluationInput; profil: IncomeProfile | null }) {
  const bingkai = useRef<HTMLDivElement>(null)
  const [lebar, setLebar] = useState(520)
  const [tunjuk, setTunjuk] = useState<number | null>(null)
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setLebar(Math.max(240, e.contentRect.width)))
    o.observe(bingkai.current!)
    return () => o.disconnect()
  }, [])

  const kali = data.type === 'one_time' ? data.usageCount : data.monthlyUsageSessions ?? 0
  const [periode, batas] = data.type === 'one_time' ? PERIODE[data.usagePeriod] : PERIODE.month
  const maks = Math.max(batas, Math.ceil(kali * 1.25))
  const biaya = (n: number) => layanan.evaluasi(data.type === 'one_time' ? { ...data, usageCount: n } : { ...data, monthlyUsageSessions: n }, profil).headlineCost ?? 0
  const { goodCostPerUseMax: bagus, fairCostPerUseMax: wajar } = BENCHMARK[data.category]

  const kini = kali > 0 ? biaya(kali) : null
  const satu = biaya(1)
  const maksY = Math.max(wajar * 1.6, (kini ?? 0) * 1.25)
  const X = (n: number) => KIRI + ((n - 1) / (maks - 1)) * (lebar - KIRI - 14)
  const Y = (v: number) => BAWAH - (Math.min(v, maksY) / maksY) * (BAWAH - ATAS)
  // Biaya berbanding terbalik dengan jumlah pakai, jadi satu titik cukup untuk menggambar lengkungnya.
  const mulai = Math.max(1, satu / maksY)
  const garis = mulai >= maks ? '' : Array.from({ length: 61 }, (_, i) => mulai * Math.pow(maks / mulai, i / 60)).map((n, i) => `${i ? 'L' : 'M'}${X(n).toFixed(1)} ${Y(satu / n).toFixed(1)}`).join('')
  const cukup = satu === 0 ? 1 : Math.ceil(satu / bagus - 1e-9)

  const judul = satu === 0 ? 'Berapa kali pun dipakai, biayanya nol'
    : kini !== null && kini <= bagus ? 'Pemakaianmu sudah masuk patokan bagus'
      : cukup > maks ? 'Harganya masih jauh dari patokan bagus'
        : `Baru sepadan kalau dipakai ${cukup} kali ${periode}`
  const ly = langkahRapi(maksY, 4), lx = Math.max(1, langkahRapi(maks, 4))
  const sumbuX = [1, ...Array.from({ length: Math.floor(maks / lx) }, (_, i) => (i + 1) * lx).filter((n) => n > 1 && maks - n > lx * 0.4), maks]
  const lihat = tunjuk ?? kali

  return (
    <section className="blok" aria-label="Pengaruh pemakaian">
      <h3>{judul}</h3>
      <p className="bantuan">{kini !== null && satu > 0 ? `Kalau cuma kepakai setengahnya, tiap pakai jadi ${rupiah(kini * 2)}.` : `Biaya tiap pakai menurut jumlah pakai ${periode}.`}</p>
      <div className="kurva" ref={bingkai} onPointerLeave={() => setTunjuk(null)}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setTunjuk(Math.max(1, Math.min(maks, Math.round(1 + ((e.clientX - r.left - KIRI) / (lebar - KIRI - 14)) * (maks - 1))))) }}>
        <div ref={saatTampak}>
          <svg width={lebar} height={TINGGI} role="img" aria-label={judul}>
            <rect className="kurva-bagus" x={KIRI} y={Y(bagus)} width={lebar - KIRI - 14} height={BAWAH - Y(bagus)} />
            {Array.from({ length: Math.floor(maksY / ly) + 1 }, (_, i) => i * ly).map((v) => (
              <g key={v}><line className="kurva-kisi" x1={KIRI} x2={lebar - 14} y1={Y(v)} y2={Y(v)} /><text x={KIRI - 8} y={Y(v) + 4} textAnchor="end">{v === 0 ? '0' : rupiahPendek(v)}</text></g>
            ))}
            {sumbuX.map((n) => <text key={n} x={X(n)} y={TINGGI - 8} textAnchor="middle">{n}</text>)}
            <text className="kurva-label" x={lebar - 20} y={Y(bagus) - 7} textAnchor="end">Patokan bagus</text>
            <path className="kurva-garis" d={garis} pathLength={1} />
            {kini !== null && kini <= maksY && (
              <>
                <line className="kurva-turun" x1={0} x2={0} y1={0} y2={BAWAH - Y(kini)} style={{ transform: `translate(${X(kali)}px, ${Y(kini)}px)` }} />
                <circle className="kurva-titik" r={7} style={{ transform: `translate(${X(kali)}px, ${Y(kini)}px)` }} />
              </>
            )}
            {tunjuk !== null && satu / tunjuk <= maksY && <circle className="kurva-tunjuk" cx={X(tunjuk)} cy={Y(satu / tunjuk)} r={5} />}
          </svg>
        </div>
        {tunjuk !== null && <div className="tip kurva-tip" style={{ left: Math.max(70, Math.min(lebar - 80, X(tunjuk))), top: Math.max(0, Y(satu / tunjuk) - 74) }}><p>{lihat} kali {periode}</p><strong>{rupiah(satu / tunjuk)}</strong></div>}
      </div>
    </section>
  )
}
