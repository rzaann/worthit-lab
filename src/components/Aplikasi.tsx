import { useEffect, useMemo, useRef, useState } from 'react'
import type { EvaluationInput, EvaluationType, IncomeProfile, ItemStatus } from '../types/worthit'
import { barangBaru, contohUntuk } from '../data/preset'
import { LABEL_VERDICT } from '../data/komentar'
import { layanan } from '../data/sumber'
import { Adu } from './Adu'
import { Contoh } from './Contoh'
import { Form } from './Form'
import { rupiahMuat } from './format'
import { kurangiGerak, sebarTema, terbang } from './gerak'
import { GrafikPakai } from './GrafikPakai'
import { Ikon } from './Ikon'
import { Hitungan, KartuHasil, Rincian } from './KartuHasil'
import { Logo } from './Logo'
import { Profil } from './Profil'
import { Rak } from './Rak'
import { Struk } from './Struk'
import { unduh } from './unduh'

type Tema = 'gelap' | 'terang'
const bacaTema = (): Tema => { try { return localStorage.getItem('worthit-suasana') === 'malam' ? 'gelap' : 'terang' } catch { return 'terang' } }

export default function Aplikasi() {
  const [awal] = useState(() => layanan.muat?.())
  const [data, setData] = useState<EvaluationInput>(() => contohUntuk('subscription'))
  const draf = useRef<Partial<Record<EvaluationType, EvaluationInput>>>({})
  const [profil, setProfil] = useState<IncomeProfile | null>(awal?.incomeProfile ?? null)
  const [items, setItems] = useState<EvaluationInput[]>(awal?.items ?? [])
  const [terhapus, setTerhapus] = useState<{ item: EvaluationInput; posisi: number } | null>(null)
  const [layar, setLayar] = useState<'hitung' | 'adu'>('hitung')
  const [buka, setBuka] = useState<'rak' | 'struk' | 'profil' | null>(null)
  const [padat, setPadat] = useState(false)
  const [tema, setTema] = useState<Tema>(bacaTema)
  const [pesan, setPesan] = useState(awal?.storageWarning ?? '')
  const refHasil = useRef<HTMLDivElement>(null)
  const refRak = useRef<HTMLButtonElement>(null)
  const refPuncak = useRef<HTMLDivElement>(null)
  const refPesan = useRef<HTMLDivElement>(null)

  const hasil = useMemo(() => layanan.evaluasi(data, profil), [data, profil])

  useEffect(() => {
    document.documentElement.dataset.tema = tema
    document.documentElement.lang = 'id'
    document.title = 'WorthIt Lab'
    try { localStorage.setItem('worthit-suasana', tema === 'gelap' ? 'malam' : 'siang') } catch { /* mode privat: tema tidak diingat */ }
  }, [tema])
  useEffect(() => {
    const el = refPesan.current!
    if (!pesan) return
    el.showPopover()
    const t = setTimeout(() => setPesan(''), 3000)
    return () => { clearTimeout(t); el.hidePopover() }
  }, [pesan])

  // Header mengecil begitu halaman digulir.
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setPadat(!e.isIntersecting))
    o.observe(refPuncak.current!)
    return () => o.disconnect()
  }, [])

  function gantiTema(tombol: HTMLElement) {
    const baru = tema === 'gelap' ? 'terang' : 'gelap'
    sebarTema(tombol, () => { document.documentElement.dataset.tema = baru; setTema(baru) })
  }
  /** Satu-satunya jalan mengubah profil dan rak. Disimpan hanya saat ada perubahan, jadi membuka web tidak menimpa data lama yang gagal dibaca. */
  function catat(baru: { profil?: IncomeProfile | null; items?: EvaluationInput[] }, kabar = '') {
    const p = baru.profil === undefined ? profil : baru.profil
    const i = baru.items ?? items
    setProfil(p)
    setItems(i)
    const peringatan = layanan.simpan?.({ incomeProfile: p, items: i })
    setPesan(peringatan ? `${peringatan} Ekspor cadangan dari Rak biar datamu nggak hilang.` : kabar)
  }
  const pilih = (d: EvaluationInput) => { if (d.type !== data.type) draf.current[data.type] = data; setData(d) }
  function simpanRak() {
    const kini = new Date().toISOString()
    const baru: EvaluationInput = { ...data, id: `${data.id.split('--')[0]}--${Date.now()}`, status: 'waiting', reviewDate: hasil.recommendedReviewDate, createdAt: kini, updatedAt: kini }
    terbang(refHasil.current!.querySelector<HTMLElement>('.aksi')!, refRak.current!)
    setData(baru)
    catat({ items: [...items, baru] }, `${data.name.trim() || 'Tanpa nama'} masuk rak`)
  }
  function mulaiBaru() {
    pilih(barangBaru(data.type))
    requestAnimationFrame(() => document.getElementById('nama')?.focus({ preventScroll: true }))
  }
  /** Barang sendiri tetap barang sendiri waktu jenisnya diganti. Contoh kembali ke contoh terakhir di jenis itu. */
  function gantiJenis(t: EvaluationType) {
    if (t === data.type) return
    const lama = draf.current[t]
    if (data.id !== 'baru') pilih(lama ?? contohUntuk(t))
    else pilih({ ...(lama?.id === 'baru' ? lama : barangBaru(t)), name: data.name, category: data.category })
  }
  const keAtas = () => scrollTo({ top: 0, behavior: kurangiGerak() ? 'auto' : 'smooth' })
  const diRak = items.find((x) => x.id === data.id)
  function perbaruiRak() {
    if (!diRak) return
    // Tanggal cek lagi tetap, kecuali editannya mengubah lama masa tunggu.
    const tungguSama = layanan.evaluasi(diRak, profil).recommendedCoolingOffDays === hasil.recommendedCoolingOffDays
    const baru: EvaluationInput = { ...data, status: diRak.status, reviewDate: tungguSama ? diRak.reviewDate : hasil.recommendedReviewDate, createdAt: diRak.createdAt, updatedAt: new Date().toISOString() }
    catat({ items: items.map((x) => x.id === baru.id ? baru : x) }, `${data.name.trim() || 'Tanpa nama'} diperbarui`)
  }
  const ubahStatus = (id: string, status: ItemStatus) => catat({ items: items.map((x) => x.id === id ? { ...x, status, updatedAt: new Date().toISOString() } : x) })
  function hapus(item: EvaluationInput) {
    setTerhapus({ item, posisi: items.findIndex((x) => x.id === item.id) })
    catat({ items: items.filter((x) => x.id !== item.id) })
  }
  function urungkan() {
    if (!terhapus) return
    catat({ items: items.toSpliced(terhapus.posisi, 0, terhapus.item) })
    setTerhapus(null)
  }
  async function impor(f: File) {
    try { const d = layanan.impor!(await f.text()); catat({ items: d.items, profil: d.incomeProfile }, 'Cadangan dipulihkan') }
    catch { setPesan('File ini bukan cadangan WorthIt Lab. Pilih file JSON hasil ekspor.') }
  }

  return (
    <div className="dunia" data-verdict={hasil.verdict}>
      <div ref={refPuncak} className="puncak" />
      <header className="atas" data-padat={padat || layar === 'adu'}>
        <p className="merek"><Logo /><span>WorthIt Lab</span></p>
        <h1>Beneran kepakai, atau cuma kepengin?</h1>
        {padat && layar === 'hitung' && (
          <button type="button" className="ringkas" onClick={keAtas} aria-label={`Balik ke atas. ${LABEL_VERDICT[hasil.verdict]}, skor ${Math.round(hasil.score)}`}>
            <strong>{hasil.headlineCost === null ? 'Belum kepakai' : rupiahMuat(hasil.headlineCost)}</strong><span>{LABEL_VERDICT[hasil.verdict]}</span>
          </button>
        )}
        <nav aria-label="Layar" style={{ display: 'none' }}>
          <button type="button" aria-current={layar === 'hitung' ? 'page' : undefined} onClick={() => setLayar('hitung')}>Hitung</button>
          <button type="button" aria-current={layar === 'adu' ? 'page' : undefined} onClick={() => setLayar('adu')}>Adu opsi</button>
        </nav>
        <button type="button" className="ikon-tombol suasana" onClick={(e) => gantiTema(e.currentTarget)} aria-label={tema === 'gelap' ? 'Ganti ke siang' : 'Ganti ke malam'}><Ikon nama={tema === 'gelap' ? 'matahari' : 'bulan'} /></button>
        <button type="button" className="tombol tombol-uang" onClick={() => setBuka('profil')} aria-label="Atur pemasukan"><Ikon nama="profil" /><span>Pemasukan</span></button>
        <button type="button" ref={refRak} className="tombol rak-tombol" onClick={() => { setTerhapus(null); setBuka('rak') }}><Ikon nama="rak" />Rak<span className="jumlah">{items.length}</span></button>
      </header>
      <main>
        {layar === 'hitung' ? (
          <>
            <GrafikPakai data={data} hasil={hasil} profil={profil} />
            <div className="tanah">
              <div className="papan tata">
                <Contoh data={data} pilih={pilih} baru={mulaiBaru} />
                <Form data={data} ubah={setData} gantiJenis={gantiJenis} />
                <Hitungan data={data} hasil={hasil} />
                <div className="kanan" ref={refHasil}>
                  <KartuHasil data={data} hasil={hasil} ubah={setData} simpan={simpanRak} perbarui={diRak && perbaruiRak} bagikan={() => setBuka('struk')} isiProfil={() => setBuka('profil')} />
                </div>
              </div>
              <Rincian hasil={hasil} />
              <footer>Harga dan batas sepadan di sini cuma perkiraan. Ganti dengan angka yang kamu temui.</footer>
            </div>
          </>
        ) : <div className="adu-layar"><h1>Mending yang mana?</h1><Adu aktif={data} items={items} profil={profil} /></div>}
      </main>
      {buka === 'profil' && <Profil profil={profil} tutup={() => setBuka(null)} simpan={(p) => { setBuka(null); catat({ profil: p }, p ? 'Pemasukan tersimpan' : 'Pemasukan dihapus') }} />}
      {buka === 'rak' && <Rak items={items} profil={profil} terhapus={terhapus?.item ?? null} ubahStatus={ubahStatus} hapus={hapus} urungkan={urungkan}
        buka={(d) => { pilih(d); setLayar('hitung'); setBuka(null) }} isiProfil={() => setBuka('profil')} tutup={() => setBuka(null)} impor={impor}
        ekspor={() => unduh(new Blob([layanan.ekspor!({ incomeProfile: profil, items })], { type: 'application/json' }), 'cadangan-worthit.json')} />}
      {buka === 'struk' && <Struk data={data} hasil={hasil} tutup={() => setBuka(null)} lapor={setPesan} />}
      <div className="pesan" role="status" popover="manual" ref={refPesan}>{pesan}</div>
    </div>
  )
}
