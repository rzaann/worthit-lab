import { useId, useState, type CSSProperties } from 'react'
import type { BillingCycle, EvaluationInput, EvaluationResult, IncomeProfile, UsagePeriod } from '../types/worthit'
import { BENCHMARK } from '../data/benchmark'
import { ADU_SIAP, SEMUA_KEBUTUHAN } from '../data/kebutuhan'
import { biayaBulanan, layanan, skenarioPakai } from '../data/sumber'
import { angka, bacaAngka, bacaRupiah, rupiah, rupiahMuat } from './format'
import { GrafikImpas, type Garis } from './GrafikHasil'
import { gambarUntuk } from './gambar'
import { Ikon } from './Ikon'
import { Lencana } from './Lencana'
import { Piksel, Struki } from './Piksel'
import { PilihOpsi } from './PilihOpsi'

const garis = (nama: string, { metrics: m }: EvaluationResult): Garis => m.kind === 'one_time'
  ? { nama, awal: m.netTotalCost, perBulan: 0 } : { nama, awal: 0, perBulan: m.monthlyEquivalent }
const HARI = 31
const pakaiSebulan = (d: EvaluationInput, { metrics: m }: EvaluationResult) => m.kind === 'one_time' ? m.totalUses / (d.type === 'one_time' ? Math.max(1, d.lifespanMonths) : 1) : d.type === 'subscription' ? d.monthlyUsageSessions ?? 0 : 0

const HARGA: Record<BillingCycle, string> = { weekly: 'Harga per minggu', monthly: 'Harga per bulan', quarterly: 'Harga per 3 bulan', yearly: 'Harga per tahun' }
const KALI: Record<UsagePeriod, string> = { day: 'kali sehari', week: 'kali seminggu', month: 'kali sebulan', year: 'kali setahun', total: 'kali total' }

function Isian({ label, nilai, satuan, min = 0, maks = 9999, ubah }: { label: string; nilai: number; satuan?: string; min?: number; maks?: number; ubah: (n: number) => void }) {
  const id = useId()
  const [draf, setDraf] = useState<string | null>(null)
  const rapi = nilai.toLocaleString('id-ID', { maximumFractionDigits: 2 })
  function ketik(t: string) {
    if (!satuan) { ubah(bacaRupiah(t)); setDraf(/\d/.test(t) ? null : ''); return }
    setDraf(t)
    if (/\d/.test(t)) ubah(Math.max(min, Math.min(maks, bacaAngka(t))))
  }
  return (
    <div className="isian">
      <label htmlFor={id}>{label}</label>
      <div className="kotak">
        {!satuan && <span>Rp</span>}
        <span className="ukur"><span aria-hidden="true">{draf ?? rapi}</span>
          <input id={id} inputMode={satuan ? 'decimal' : 'numeric'} autoComplete="off" value={draf ?? rapi} onFocus={(e) => e.target.select()} onChange={(e) => ketik(e.target.value)} onBlur={() => setDraf(null)} /></span>
        {satuan && <span>{satuan}</span>}
      </div>
    </div>
  )
}
/** Angka yang paling menentukan bisa diganti di sini, karena harga di daftar cuma perkiraan. */
function Atur({ data: d, ubah }: { data: EvaluationInput; ubah: (d: EvaluationInput) => void }) {
  return d.type === 'one_time' ? (
    <><Isian label="Harga sekali beli" nilai={d.price} ubah={(price) => ubah({ ...d, price })} />
      <Isian label="Dipakai" nilai={d.usageCount} satuan={KALI[d.usagePeriod]} ubah={(usageCount) => ubah({ ...d, usageCount })} />
      <Isian label="Awet" nilai={d.lifespanMonths} satuan="bulan" min={1} maks={600} ubah={(lifespanMonths) => ubah({ ...d, lifespanMonths })} /></>
  ) : (
    <><Isian label={HARGA[d.billingCycle]} nilai={d.pricePerCycle} ubah={(pricePerCycle) => ubah({ ...d, pricePerCycle })} />
      <Isian label="Dipakai" nilai={d.monthlyUsageSessions ?? 0} satuan="kali sebulan" ubah={(monthlyUsageSessions) => ubah({ ...d, monthlyUsageSessions })} />
      <Isian label="Patungan" nilai={d.sharedMembers} satuan="orang" min={1} maks={100} ubah={(n) => ubah({ ...d, sharedMembers: Math.round(n) })} /></>
  )
}

/** Dua bukit memakai skala yang sama, jadi yang lebih tinggi memang lebih mahal tiap pakainya. */
function BukitKecil({ data, hasil, skala, langkah, menang, nama }: { data: EvaluationInput; hasil: EvaluationResult; skala: number; langkah: number; menang: boolean; nama: string }) {
  const bulanan = biayaBulanan(hasil), kali = pakaiSebulan(data, hasil), { goodCostPerUseMax: bagus, fairCostPerUseMax: wajar } = BENCHMARK[data.category]
  const posisi = Math.max(1, Math.min(HARI, Math.round(kali / langkah)))
  const tinggi = (v: number) => `${Math.max(5, Math.round((Math.min(v, skala) / skala) * 50) * 2)}%`
  const kini = hasil.headlineCost ?? bulanan
  return (
    <div className="adu-bukit" data-menang={menang}>
      <div className="adu-nama"><Piksel nama={gambarUntuk(data)} ukuran={44} /><p><span>{nama}</span><b>{hasil.headlineCost === null ? 'Belum kepakai' : rupiahMuat(hasil.headlineCost)}</b><small>tiap pakai, {angka(kali)} kali sebulan</small></p></div>
      <div className="bukit" role="img" aria-label={`Bukit ${nama}. ${hasil.headlineCost === null ? 'Belum kepakai.' : `Biaya tiap pakai ${rupiah(hasil.headlineCost)}.`}`}>
        {Array.from({ length: HARI }, (_, i) => { const v = i + 1 === posisi ? kini : bulanan / ((i + 1) * langkah); return <span key={i} data-harga={v <= bagus ? 'bagus' : v <= wajar ? 'wajar' : 'mahal'} data-kini={i + 1 === posisi} style={{ height: tinggi(v), '--ke': i } as CSSProperties} /> })}
        <div className="struki" style={{ left: `${((posisi - 0.5) / HARI) * 100}%`, bottom: tinggi(kini) }}><div key={data.id}><Struki verdict={menang ? 'worth_it' : 'rethink'} /></div></div>
      </div>
    </div>
  )
}

