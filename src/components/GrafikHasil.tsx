import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { SubscriptionMetrics } from '../types/worthit'
import { rupiah, rupiahPendek } from './format'
import { saatTampak } from './gerak'

const sumbu = { stroke: 'var(--garis)', tick: { fill: 'var(--redup)', fontSize: 12 }, tickLine: false } as const

interface IsiTip { active?: boolean; label?: number | string; payload?: readonly { name?: unknown; value?: unknown; color?: string }[] }
const Tip = ({ active, payload, label }: IsiTip) => active && payload?.length ? (
  <div className="tip">
    <p>{typeof label === 'number' ? `Bulan ke-${label}` : label}</p>
    {payload.map((p) => <div key={String(p.name)}><i style={{ background: p.color }} />{String(p.name)}<b>{rupiah(Number(p.value))}</b></div>)}
  </div>
) : null

export interface Garis { nama: string; awal: number; perBulan: number }

/** Uang keluar dari waktu ke waktu. Titik impasnya dari `bandingkan`, bukan dihitung di sini. */
export function GrafikImpas({ a, b, bulanImpas }: { a: Garis; b: Garis; bulanImpas: number | null }) {
  const akhir = Math.min(60, Math.max(12, bulanImpas === null ? 12 : bulanImpas * 2))
  const titik = Array.from({ length: akhir + 1 }, (_, bulan) => ({ bulan, a: a.awal + a.perBulan * bulan, b: b.awal + b.perBulan * bulan }))
  return (
    <div className="impas">
      <h3>{bulanImpas === null ? 'Uang yang keluar tiap bulan' : `Impas di bulan ke-${bulanImpas}`}</h3>
      <p className="bantuan">Total uang yang sudah keluar sampai tiap bulan.</p>
      <div className="legenda"><span><i className="seri-a" />{a.nama}</span><span><i className="seri-b" />{b.nama}</span></div>
      <div className="grafik garis" ref={saatTampak}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={titik} margin={{ top: 26, right: 14, left: 0, bottom: 4 }}>
            <CartesianGrid stroke="var(--garis)" vertical={false} />
            <XAxis dataKey="bulan" type="number" domain={[0, akhir]} tickCount={7} allowDecimals={false} {...sumbu} />
            <YAxis tickFormatter={rupiahPendek} width={58} {...sumbu} axisLine={false} />
            <Tooltip content={<Tip />} cursor={{ stroke: 'var(--redup)' }} />
            {bulanImpas !== null && bulanImpas > 0 && bulanImpas <= akhir && <ReferenceLine x={bulanImpas} stroke="var(--teks)" strokeDasharray="3 4"
              label={{ value: 'Impas', position: 'top', fill: 'var(--teks)', fontSize: 12, fontWeight: 600 }} />}
            <Line dataKey="a" name={a.nama} stroke="var(--seri-a)" strokeWidth={2} dot={false} activeDot={{ r: 5 }} isAnimationActive={false} />
            <Line dataKey="b" name={b.nama} stroke="var(--seri-b)" strokeWidth={2} dot={false} activeDot={{ r: 5 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <details className="lipat kecil">
        <summary>Lihat angkanya</summary>
        <div className="tabel-gulir" tabIndex={0} role="region" aria-label="Tabel angka grafik"><table>
          <thead><tr><th>Bulan</th><th>{a.nama}</th><th>{b.nama}</th></tr></thead>
          <tbody>{titik.map((t) => <tr key={t.bulan}><td>{t.bulan}</td><td>{rupiah(t.a)}</td><td>{rupiah(t.b)}</td></tr>)}</tbody>
        </table></div>
      </details>
    </div>
  )
}

export function GrafikProyeksi({ metrik: m }: { metrik: SubscriptionMetrics }) {
  const o = m.opportunityCost
  const isi = [
    { nama: '1 tahun', keluar: m.annualCost, tabung: o.oneYear },
    { nama: '3 tahun', keluar: m.threeYearCost, tabung: o.threeYears },
    { nama: '5 tahun', keluar: m.fiveYearCost, tabung: o.fiveYears },
  ]
  const adaImbal = o.annualReturnRatePct > 0
  return (
    <section className="blok" aria-label="Grafik proyeksi langganan">
      <h3>Lima tahun langganan, keluar {rupiah(m.fiveYearCost)}</h3>
      <p className="bantuan">{adaImbal ? `Kalau ditabung dengan imbal ${String(o.annualReturnRatePct).replace('.', ',')}% setahun, perkiraannya jadi ${rupiah(o.fiveYears)}.` : 'Dengan harga dan pemakaian yang sama terus.'}</p>
      {adaImbal && <div className="legenda"><span><i className="seri-a" />Dipakai langganan</span><span><i className="seri-b" />Kalau ditabung</span></div>}
      <div className="grafik" ref={saatTampak}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={isi} margin={{ top: 24, right: 4, left: 4, bottom: 4 }} barGap={2}>
            <XAxis dataKey="nama" {...sumbu} />
            <YAxis hide domain={[0, 'dataMax']} />
            <Tooltip cursor={{ fill: 'var(--garis)' }} content={<Tip />} />
            <Bar dataKey="keluar" name="Dipakai langganan" fill="var(--seri-a)" radius={[4, 4, 0, 0]} maxBarSize={52} isAnimationActive={false}>
              <LabelList dataKey="keluar" position="top" formatter={(v: unknown) => rupiahPendek(Number(v))} fill="var(--teks)" fontSize={12} fontWeight={600} />
            </Bar>
            {adaImbal && <Bar dataKey="tabung" name="Kalau ditabung" fill="var(--seri-b)" radius={[4, 4, 0, 0]} maxBarSize={52} isAnimationActive={false}>
              <LabelList dataKey="tabung" position="top" formatter={(v: unknown) => rupiahPendek(Number(v))} fill="var(--teks)" fontSize={12} fontWeight={600} />
            </Bar>}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
