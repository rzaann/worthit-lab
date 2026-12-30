import { useRef, type ReactNode } from 'react'
import type { EvaluationInput, EvaluationResult, IncomeProfile, ItemStatus } from '../types/worthit'
import { HARGA_BALOK, kenyataan, sisaHari, uangSelamat, type Catatan, type SemuaCatatan } from '../data/kebiasaan'
import { NAMA_STATUS, STATUS_UNTUK } from '../data/preset'
import { biayaBulanan, layanan } from '../data/sumber'
import { AngkaPutar } from './AngkaPutar'
import { Dialog } from './Dialog'
import { angka, persen, rupiah, rupiahMuat, tanggal } from './format'
import { Ikon } from './Ikon'
import { Lencana } from './Lencana'
import { gambarUntuk } from './gambar'
import { Piksel } from './Piksel'

interface Props {
  items: EvaluationInput[]; profil: IncomeProfile | null; catatan: SemuaCatatan; terhapus: EvaluationInput | null
  buka: (d: EvaluationInput) => void; ubahStatus: (d: EvaluationInput, s: ItemStatus) => void; pakai: (id: string, tambah: boolean) => void
  hapus: (d: EvaluationInput) => void; urungkan: () => void
  isiProfil: () => void; tutup: () => void; ekspor: () => void; impor: (f: File) => void
}

function Peti({ data: d, ubahStatus }: { data: EvaluationInput; ubahStatus: Props['ubahStatus'] }) {
  const sisa = sisaHari(d), kebuka = sisa <= 0, nama = d.name || 'Tanpa nama'
  return (
    <div className="peti" data-buka={kebuka}>
      <Piksel nama={kebuka ? 'petiBuka' : 'peti'} ukuran={44} />
      <p>{kebuka ? <b>Masih pengin?</b> : <><b>{sisa === 1 ? 'Kebuka besok' : `Kebuka ${sisa} hari lagi`}</b><small>Cek lagi {tanggal(d.reviewDate!)}</small></>}</p>
      <div className="peti-aksi">
        {kebuka && <button type="button" className="tombol" data-suara="simpan" aria-label={`Masih pengin ${nama}`} onClick={() => ubahStatus(d, d.type === 'one_time' ? 'bought' : 'active')}>{d.type === 'one_time' ? 'Masih, beli' : 'Masih, ambil'}</button>}
        <button type="button" className="tombol rumput" data-suara="balok" aria-label={`Batalkan ${nama}`} onClick={() => ubahStatus(d, 'skipped')}>{kebuka ? 'Nggak, batal' : 'Batalin aja'}</button>
      </div>
    </div>
  )
}

function Kepakai({ data: d, hasil, catatan, pakai }: { data: EvaluationInput; hasil: EvaluationResult; catatan?: Catatan; pakai: Props['pakai'] }) {
  const k = kenyataan(d, hasil, catatan), nama = d.name || 'Tanpa nama', bulanan = d.type === 'subscription'
  return (
    <div className="kepakai">
      <p className="kepakai-angka">{k.biaya === null ? 'Belum kepakai' : <><b><AngkaPutar teks={rupiahMuat(k.biaya)} /></b> tiap pakai</>}</p>
      <div className="kepakai-bar" aria-hidden="true"><i style={{ width: `${k.target > 0 ? Math.min(100, (k.kali / k.target) * 100) : 0}%` }} /></div>
      <p><span>Dipakai {angka(k.kali)} dari {angka(k.target)} kali{bulanan ? ' bulan ini' : ''}.</span>{k.rencana !== null && <span> Niatnya {rupiahMuat(k.rencana)} tiap pakai.</span>}</p>
      {k.kurang > 0 ? <p className="kepakai-kurang">Ketinggalan {angka(k.kurang)} kali dari niatmu.</p> : k.kali > 0 && <p className="kepakai-pas">Sesuai niat. Lanjut terus.</p>}
      <div className="peti-aksi">
        <button type="button" className="tombol rumput" data-suara="pakai" aria-label={`Tambah satu pakai ${nama}`} onClick={() => pakai(d.id, true)}>+1 pakai</button>
        {k.kali > 0 && <button type="button" className="tautan" aria-label={`Kurangi satu pakai ${nama}`} onClick={() => pakai(d.id, false)}>Salah pencet</button>}
      </div>
    </div>
  )
}