interface Props { aktif: EvaluationInput; items: EvaluationInput[]; profil: IncomeProfile | null; hitung: (d: EvaluationInput) => void }
export function Adu({ aktif, items, profil, hitung }: Props) {
  const [pilih, setPilih] = useState(['aktif', aktif.id.split('--')[0] === 'sepatu' || aktif.type === 'one_time' ? 'gym' : 'sepatu'])
  /** Angka yang diganti dan barang yang ditulis sendiri. Cuma berlaku di layar ini, isi rak tidak ikut berubah. */
  const [ubahan, setUbahan] = useState<Record<string, EvaluationInput>>({})
  const [buka, setBuka] = useState<number | null>(null)
  const cari = (id: string) => ubahan[id] ?? (id === 'aktif' ? aktif : items.find((x) => x.id === id) ?? SEMUA_KEBUTUHAN.find((x) => x.data.id === id)?.data ?? aktif)
  const ganti = (i: number, id: string) => { setPilih(pilih.map((p, j) => (j === i ? id : p))); setBuka(null) }
  const sisi = pilih.map((id) => { const data = cari(id); return { data, hasil: layanan.evaluasi(data, profil), males: skenarioPakai(data, profil)[2] } })
  const banding = layanan.bandingkan(sisi[0].data, sisi[1].data, profil)
  const sama = sisi[0].data.id === sisi[1].data.id
  const menang = sama || banding.winnerItemId === null ? -1 : banding.winnerItemId === sisi[0].data.id ? 0 : 1
  const pakai = sisi.map((s) => s.hasil.headlineCost)
  const lebihMahalPakai = menang >= 0 && pakai[menang] !== null && pakai[1 - menang] !== null && Math.round(pakai[menang]!) > Math.round(pakai[1 - menang]!)
  const nama = (i: number) => sisi[i].data.name.trim() || 'Barangku'
  const skala = Math.max(...sisi.map((s) => (s.hasil.headlineCost ?? biayaBulanan(s.hasil)) * 1.25), 1)
  // Satu balok = satu kali pakai. Kalau ada yang dipakai sangat sering, satu balok mewakili beberapa kali supaya posisinya tetap kelihatan.
  const langkah = Math.max(1, Math.ceil(Math.max(...sisi.map((s) => pakaiSebulan(s.data, s.hasil))) / HARI))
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
          {!sama && menang >= 0 && <p>Selisihnya {rupiahMuat(banding.monthlyCostDelta)} sebulan.{lebihMahalPakai && ' Tapi tiap pakainya lebih mahal, karena lebih jarang dipakai.'}</p>}
        </div>
        <div className="arena-bukit">{sisi.map((s, i) => <BukitKecil key={i} data={s.data} hasil={s.hasil} skala={skala} langkah={langkah} menang={menang === i} nama={nama(i)} />)}</div>
        <div className="keterangan" aria-hidden="true"><span>Bukit lebih tinggi = lebih mahal tiap pakai</span></div>
      </section>
      <div className="tanah"><div className="papan adu">
        <section className="siap" aria-label="Adu siap pencet">
          <h2>Bingung mulai dari mana? Coba ini</h2>
          <div className="chip-baris">{ADU_SIAP.map(([a, b, n]) => <button type="button" key={n} className="chip" aria-pressed={pilih[0] === a && pilih[1] === b} onClick={() => setPilih([a, b])}>{n}</button>)}</div>
        </section>
        <div className="adu-grid">
          {sisi.map((s, i) => (
            <div key={i} className="adu-kepala">
              <p id={`adu${i}`}>{i === 0 ? 'Opsi pertama' : 'Opsi kedua'}</p>
              <button type="button" className="slot opsi-pilih" aria-describedby={`adu${i}`} aria-haspopup="dialog" onClick={() => setBuka(i)}><Piksel nama={gambarUntuk(s.data)} ukuran={36} /><span>{nama(i)}</span><Ikon nama="bawah" /></button>
              <Atur key={`${pilih[i]}${s.data.type}`} data={s.data} ubah={(d) => setUbahan({ ...ubahan, [pilih[i]]: d })} />
              <Lencana verdict={s.hasil.verdict} />
              <button type="button" className="tautan" aria-label={`Hitung detail ${nama(i)}`} onClick={() => hitung(s.data)}>Hitung detailnya</button>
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
      </div>
        <footer>Harga di daftar cuma perkiraan. Ganti angkanya dengan yang kamu temui.</footer>
      </div>
      {buka !== null && <PilihOpsi judul={buka === 0 ? 'Pilih opsi pertama' : 'Pilih opsi kedua'} kini={pilih[buka]} aktif={aktif} items={items} tutup={() => setBuka(null)}
        pilih={(id) => ganti(buka, id)} buat={(d) => { setUbahan({ ...ubahan, [d.id]: d }); ganti(buka, d.id) }} />}
    </div>
  )
}
