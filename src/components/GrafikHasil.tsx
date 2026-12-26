import { Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Grafik, Skenario } from '../data/tipe'
import { angka, rupiah, rupiahPendek } from './format'

const sumbu = { stroke: 'var(--garis)', tick: { fill: 'var(--redup)', fontSize: 12 }, tickLine: false } as const
const NAMA = { rajin: 'Lebih rajin', normal: 'Sesuai rencana', males: 'Turun setengah' }

interface IsiTip { active?: boolean; label?: number | string; payload?: readonly { name?: unknown; value?: unknown; color?: string }[] }
const Tip = ({ active, payload, label }: IsiTip) => active && payload?.length ? (
  <div className="tip">
    <p>Bulan ke-{label}</p>
    {payload.map((p) => <div key={String(p.name)}><i style={{ background: p.color }} />{String(p.name)}<b>{rupiah(Number(p.value))}</b></div>)}
  </div>
) : null

export function GrafikImpas({ grafik }: { grafik: Grafik }) {
  const { labelA, labelB, titik, bulanImpas } = grafik
  const akhir = titik[titik.length - 1].bulan
  return (
    <section className="kaca" aria-label="Grafik titik impas">
      <h2>{bulanImpas === null ? `Sampai bulan ke-${akhir}, ${labelB.toLowerCase()} belum balik modal`
        : bulanImpas === 0 ? `${labelB} langsung lebih hemat` : `${labelB} balik modal di bulan ke-${bulanImpas}`}</h2>
      <p className="bantuan">Total uang yang sudah keluar sampai tiap bulan.</p>
      <div className="legenda"><span><i className="seri-a" />{labelA}</span><span><i className="seri-b" />{labelB}</span></div>
      <div className="grafik">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={titik} margin={{ top: 26, right: 14, left: 0, bottom: 4 }}>
            <CartesianGrid stroke="var(--garis)" vertical={false} />
            <XAxis dataKey="bulan" type="number" domain={[0, akhir]} tickCount={7} allowDecimals={false} {...sumbu} />
            <YAxis tickFormatter={rupiahPendek} width={70} {...sumbu} axisLine={false} />
            <Tooltip content={<Tip />} cursor={{ stroke: 'var(--redup)' }} />
            {bulanImpas !== null && bulanImpas > 0 && <ReferenceLine x={bulanImpas} stroke="var(--teks)" strokeDasharray="3 4"
              label={{ value: 'Impas', position: 'top', fill: 'var(--teks)', fontSize: 12, fontWeight: 600 }} />}
            <Line dataKey="a" name={labelA} stroke="var(--seri-a)" strokeWidth={2} dot={false} activeDot={{ r: 5 }} isAnimationActive={false} />
            <Line dataKey="b" name={labelB} stroke="var(--seri-b)" strokeWidth={2} dot={false} activeDot={{ r: 5 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <details className="lipat kecil">
        <summary>Lihat angkanya</summary>
        <div className="tabel-gulir" tabIndex={0} role="region" aria-label="Tabel angka grafik"><table>
          <thead><tr><th>Bulan</th><th>{labelA}</th><th>{labelB}</th></tr></thead>
          <tbody>{titik.map((t) => <tr key={t.bulan}><td>{t.bulan}</td><td>{rupiah(t.a)}</td><td>{rupiah(t.b)}</td></tr>)}</tbody>
        </table></div>
      </details>
    </section>
  )
}

export function GrafikSkenario({ skenario }: { skenario: Skenario[] }) {
  if (skenario.some((s) => s.biayaPerPakai === null)) return null
  const isi = skenario.map((s) => ({ nama: NAMA[s.id], kali: `${angka(s.kaliPerBulan)} kali sebulan`, biaya: s.biayaPerPakai!, id: s.id }))
  const [, normal, males] = isi
  const naik = normal.biaya > 0 ? males.biaya / normal.biaya : 1
  return (
    <section className="kaca" aria-label="Grafik skenario pemakaian">
      <h2>Kalau males, tiap pakai jadi {rupiah(males.biaya)}</h2>
      <p className="bantuan">{naik > 1.05 ? `Itu ${angka(naik)} kali lipat dari rencana awalmu.` : 'Hampir nggak beda dari rencana awalmu.'}</p>
      <div className="grafik pendek">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={isi} margin={{ top: 24, right: 4, left: 4, bottom: 4 }}>
            <XAxis dataKey="nama" {...sumbu} interval={0} />
            <YAxis hide domain={[0, 'dataMax']} />
            <Tooltip cursor={{ fill: 'var(--garis)' }} content={({ active, payload }) => active && payload?.[0] ? (
              <div className="tip"><p>{payload[0].payload.kali}</p><div>Tiap pakai<b>{rupiah(payload[0].payload.biaya)}</b></div></div>) : null} />
            <Bar dataKey="biaya" radius={[4, 4, 0, 0]} maxBarSize={56} isAnimationActive={false}>
              {isi.map((s) => <Cell key={s.id} fill={s.id === 'males' ? 'var(--seri-a)' : 'var(--batang)'} />)}
              <LabelList dataKey="biaya" position="top" formatter={(v: unknown) => rupiahPendek(Number(v))} fill="var(--teks)" fontSize={13} fontWeight={600} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
