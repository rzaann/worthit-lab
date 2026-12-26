import { useRef } from 'react'
import type { Ambang, DataHitung, ItemRak, Profil } from '../data/tipe'
import { persen, rupiah, statusDari } from './format'
import { layanan } from '../data/sumber'
import { AngkaPutar } from './AngkaPutar'
import { Dialog } from './Dialog'
import { Ikon } from './Ikon'
import { KolomInput } from './KolomInput'
import { Lencana } from './Lencana'

interface Props {
  rak: ItemRak[]; profil: Profil; ambang: Ambang; terhapus: ItemRak | null
  ubahProfil: (p: Profil) => void; buka: (d: DataHitung) => void; hapus: (i: ItemRak) => void; urungkan: () => void
  tutup: () => void; ekspor: () => void; impor: (f: File) => void
}
export function Rak({ rak, profil, ambang, terhapus, ubahProfil, buka, hapus, urungkan, tutup, ekspor, impor }: Props) {
  const berkas = useRef<HTMLInputElement>(null)
  const isi = rak.map((r) => ({ ...r, hasil: layanan.hitung(r.data, profil) }))
  const total = isi.reduce((n, r) => n + r.hasil.bebanBulanan, 0)
  const porsi = profil.jatah > 0 ? (total / profil.jatah) * 100 : null
  const lebih = porsi !== null && porsi > 100
  return (
    <Dialog kelas="laci" judul="Rak pertimbangan" tutup={tutup}>
      <div className="rak-total">
        <p>Total beban per bulan</p>
        <p className="rak-angka"><AngkaPutar teks={rupiah(total)} /></p>
        <div className={`rak-bar ${lebih ? 'lebih' : ''}`} aria-hidden="true"><i style={{ width: `${Math.min(100, porsi ?? 0)}%` }} /></div>
        <p className="bantuan">{porsi === null ? 'Isi jatah bulanan untuk melihat persentasenya.'
          : lebih ? `${persen(porsi)} dari jatah. Kelebihan ${rupiah(total - profil.jatah)}.` : `${persen(porsi)} dari jatah. Sisa ${rupiah(profil.jatah - total)}.`}</p>
        <KolomInput kolom={{ label: 'Jatah bulanan kamu', jenis: 'rupiah', min: 0, max: 5000000, langkah: 50000 }} nilai={profil.jatah} ubah={(jatah) => ubahProfil({ ...profil, jatah })} />
      </div>
      {terhapus && <div className="urungkan" role="status"><span>{terhapus.data.nama || 'Tanpa nama'} dihapus</span><button onClick={urungkan}>Urungkan</button></div>}
      {isi.length === 0 ? <p className="kosong">Rak masih kosong. Hitung sesuatu, lalu tekan "Simpan ke rak" biar kelihatan total bebannya.</p> : (
        <ul className="rak-daftar">
          {isi.map((r) => (
            <li key={r.id}>
              <button className="rak-item" onClick={() => buka(r.data)}>
                <strong>{r.data.nama || 'Tanpa nama'}</strong>
                <span>{rupiah(r.hasil.bebanBulanan)} per bulan</span>
                <Lencana status={statusDari(r.hasil.rasioPersen, r.data.mode, ambang)} />
              </button>
              <button className="ikon-tombol" aria-label={`Hapus ${r.data.nama || 'Tanpa nama'}`} onClick={() => hapus(r)}><Ikon nama="hapus" /></button>
            </li>
          ))}
        </ul>
      )}
      {(layanan.ekspor || layanan.impor) && (
        <div className="aksi">
          {layanan.ekspor && <button className="tombol" onClick={ekspor}>Ekspor cadangan</button>}
          {layanan.impor && <><button className="tombol" onClick={() => berkas.current!.click()}>Impor cadangan</button>
            <input ref={berkas} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) impor(f); e.target.value = '' }} /></>}
        </div>
      )}
    </Dialog>
  )
}
