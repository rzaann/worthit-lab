import { useEffect, useMemo, useRef, useState } from 'react'
import type { EvaluationInput, EvaluationType, IncomeProfile, ItemStatus } from '../types/worthit'
import { contohUntuk } from '../data/preset'
import { layanan } from '../data/sumber'
import { Adu } from './Adu'
import { Form } from './Form'
import { rupiah } from './format'
import { sebarTema, terbang } from './gerak'
import { Ikon } from './Ikon'
import { KartuHasil } from './KartuHasil'
import { Lencana } from './Lencana'
import { Logo } from './Logo'
import { Profil } from './Profil'
import { Rak } from './Rak'
import { Struk } from './Struk'
import { unduh } from './unduh'

type Tema = 'gelap' | 'terang'
const bacaTema = (): Tema => { try { return localStorage.getItem('worthit-tema') === 'terang' ? 'terang' : 'gelap' } catch { return 'gelap' } }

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
  const [hasilTampak, setHasilTampak] = useState(true)
  const refHasil = useRef<HTMLDivElement>(null)
  const refRak = useRef<HTMLButtonElement>(null)
  const refPuncak = useRef<HTMLDivElement>(null)
  const refPesan = useRef<HTMLDivElement>(null)

  const hasil = useMemo(() => layanan.evaluasi(data, profil), [data, profil])

  useEffect(() => {
    document.documentElement.dataset.tema = tema
    document.documentElement.lang = 'id'
    document.title = 'WorthIt Lab'
    try { localStorage.setItem('worthit-tema', tema) } catch { /* mode privat: tema tidak diingat */ }
  }, [tema])
  useEffect(() => {
    const el = refPesan.current!
    if (!pesan) return
    el.showPopover()
    const t = setTimeout(() => setPesan(''), 3000)
    return () => { clearTimeout(t); el.hidePopover() }
  }, [pesan])
  useEffect(() => {
    if (!refHasil.current) return
    const o = new IntersectionObserver(([e]) => setHasilTampak(e.isIntersecting), { rootMargin: '0px 0px -120px' })
    o.observe(refHasil.current)
    return () => o.disconnect()
  }, [layar])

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
    <>
      <div ref={refPuncak} className="puncak" />
      <header className="atas" data-padat={padat}>
        <p className="merek"><Logo />WorthIt Lab</p>
        <nav aria-label="Layar" style={{ display: 'none' }}>
          <button type="button" aria-current={layar === 'hitung' ? 'page' : undefined} onClick={() => setLayar('hitung')}>Hitung</button>
          <button type="button" aria-current={layar === 'adu' ? 'page' : undefined} onClick={() => setLayar('adu')}>Adu opsi</button>
        </nav>
        <button type="button" className="ikon-tombol" onClick={(e) => gantiTema(e.currentTarget)} aria-label={tema === 'gelap' ? 'Pakai tema terang' : 'Pakai tema gelap'}><Ikon nama={tema === 'gelap' ? 'matahari' : 'bulan'} /></button>
        <button type="button" className="tombol-teks" onClick={() => setBuka('profil')} aria-label="Atur pemasukan"><Ikon nama="profil" /><span>Pemasukan</span></button>
        <button type="button" ref={refRak} className="tombol rak-tombol" onClick={() => { setTerhapus(null); setBuka('rak') }}><Ikon nama="rak" />Rak<span className="jumlah">{items.length}</span></button>
      </header>
      <main>
        {layar === 'hitung' ? (
          <div className="tata">
            <Form data={data} ubah={setData} pilih={pilih} gantiJenis={(t) => { if (t !== data.type) pilih(draf.current[t] ?? contohUntuk(t)) }} />
            <div className="kanan" ref={refHasil}>
              <KartuHasil data={data} hasil={hasil} profil={profil} ubah={setData} simpan={simpanRak} perbarui={diRak && perbaruiRak} bagikan={() => setBuka('struk')} isiProfil={() => setBuka('profil')} />
              <footer>Harga dan patokan di contoh cuma perkiraan. Ganti dengan angka yang kamu temui.</footer>
            </div>
          </div>
        ) : <div className="adu-layar"><h1>Mending yang mana?</h1><Adu aktif={data} items={items} profil={profil} /></div>}
      </main>
      {layar === 'hitung' && !hasilTampak && (
        <button type="button" className="mini" onClick={() => refHasil.current!.scrollIntoView({ block: 'start' })}>
          <span><small>Skor {Math.round(hasil.score)}, tiap pakai</small><strong>{hasil.headlineCost === null ? 'Belum kepakai' : rupiah(hasil.headlineCost)}</strong></span>
          <Lencana verdict={hasil.verdict} />
        </button>
      )}
      {buka === 'profil' && <Profil profil={profil} tutup={() => setBuka(null)} simpan={(p) => { setBuka(null); catat({ profil: p }, p ? 'Pemasukan tersimpan' : 'Pemasukan dihapus') }} />}
      {buka === 'rak' && <Rak items={items} profil={profil} terhapus={terhapus?.item ?? null} ubahStatus={ubahStatus} hapus={hapus} urungkan={urungkan}
        buka={(d) => { pilih(d); setLayar('hitung'); setBuka(null) }} isiProfil={() => setBuka('profil')} tutup={() => setBuka(null)} impor={impor}
        ekspor={() => unduh(new Blob([layanan.ekspor!({ incomeProfile: profil, items })], { type: 'application/json' }), 'cadangan-worthit.json')} />}
      {buka === 'struk' && <Struk data={data} hasil={hasil} tutup={() => setBuka(null)} lapor={setPesan} />}
      <div className="pesan" role="status" popover="manual" ref={refPesan}>{pesan}</div>
    </>
  )
}
