import { toBlob } from 'html-to-image'
import { useRef, useState } from 'react'
import type { EvaluationInput, EvaluationResult } from '../types/worthit'
import { KOMENTAR, LABEL_VERDICT } from '../data/komentar'
import { biayaBulanan } from '../data/sumber'
import { angka, rupiah } from './format'
import { unduh } from './unduh'
import { Dialog } from './Dialog'
import { Ikon } from './Ikon'
import { gambarUntuk } from './gambar'
import { Piksel } from './Piksel'

const WARNA = { putih: 'Putih', hijau: 'Hijau muda', kuning: 'Kuning' }
type Warna = keyof typeof WARNA
const gigi = 18
// Tepi bergerigi seperti kertas struk yang disobek.
const tepi = `polygon(${[
  ...Array.from({ length: gigi * 2 + 1 }, (_, i) => `${(i / (gigi * 2)) * 100}% ${i % 2 ? '7px' : '0px'}`),
  ...Array.from({ length: gigi * 2 + 1 }, (_, i) => `${100 - (i / (gigi * 2)) * 100}% calc(100% - ${i % 2 ? '7px' : '0px'})`),
].join(',')})`

export function Struk({ data, hasil, tutup, lapor }: { data: EvaluationInput; hasil: EvaluationResult; tutup: () => void; lapor: (t: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [warna, setWarna] = useState<Warna>('putih')
  const [tanggal] = useState(() => new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }))
  const [sibuk, setSibuk] = useState(false)
  const bisaBagi = typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File([], 'a.png', { type: 'image/png' })] })
  const namaFile = `worthit-${data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'struk'}.png`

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
  const jam = data.type === 'subscription' ? hasil.effectiveWorkTime.hours : hasil.upfrontWorkTime.hours
  return (
    <Dialog kelas="modal" judul="Struk buat dibagikan" tutup={tutup}>
      <div className="struk-tata">
        <div className="struk-bingkai">
          <div className={`story ${warna}`} ref={ref}>
            <div className="struk" style={{ clipPath: tepi }}>
              <p className="struk-merek">WorthIt Lab</p>
              <p className="struk-tanggal">{tanggal}</p>
              <Piksel nama={gambarUntuk(data)} ukuran={48} />
              <p className="struk-nama">{data.name.trim() || 'Tanpa nama'}</p>
              <hr />
              <p className="struk-label">Biaya tiap kali pakai</p>
              <p className="struk-angka">{hasil.headlineCost === null ? 'Belum kepakai' : rupiah(hasil.headlineCost)}</p>
              <hr />
              <dl>
                <div><dt>{data.type === 'one_time' ? 'Harga beli' : 'Sekali bayar'}</dt><dd>{rupiah(data.type === 'one_time' ? data.price : data.pricePerCycle)}</dd></div>
                <div><dt>Biaya per bulan</dt><dd>{rupiah(biayaBulanan(hasil))}</dd></div>
                {jam !== null && <div><dt>Setara kerja{data.type === 'subscription' && ' tiap bulan'}</dt><dd>{angka(jam)} jam</dd></div>}
                <div><dt>Skor</dt><dd>{Math.round(hasil.score)}/100</dd></div>
              </dl>
              <p className={`cap ${hasil.verdict}`}>{LABEL_VERDICT[hasil.verdict]}</p>
              <p className="struk-komentar">{KOMENTAR[hasil.verdict]}</p>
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
          <button className="tombol rumput" disabled={sibuk} onClick={() => buat('unduh')}><Ikon nama="unduh" />{sibuk ? 'Membuat gambar' : 'Unduh PNG'}</button>
          {bisaBagi && <button className="tombol" disabled={sibuk} onClick={() => buat('bagi')}><Ikon nama="bagikan" />Bagikan langsung</button>}
        </div>
      </div>
    </Dialog>
  )
}
