import type { CSSProperties } from 'react'
import type { EvaluationInput, IncomeProfile } from '../types/worthit'
import { HARGA_BALOK, uangSelamat, type SemuaCatatan } from '../data/kebiasaan'
import { layanan } from '../data/sumber'
import { AngkaPutar } from './AngkaPutar'
import { angka, rupiah, rupiahMuat } from './format'
import { BALOK_RUMAH, WARNA_RUMAH, gambarUntuk } from './gambar'
import { Piksel } from './Piksel'

const PENUH = BALOK_RUMAH.length
const MAKS_TETANGGA = 5
const Bangunan = ({ balok, kelas }: { balok: number; kelas: string }) => (
  <svg className={kelas} viewBox="0 0 16 10" shapeRendering="crispEdges" aria-hidden="true">
    {BALOK_RUMAH.map(({ x, y, h }, i) => <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={i < balok ? WARNA_RUMAH[h] : undefined} className={i < balok ? 'jadi' : 'rencana'} style={{ '--ke': i } as CSSProperties} />)}
  </svg>
)

/** Uang dari barang yang batal dibeli, dijadikan balok rumah. */
export function Rumah({ items, profil, catatan, mulai }: { items: EvaluationInput[]; profil: IncomeProfile | null; catatan: SemuaCatatan; mulai: () => void }) {
  const isi = items.map((d) => ({ d, uang: uangSelamat(d, layanan.evaluasi(d, profil), catatan[d.id]) })).filter((x) => x.uang > 0).sort((a, b) => b.uang - a.uang)
  const total = isi.reduce((n, x) => n + x.uang, 0)
  const balok = Math.floor(total / HARGA_BALOK + 1e-9)
  // Rumah yang pas penuh tetap ditampilkan penuh, bukan langsung jadi tanah kosong.
  const selesai = balok > 0 && balok % PENUH === 0 ? balok / PENUH - 1 : Math.floor(balok / PENUH)
  const kini = balok - selesai * PENUH
  return (
    <div className="layar-rumah">
      <section className="pemandangan desa" aria-label="Rumah dari uang selamat">
        <i className="matahari" aria-hidden="true" />
        <div className="desa-teks" aria-live="polite">
          <h1>{total > 0 ? 'Kamu udah nyelametin' : 'Rumahmu belum mulai dibangun'}</h1>
          {total > 0 && <p className="desa-angka"><AngkaPutar teks={rupiahMuat(total)} /></p>}
          <p>{total === 0 ? `Tiap ${rupiah(HARGA_BALOK)} dari barang yang batal kamu beli jadi satu balok.`
            : kini === PENUH ? `Rumah ke-${selesai + 1} udah jadi. Balok berikutnya mulai rumah baru.`
              : `${angka(balok)} balok terkumpul. Kurang ${PENUH - kini} balok lagi sampai rumah ke-${selesai + 1} jadi.`}</p>
        </div>
        <div className="desa-tanah">
          {selesai > 0 && <div className="tetangga" role="img" aria-label={`${selesai} rumah sudah jadi`}>{Array.from({ length: Math.min(selesai, MAKS_TETANGGA) }, (_, i) => <Bangunan key={i} balok={PENUH} kelas="rumah-kecil" />)}{selesai > MAKS_TETANGGA && <span>+{selesai - MAKS_TETANGGA}</span>}</div>}
          <Bangunan balok={kini} kelas="rumah" />
        </div>
      </section>
      <div className="tanah">
        <section className="papan" aria-label="Asal baloknya">
          <h2>Asal baloknya</h2>
          {isi.length === 0 ? (
            <div className="rumah-kosong"><p>Simpan barang yang bikin kamu ragu. Kalau setelah masa tunggu ternyata nggak jadi beli, tekan <b>Nggak, batal</b> di Rak. Uangnya langsung jadi balok di sini.</p>
              <button type="button" className="tombol rumput" onClick={mulai}>Hitung barang</button></div>
          ) : (
            <ul className="asal">{isi.map(({ d, uang }) => (
              <li key={d.id} className="slot"><Piksel nama={gambarUntuk(d)} ukuran={48} /><p><b>{d.name.trim() || 'Tanpa nama'}</b><span>{d.status === 'cancelled' ? 'Langganannya udah berhenti' : d.type === 'subscription' ? 'Langganan yang nggak jadi' : 'Batal dibeli'}</span></p><p><b>{rupiahMuat(uang)}</b><span>{Math.floor(uang / HARGA_BALOK + 1e-9).toLocaleString('id-ID')} balok</span></p></li>
            ))}</ul>
          )}
          {isi.some(({ d }) => d.type === 'subscription') && <p className="bantuan">Langganan yang batal nambah balok tiap bulan, karena tiap bulan uangnya nggak keluar.</p>}
        </section>
      </div>
    </div>
  )
}
