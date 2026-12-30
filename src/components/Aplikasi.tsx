import { useEffect, useMemo, useRef, useState } from 'react'
import type { EvaluationInput, EvaluationType, IncomeProfile, ItemStatus } from '../types/worthit'
import { barangBaru, contohUntuk } from '../data/preset'
import { LABEL_VERDICT } from '../data/komentar'
import { HARGA_BALOK, muatCatatan, petiKebuka, rapikanCatatan, simpanCatatan, sisaHari, uangSelamat, type SemuaCatatan } from '../data/kebiasaan'
import { layanan } from '../data/sumber'
import { bacaTautan, buatTautan } from '../data/tautan'
import { Adu } from './Adu'
import { Contoh } from './Contoh'
import { Form } from './Form'
import { rupiahMuat } from './format'
import { kurangiGerak, sebarTema, terbang } from './gerak'
import { GrafikPakai } from './GrafikPakai'
import { Ikon, type NamaIkon } from './Ikon'
import { Hitungan, KartuHasil, Rincian } from './KartuHasil'
import { Logo } from './Logo'
import { Profil } from './Profil'
import { Rak } from './Rak'
import { Rumah } from './Rumah'
import { Struk } from './Struk'
import { aturSuara, bunyi, dengarTombol, suaraNyala } from './suara'
import { unduh } from './unduh'

type Layar = 'hitung' | 'adu' | 'rumah'
type Tema = 'gelap' | 'terang'
const bacaTema = (): Tema => { try { return localStorage.getItem('worthit-suasana') === 'malam' ? 'gelap' : 'terang' } catch { return 'terang' } }

