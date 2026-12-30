import { useRef } from 'react'
import type { EvaluationInput, IncomeProfile, ItemStatus } from '../types/worthit'
import { NAMA_STATUS, STATUS_UNTUK } from '../data/preset'
import { biayaBulanan, layanan } from '../data/sumber'
import { AngkaPutar } from './AngkaPutar'
import { Dialog } from './Dialog'
import { persen, rupiah, tanggal } from './format'
import { Ikon } from './Ikon'
import { Lencana } from './Lencana'
import { gambarUntuk } from './gambar'
import { Piksel } from './Piksel'

interface Props {
  items: EvaluationInput[]; profil: IncomeProfile | null; terhapus: EvaluationInput | null
  buka: (d: EvaluationInput) => void; ubahStatus: (id: string, s: ItemStatus) => void; hapus: (d: EvaluationInput) => void; urungkan: () => void
  isiProfil: () => void; tutup: () => void; ekspor: () => void; impor: (f: File) => void
}
export function Rak({ items, profil, terhapus, buka, ubahStatus, hapus, urungkan, isiProfil, tutup, ekspor, impor }: Props) {
  const berkas = useRef<HTMLInputElement>(null)
  const isi = items.map((data) => ({ data, hasil: layanan.evaluasi(data, profil) }))
  // Yang batal atau berhenti tidak ikut membebani.
  const total = isi.filter(({ data: d }) => d.status !== 'skipped' && d.status !== 'cancelled').reduce((n, r) => n + biayaBulanan(r.hasil), 0)
  const pemasukan = profil ? layanan.hitungUpah(profil).monthlyNetIncome : 0
  const porsi = pemasukan > 0 ? (total / pemasukan) * 100 : null
  return (
    <Dialog kelas="laci" judul="Rak pertimbangan" tutup={tutup}>
      <p>Total beban per bulan</p>
      <p className="rak-angka"><AngkaPutar teks={rupiah(total)} /></p>
      {porsi === null ? <button type="button" className="tautan" onClick={isiProfil}>Isi pemasukan buat lihat persentasenya</button> : (
        <>
          <div className={`rak-bar ${porsi > 100 ? 'lebih' : ''}`} aria-hidden="true"><i style={{ width: `${Math.min(100, porsi)}%` }} /></div>
          <p className="bantuan">{persen(porsi)} dari pemasukan sebulan.</p>
        </>
      )}
      {terhapus && <div className="urungkan" role="status"><span>{terhapus.name || 'Tanpa nama'} dihapus</span><button type="button" onClick={urungkan}>Urungkan</button></div>}
      {isi.length === 0 ? <p className="kosong">Rak masih kosong. Pilih barang, lalu tekan Simpan biar kelihatan total bebannya.</p> : (
        <ul className="rak-daftar">
          {isi.map(({ data: d, hasil }) => (
            <li key={d.id}>
              <button type="button" className="rak-item" onClick={() => buka(d)}>
                <Piksel nama={gambarUntuk(d)} ukuran={48} />
                <strong>{d.name || 'Tanpa nama'}</strong>
                <span>{rupiah(biayaBulanan(hasil))} per bulan</span>
                {d.status === 'waiting' && d.reviewDate && <span>Cek lagi {tanggal(d.reviewDate)}</span>}
                <Lencana verdict={hasil.verdict} />
              </button>
              <div className="rak-aksi">
                <select aria-label={`Status ${d.name || 'Tanpa nama'}`} value={d.status} onChange={(e) => ubahStatus(d.id, e.target.value as ItemStatus)}>
                  {STATUS_UNTUK[d.type].map((s) => <option key={s} value={s}>{NAMA_STATUS[s]}</option>)}
                </select>
                <button type="button" className="ikon-tombol" aria-label={`Hapus ${d.name || 'Tanpa nama'}`} onClick={() => hapus(d)}><Ikon nama="hapus" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {(layanan.ekspor || layanan.impor) && (
        <div className="aksi">
          {layanan.ekspor && <button type="button" className="tombol" onClick={ekspor}>Ekspor cadangan</button>}
          {layanan.impor && <><button type="button" className="tombol" onClick={() => berkas.current!.click()}>Impor cadangan</button>
            <input ref={berkas} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) impor(f); e.target.value = '' }} /></>}
        </div>
      )}
    </Dialog>
  )
}
