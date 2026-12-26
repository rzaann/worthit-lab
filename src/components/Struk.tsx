import { toBlob } from 'html-to-image'
import { useRef, useState } from 'react'
import type { DataHitung, HasilHitung, Status } from '../data/tipe'
import { LABEL_STATUS, komentar } from '../data/komentar'
import { rupiah, tampil } from './format'
import { unduh } from './unduh'
import { Dialog } from './Dialog'
import { Ikon } from './Ikon'

const WARNA = { putih: 'Putih', merahmuda: 'Merah muda', kuning: 'Kuning' }
type Warna = keyof typeof WARNA
const gigi = 18
// Tepi bergerigi seperti kertas struk yang disobek.
const tepi = `polygon(${[
  ...Array.from({ length: gigi * 2 + 1 }, (_, i) => `${(i / (gigi * 2)) * 100}% ${i % 2 ? '7px' : '0px'}`),
  ...Array.from({ length: gigi * 2 + 1 }, (_, i) => `${100 - (i / (gigi * 2)) * 100}% calc(100% - ${i % 2 ? '7px' : '0px'})`),
].join(',')})`

export function Struk({ data, hasil, status, tutup, lapor }: { data: DataHitung; hasil: HasilHitung; status: Status | null; tutup: () => void; lapor: (t: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [warna, setWarna] = useState<Warna>('merahmuda')
  const [tanggal] = useState(() => new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }))
  const [sibuk, setSibuk] = useState(false)
  const bisaBagi = typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([], 'a.png', { type: 'image/png' })] })
  const namaFile = `worthit-${data.nama.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'struk'}.png`

  async function buat(aksi: 'unduh' | 'bagi') {
    setSibuk(true)
    try {
      const gambar = await toBlob(ref.current!, { pixelRatio: 3, width: 360, height: 640, style: { transform: 'none' } })
      if (!gambar) throw new Error('kosong')
      if (aksi === 'unduh') { unduh(gambar, namaFile); lapor('Gambar tersimpan di folder unduhan') }
      else await navigator.share({ files: [new File([gambar], namaFile, { type: 'image/png' })] })
    } catch (e) {
      if ((e as Error).name !== 'AbortError') lapor('Gambar gagal dibuat. Coba tekan sekali lagi.')
    } finally { setSibuk(false) }
  }
  const { utama } = hasil
  return (
    <Dialog kelas="modal" judul="Struk buat dibagikan" tutup={tutup}>
      <div className="struk-tata">
        <div className="struk-bingkai">
          <div className={`story ${warna}`} ref={ref}>
            <div className="struk" style={{ clipPath: tepi }}>
              <p className="struk-merek">WorthIt Lab</p>
              <p className="struk-tanggal">{tanggal}</p>
              <p className="struk-nama">{data.nama.trim() || 'Tanpa nama'}</p>
              <hr />
              <p className="struk-label">{utama.label}</p>
              <p className="struk-angka">{utama.nilai === null ? utama.kosong : tampil(utama.nilai, utama.satuan)}</p>
              <hr />
              <dl>
                <div><dt>Beban per bulan</dt><dd>{rupiah(hasil.bebanBulanan)}</dd></div>
                {hasil.jamKerja !== null && data.mode !== 'jamKerja' && <div><dt>Setara kerja</dt><dd>{tampil(hasil.jamKerja, 'jam')}</dd></div>}
                {hasil.rincian.filter((x) => x.nilai !== null).slice(0, 2).map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{tampil(x.nilai!, x.satuan)}</dd></div>)}
              </dl>
              {status && <p className={`cap ${status}`}>{LABEL_STATUS[status]}</p>}
              <p className="struk-komentar">{komentar(data.mode, status, hasil)}</p>
            </div>
          </div>
        </div>
        <div className="struk-samping">
          <fieldset className="warna-struk"><legend>Warna kertas</legend>
            {(Object.keys(WARNA) as Warna[]).map((w) => (
              <label key={w}><input type="radio" name="warna" checked={w === warna} onChange={() => setWarna(w)} /><i className={w} />{WARNA[w]}</label>
            ))}
          </fieldset>
          <p className="bantuan">Ukurannya 1080 x 1920, pas buat status WhatsApp dan story Instagram.</p>
          <button className="tombol utama" disabled={sibuk} onClick={() => buat('unduh')}><Ikon nama="unduh" />{sibuk ? 'Membuat gambar' : 'Unduh PNG'}</button>
          {bisaBagi && <button className="tombol" disabled={sibuk} onClick={() => buat('bagi')}><Ikon nama="bagikan" />Bagikan langsung</button>}
        </div>
      </div>
    </Dialog>
  )
}
