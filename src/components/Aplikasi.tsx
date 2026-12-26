import { useEffect, useMemo, useRef, useState } from 'react'
import type { DataHitung, ItemRak, Mode } from '../data/tipe'
import { AMBANG_AWAL, PROFIL_AWAL, contohUntuk } from '../data/preset'
import { statusDari, tampil } from './format'
import { unduh } from './unduh'
import { layanan } from '../data/sumber'
import { Adu } from './Adu'
import { Form } from './Form'
import { GrafikImpas, GrafikSkenario } from './GrafikHasil'
import { Ikon } from './Ikon'
import { KartuHasil } from './KartuHasil'
import { Lencana } from './Lencana'
import { Logo } from './Logo'
import { Rak } from './Rak'
import { Struk } from './Struk'

type Tema = 'gelap' | 'terang'
const bacaTema = (): Tema => { try { return localStorage.getItem('worthit-tema') === 'terang' ? 'terang' : 'gelap' } catch { return 'gelap' } }

export default function Aplikasi() {
  const awal = useMemo(() => layanan.muat?.(), [])
  const [data, setData] = useState<DataHitung>(() => layanan.bacaTautan?.(location.href) ?? contohUntuk('langganan'))
  const draf = useRef<Partial<Record<Mode, DataHitung>>>({})
  const [profil, setProfil] = useState({ ...PROFIL_AWAL, ...awal?.profil })
  const [ambang, setAmbang] = useState({ ...AMBANG_AWAL, ...awal?.ambang })
  const [rak, setRak] = useState<ItemRak[]>(awal?.rak ?? [])
  const [terhapus, setTerhapus] = useState<{ item: ItemRak; posisi: number } | null>(null)
  const [layar, setLayar] = useState<'hitung' | 'adu'>('hitung')
  const [buka, setBuka] = useState<'rak' | 'struk' | null>(null)
  const [tema, setTema] = useState<Tema>(bacaTema)
  const [pesan, setPesan] = useState('')
  const [hasilTampak, setHasilTampak] = useState(true)
  const refHasil = useRef<HTMLDivElement>(null)

  const hasil = useMemo(() => layanan.hitung(data, profil), [data, profil])
  const status = statusDari(hasil.rasioPersen, data.mode, ambang)

  useEffect(() => { layanan.simpan?.({ rak, profil, ambang }) }, [rak, profil, ambang])
  useEffect(() => {
    document.documentElement.dataset.tema = tema
    document.documentElement.lang = 'id'
    try { localStorage.setItem('worthit-tema', tema) } catch { /* tidak apa-apa */ }
  }, [tema])
  useEffect(() => { if (!pesan) return; const t = setTimeout(() => setPesan(''), 3000); return () => clearTimeout(t) }, [pesan])
  useEffect(() => {
    if (!refHasil.current) return
    const o = new IntersectionObserver(([e]) => setHasilTampak(e.isIntersecting), { rootMargin: '0px 0px -120px' })
    o.observe(refHasil.current)
    return () => o.disconnect()
  }, [layar])

  const gantiMode = (m: Mode) => { draf.current[data.mode] = data; setData(draf.current[m] ?? contohUntuk(m)) }
  const pilihData = (d: DataHitung) => { if (d.mode !== data.mode) draf.current[data.mode] = data; setData(d) }
  function simpanRak() {
    setRak([...rak, { id: `rak-${Date.now()}-${rak.length}`, data }])
    setPesan(`${data.nama.trim() || 'Tanpa nama'} masuk rak`)
  }
  function hapus(item: ItemRak) {
    setTerhapus({ item, posisi: rak.indexOf(rak.find((r) => r.id === item.id)!) })
    setRak(rak.filter((r) => r.id !== item.id))
  }
  async function salinTautan() {
    try { await navigator.clipboard.writeText(layanan.buatTautan!(data)); setPesan('Tautan tersalin') }
    catch { setPesan('Tautan gagal disalin. Izinkan akses papan klip, lalu coba lagi.') }
  }
  async function impor(f: File) {
    try { const d = layanan.impor!(await f.text()); setRak(d.rak); setProfil(d.profil); setAmbang(d.ambang); setPesan('Cadangan dipulihkan') }
    catch { setPesan('File ini bukan cadangan WorthIt Lab. Pilih file JSON hasil ekspor.') }
  }

  return (
    <>
      <header className="atas">
        <p className="merek"><Logo />WorthIt Lab</p>
        <nav aria-label="Layar">
          <button aria-current={layar === 'hitung' ? 'page' : undefined} onClick={() => setLayar('hitung')}>Hitung</button>
          <button aria-current={layar === 'adu' ? 'page' : undefined} onClick={() => setLayar('adu')}>Adu opsi</button>
        </nav>
        <button className="ikon-tombol" onClick={() => setTema(tema === 'gelap' ? 'terang' : 'gelap')} aria-label={tema === 'gelap' ? 'Pakai tema terang' : 'Pakai tema gelap'}><Ikon nama={tema === 'gelap' ? 'matahari' : 'bulan'} /></button>
        <button className="tombol rak-buka" onClick={() => setBuka('rak')}><Ikon nama="rak" />Rak<span className="jumlah">{rak.length}</span></button>
      </header>
      <main>
        <h1>{layar === 'hitung' ? 'Beneran kepakai, atau cuma kepengin?' : 'Mending yang mana?'}</h1>
        {layar === 'hitung' ? (
          <div className="tata">
            <Form data={data} profil={profil} ubahData={pilihData} ubahProfil={setProfil} gantiMode={gantiMode} />
            <div className="kanan">
              <div ref={refHasil}>
                <KartuHasil data={data} hasil={hasil} status={status} profil={profil} ambang={ambang} ubahAmbang={setAmbang}
                  simpan={simpanRak} bagikan={() => setBuka('struk')} salinTautan={salinTautan}
                  unduhKalender={(h) => { unduh(new Blob([layanan.buatKalender!(data, h)], { type: 'text/calendar' }), 'pengingat-worthit.ics'); setPesan('Pengingat terunduh') }} />
              </div>
              {hasil.grafik && <GrafikImpas grafik={hasil.grafik} />}
              {hasil.skenario && <GrafikSkenario skenario={hasil.skenario} />}
            </div>
          </div>
        ) : <Adu aktif={data} rak={rak} profil={profil} ambang={ambang} />}
      </main>
      <footer>Harga di contoh cuma perkiraan. Ganti dengan harga yang kamu temui.</footer>

      {layar === 'hitung' && !hasilTampak && (
        <button className="mini" onClick={() => refHasil.current!.scrollIntoView({ block: 'start' })}>
          <span><small>{hasil.utama.label}</small><strong>{hasil.utama.nilai === null ? hasil.utama.kosong : tampil(hasil.utama.nilai, hasil.utama.satuan)}</strong></span>
          <Lencana status={status} />
        </button>
      )}
      {buka === 'rak' && <Rak rak={rak} profil={profil} ambang={ambang} terhapus={terhapus?.item ?? null} ubahProfil={setProfil}
        buka={(d) => { pilihData(d); setLayar('hitung'); setBuka(null); setTerhapus(null) }} hapus={hapus}
        urungkan={() => { if (terhapus) { setRak(rak.toSpliced(terhapus.posisi, 0, terhapus.item)); setTerhapus(null) } }}
        tutup={() => { setBuka(null); setTerhapus(null) }} impor={impor}
        ekspor={() => unduh(new Blob([layanan.ekspor!({ rak, profil, ambang })], { type: 'application/json' }), 'cadangan-worthit.json')} />}
      {buka === 'struk' && <Struk data={data} hasil={hasil} status={status} tutup={() => setBuka(null)} lapor={setPesan} />}
      <div className="pesan" role="status" popover="manual" ref={(el) => { if (!el) return; if (el.matches(':popover-open')) el.hidePopover(); if (pesan) el.showPopover() }}>{pesan}</div>
    </>
  )
}