export default function Aplikasi() {
  const [awal] = useState(() => layanan.muat?.())
  const [kiriman] = useState(() => bacaTautan(location.hash))
  const [data, setData] = useState<EvaluationInput>(() => (kiriman && kiriman !== 'rusak' ? kiriman : contohUntuk('subscription')))
  const [dariTeman, setDariTeman] = useState(kiriman !== null && kiriman !== 'rusak')
  const [catatan, setCatatan] = useState(muatCatatan)
  const draf = useRef<Partial<Record<EvaluationType, EvaluationInput>>>({})
  const [profil, setProfil] = useState<IncomeProfile | null>(awal?.incomeProfile ?? null)
  const [items, setItems] = useState<EvaluationInput[]>(awal?.items ?? [])
  const [terhapus, setTerhapus] = useState<{ item: EvaluationInput; posisi: number } | null>(null)
  const [layar, setLayar] = useState<Layar>('hitung')
  const [buka, setBuka] = useState<'rak' | 'struk' | 'profil' | null>(null)
  const [padat, setPadat] = useState(false)
  const [tema, setTema] = useState<Tema>(bacaTema)
  const [suara, setSuara] = useState(suaraNyala)
  const [pesan, setPesan] = useState(() => {
    if (awal?.storageWarning) return awal.storageWarning
    if (kiriman === 'rusak') return 'Link hitungannya rusak atau kepotong. Minta temanmu kirim ulang.'
    const kebuka = (awal?.items ?? []).filter((d) => d.reviewDate && petiKebuka(d))
    return kebuka.length === 1 ? `Peti ${kebuka[0].name.trim() || 'Tanpa nama'} udah kebuka. Cek di Rak.` : kebuka.length > 1 ? `${kebuka.length} peti udah kebuka. Cek di Rak.` : ''
  })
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

  // Isi link sudah terbaca, jadi alamatnya dibersihkan supaya refresh tidak mengulang kiriman teman.
  useEffect(() => { if (kiriman !== null) history.replaceState(null, '', location.pathname + location.search) }, [kiriman])
  // Link yang dibuka di tab yang sama hanya mengganti hash, jadi halamannya perlu dimuat ulang.
  useEffect(() => {
    const baca = () => { if (bacaTautan(location.hash) !== null) location.reload() }
    addEventListener('hashchange', baca)
    return () => removeEventListener('hashchange', baca)
  }, [])
  useEffect(() => { document.addEventListener('click', dengarTombol); return () => document.removeEventListener('click', dengarTombol) }, [])

  function pindah(l: Layar) { setLayar(l); scrollTo({ top: 0, behavior: 'instant' }) }
  function gantiSuara() { aturSuara(!suara); setSuara(!suara); if (!suara) bunyi('batu') }
  function catatPakai(baru: SemuaCatatan) { setCatatan(baru); if (!simpanCatatan(baru)) setPesan('Catatan pakainya gagal disimpan. Penyimpanan browser penuh atau diblokir.') }
  function pakai(id: string, tambah: boolean) {
    const lama = catatan[id]?.pakai ?? []
    catatPakai({ ...catatan, [id]: { ...catatan[id], pakai: tambah ? [...lama, new Date().toISOString()] : lama.slice(0, -1) } })
  }
  async function tautkan() {
    const url = buatTautan(data), nama = data.name.trim() || 'Barangku'
    if (typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: 'WorthIt Lab', text: `Menurutmu ${nama} sepadan nggak?`, url }); return }
      catch (e) { if ((e as Error).name === 'AbortError') return }
    }
    try { await navigator.clipboard.writeText(url) } catch {
      // Alamat http tidak punya clipboard modern, jadi pakai cara lama.
      const t = Object.assign(document.createElement('textarea'), { value: url })
      document.body.append(t); t.select()
      const berhasil = document.execCommand('copy'); t.remove()
      if (!berhasil) { setPesan('Linknya nggak bisa disalin di browser ini.'); return }
    }
    setPesan('Link disalin. Tempel di chat temanmu.')
  }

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
  const pilih = (d: EvaluationInput) => { if (d.type !== data.type) draf.current[data.type] = data; setData(d); setDariTeman(false) }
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
  function ubahStatus(d: EvaluationInput, status: ItemStatus) {
    const kini = new Date().toISOString(), baru: EvaluationInput = { ...d, status, updatedAt: kini }
    catatPakai({ ...catatan, [d.id]: { pakai: catatan[d.id]?.pakai ?? [], putus: kini } })
    const uang = uangSelamat(baru, layanan.evaluasi(baru, profil))
    const balok = Math.floor(uang / HARGA_BALOK + 1e-9)
    catat({ items: items.map((x) => x.id === d.id ? baru : x) }, uang <= 0 ? '' : balok > 0 ? `${rupiahMuat(uang)} selamat. Rumahmu nambah ${balok.toLocaleString('id-ID')} balok.` : `${rupiahMuat(uang)} selamat. Belum cukup buat satu balok.`)
  }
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
    try {
      const teks = await f.text(), d = layanan.impor!(teks)
      const c = rapikanCatatan((JSON.parse(teks) as { catatan?: unknown }).catatan)
      if (Object.keys(c).length > 0) catatPakai(c)
      catat({ items: d.items, profil: d.incomeProfile }, 'Cadangan dipulihkan')
    } catch { setPesan('File ini bukan cadangan WorthIt Lab. Pilih file JSON hasil ekspor.') }
  }

  function ekspor() {
    const isi = JSON.parse(layanan.ekspor!({ incomeProfile: profil, items })) as object
    unduh(new Blob([JSON.stringify({ ...isi, catatan }, null, 2)], { type: 'application/json' }), 'cadangan-worthit.json')
  }
  const kebuka = items.filter((d) => d.status === 'waiting' && d.reviewDate && sisaHari(d) <= 0).length
  const menu: [Layar, string, NamaIkon][] = [['hitung', 'Hitung', 'hitung'], ['adu', 'Adu', 'adu'], ['rumah', 'Rumah', 'rumah']]

  return (
    <div className="dunia" data-verdict={layar === 'hitung' ? hasil.verdict : 'worth_it'}>
      <div ref={refPuncak} className="puncak" />
      <header className="atas" data-padat={padat}>
        <p className="merek"><Logo /><span>WorthIt Lab</span></p>
        {padat && layar === 'hitung' && (
          <button type="button" className="ringkas" onClick={keAtas} aria-label={`Balik ke atas. ${LABEL_VERDICT[hasil.verdict]}, skor ${Math.round(hasil.score)}`}>
            <strong>{hasil.headlineCost === null ? 'Belum kepakai' : rupiahMuat(hasil.headlineCost)}</strong><span>{LABEL_VERDICT[hasil.verdict]}</span>
          </button>
        )}
        <nav className="menu" aria-label="Menu utama">
          {menu.slice(0, 2).map(([l, nama, ikon]) => <button type="button" key={l} aria-current={layar === l ? 'page' : undefined} onClick={() => pindah(l)}><Ikon nama={ikon} />{nama}</button>)}
          <button type="button" ref={refRak} className="rak-tombol" aria-label={`Rak, ${items.length} barang${kebuka > 0 ? `, ${kebuka} peti kebuka` : ''}`} onClick={() => { setTerhapus(null); setBuka('rak') }}><Ikon nama="rak" />Rak<span className="jumlah" data-kebuka={kebuka > 0}>{items.length}</span></button>
          {menu.slice(2).map(([l, nama, ikon]) => <button type="button" key={l} aria-current={layar === l ? 'page' : undefined} onClick={() => pindah(l)}><Ikon nama={ikon} />{nama}</button>)}
        </nav>
        <button type="button" className="ikon-tombol suara" data-suara="diam" onClick={gantiSuara} aria-label={suara ? 'Matikan suara' : 'Nyalakan suara'}><Ikon nama={suara ? 'suara' : 'bisu'} /></button>
        <button type="button" className="ikon-tombol suasana" onClick={(e) => gantiTema(e.currentTarget)} aria-label={tema === 'gelap' ? 'Ganti ke siang' : 'Ganti ke malam'}><Ikon nama={tema === 'gelap' ? 'matahari' : 'bulan'} /></button>
        <button type="button" className="tombol tombol-uang" onClick={() => setBuka('profil')} aria-label="Atur pemasukan"><Ikon nama="profil" /><span>Pemasukan</span></button>
      </header>
      <main>
        {layar === 'hitung' ? (
          <>
            <GrafikPakai data={data} hasil={hasil} profil={profil} />
            <div className="tanah">
              <div className="papan tata">
                <div className="judul">
                  <h1>Beneran kepakai, atau cuma kepengin?</h1>
                  {dariTeman && <p className="kiriman" role="status">Ini hitungan kiriman temanmu. Ubah angkanya sesukamu.</p>}
                </div>
                <Contoh data={data} pilih={pilih} baru={mulaiBaru} />
                <Form data={data} ubah={setData} gantiJenis={gantiJenis} />
                <Hitungan data={data} hasil={hasil} />
                <div className="kanan" ref={refHasil}>
                  <KartuHasil data={data} hasil={hasil} ubah={setData} simpan={simpanRak} perbarui={diRak && perbaruiRak} bagikan={() => setBuka('struk')} tautkan={() => void tautkan()} isiProfil={() => setBuka('profil')} />
                </div>
              </div>
              <Rincian hasil={hasil} />
              <footer>Harga dan batas sepadan di sini cuma perkiraan. Ganti dengan angka yang kamu temui.</footer>
            </div>
          </>
        ) : layar === 'adu' ? <Adu aktif={data} items={items} profil={profil} hitung={(d) => { pilih(d.id.startsWith('buatan-') ? { ...d, id: 'baru' } : d); pindah('hitung') }} />
          : <Rumah items={items} profil={profil} catatan={catatan} mulai={() => pindah('hitung')} />}
      </main>
      {buka === 'profil' && <Profil profil={profil} tutup={() => setBuka(null)} simpan={(p) => { setBuka(null); catat({ profil: p }, p ? 'Pemasukan tersimpan' : 'Pemasukan dihapus') }} />}
      {buka === 'rak' && <Rak items={items} profil={profil} catatan={catatan} terhapus={terhapus?.item ?? null} ubahStatus={ubahStatus} pakai={pakai} hapus={hapus} urungkan={urungkan}
        buka={(d) => { pilih(d); setLayar('hitung'); setBuka(null) }} isiProfil={() => setBuka('profil')} tutup={() => setBuka(null)} impor={impor}
        ekspor={ekspor} />}
      {buka === 'struk' && <Struk data={data} hasil={hasil} tutup={() => setBuka(null)} lapor={setPesan} />}
      <div className="pesan" role="status" popover="manual" ref={refPesan}>{pesan}</div>
    </div>
  )
}