export function Rak({ items, profil, catatan, terhapus, buka, ubahStatus, pakai, hapus, urungkan, isiProfil, tutup, ekspor, impor }: Props) {
  const berkas = useRef<HTMLInputElement>(null)
  const isi = items.map((data) => ({ data, hasil: layanan.evaluasi(data, profil) }))
  // Yang batal atau berhenti tidak ikut membebani.
  const total = isi.filter(({ data: d }) => d.status !== 'skipped' && d.status !== 'cancelled').reduce((n, r) => n + biayaBulanan(r.hasil), 0)
  const pemasukan = profil ? layanan.hitungUpah(profil).monthlyNetIncome : 0
  const porsi = pemasukan > 0 ? (total / pemasukan) * 100 : null
  const bagian: { judul: string; status: ItemStatus[]; isi: (d: EvaluationInput, h: EvaluationResult) => ReactNode }[] = [
    { judul: 'Peti masa tunggu', status: ['waiting', 'draft'], isi: (d) => <Peti data={d} ubahStatus={ubahStatus} /> },
    { judul: 'Beneran kepakai nggak?', status: ['bought', 'active'], isi: (d, h) => <Kepakai data={d} hasil={h} catatan={catatan[d.id]} pakai={pakai} /> },
    { judul: 'Batal, jadi balok', status: ['skipped', 'cancelled'], isi: (d, h) => { const u = uangSelamat(d, h, catatan[d.id]); return <p className="selamat">{rupiahMuat(u)} selamat, jadi {Math.floor(u / HARGA_BALOK + 1e-9).toLocaleString('id-ID')} balok.</p> } },
  ]
  return (
    <Dialog kelas="laci" judul="Rak" tutup={tutup}>
      <p>Total beban per bulan</p>
      <p className="rak-angka"><AngkaPutar teks={rupiah(total)} /></p>
      {porsi === null ? <button type="button" className="tautan" onClick={isiProfil}>Isi pemasukan buat lihat persentasenya</button> : (
        <>
          <div className={`rak-bar ${porsi > 100 ? 'lebih' : ''}`} aria-hidden="true"><i style={{ width: `${Math.min(100, porsi)}%` }} /></div>
          <p className="bantuan">{persen(porsi)} dari pemasukan sebulan.</p>
        </>
      )}
      {terhapus && <div className="urungkan" role="status"><span>{terhapus.name || 'Tanpa nama'} dihapus</span><button type="button" onClick={urungkan}>Urungkan</button></div>}
      {isi.length === 0 && <p className="kosong">Rak masih kosong. Pilih barang, lalu tekan Simpan. Barangnya masuk peti sampai masa tunggunya habis.</p>}
      {bagian.map((b) => {
        const daftar = isi.filter(({ data }) => b.status.includes(data.status))
        return daftar.length > 0 && (
          <section key={b.judul} className="rak-bagian" aria-label={b.judul}>
            <h3>{b.judul}</h3>
            <ul className="rak-daftar">
              {daftar.map(({ data: d, hasil }) => (
                <li key={d.id}>
                  <button type="button" className="rak-item" onClick={() => buka(d)}>
                    <Piksel nama={gambarUntuk(d)} ukuran={48} />
                    <strong>{d.name || 'Tanpa nama'}</strong>
                    <span>{rupiah(biayaBulanan(hasil))} per bulan</span>
                    <Lencana verdict={hasil.verdict} />
                  </button>
                  {b.isi(d, hasil)}
                  <div className="rak-aksi">
                    <select aria-label={`Status ${d.name || 'Tanpa nama'}`} value={d.status} onChange={(e) => ubahStatus(d, e.target.value as ItemStatus)}>
                      {(STATUS_UNTUK[d.type].includes(d.status) ? STATUS_UNTUK[d.type] : [d.status, ...STATUS_UNTUK[d.type]]).map((s) => <option key={s} value={s}>{NAMA_STATUS[s]}</option>)}
                    </select>
                    <button type="button" className="ikon-tombol" aria-label={`Hapus ${d.name || 'Tanpa nama'}`} onClick={() => hapus(d)}><Ikon nama="hapus" /></button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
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
