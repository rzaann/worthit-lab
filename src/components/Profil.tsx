import { useRef, useState } from 'react'
import type { IncomeMode, IncomeProfile } from '../types/worthit'
import { PROFIL_CONTOH, type Kolom } from '../data/preset'
import { layanan } from '../data/sumber'
import { AngkaPutar } from './AngkaPutar'
import { Dialog } from './Dialog'
import { rupiah } from './format'
import { kurangiGerak } from './gerak'
import { JADWAL_AWAL, hitungJadwal, muatJadwal, simpanJadwal } from './jadwal'
import { KartuAbsen } from './KartuAbsen'
import { KolomInput } from './KolomInput'
import { Pilihan } from './Pilihan'

const MODE: Record<IncomeMode, string> = { monthly: 'Gaji bulanan', allowance: 'Uang saku', hourly: 'Upah per jam' }
const NOMINAL: Record<IncomeMode, Kolom> = {
  monthly: { label: 'Gaji bersih sebulan', jenis: 'rupiah', min: 0, max: 20000000, langkah: 100000 },
  allowance: { label: 'Uang saku sebulan', jenis: 'rupiah', min: 0, max: 10000000, langkah: 50000 },
  hourly: { label: 'Upah per jam', jenis: 'rupiah', min: 0, max: 500000, langkah: 1000 },
}
const jam = (label: string, max: number): Kolom => ({ label, jenis: 'angka', satuan: 'jam', min: 0, max, langkah: 0.5 })

interface Props { profil: IncomeProfile | null; simpan: (p: IncomeProfile | null) => void; tutup: () => void }
export function Profil({ profil, simpan, tutup }: Props) {
  const [awal] = useState(() => muatJadwal(profil))
  const [p, setP] = useState(profil ?? PROFIL_CONTOH)
  const [jadwal, setJadwal] = useState(awal ?? JADWAL_AWAL)
  const [tetap, setTetap] = useState(awal !== null)
  const refForm = useRef<HTMLFormElement>(null)

  const h = hitungJadwal(jadwal)
  const isi: IncomeProfile = tetap ? { ...p, workHoursPerWeek: h.kerja, commuteHoursPerWeek: h.jalan } : p
  const upah = layanan.hitungUpah(isi)
  const kuliah = p.mode === 'allowance'

  async function kirim() {
    simpanJadwal(tetap ? jadwal : null)
    // Kartu masuk ke mesin ceklok, lalu keluar lagi.
    if (!kurangiGerak()) await refForm.current?.animate([{ transform: 'none' }, { transform: 'translateY(16px)', offset: 0.35 }, { transform: 'none' }], { duration: 260, easing: 'ease-in-out' }).finished.catch(() => undefined)
    simpan({ ...isi, updatedAt: new Date().toISOString() })
  }

  return (
    <Dialog kelas="modal lebar" judul="Pemasukan kamu" tutup={tutup}>
      <form ref={refForm} className="profil" onSubmit={(e) => { e.preventDefault(); void kirim() }}>
        <p className="bantuan">Biar harga barang bisa kelihatan setara berapa jam kerjamu. Datanya cuma ada di perangkat ini.</p>
        <Pilihan label="Jenis pemasukan" tampilLabel={false} besar opsi={MODE} nilai={p.mode} ubah={(mode) => setP({ ...p, mode, netAmount: mode === 'hourly' ? 25000 : p.mode === 'hourly' ? PROFIL_CONTOH.netAmount : p.netAmount })} />
        <div className="profil-tata">
          <div className="profil-uang">
            <div className="nominal"><KolomInput key={p.mode} kolom={NOMINAL[p.mode]} nilai={p.netAmount} ubah={(netAmount) => setP({ ...p, netAmount })} /></div>
            <KolomInput kolom={{ label: kuliah ? 'Ongkos kuliah sebulan' : 'Ongkos kerja sebulan', jenis: 'rupiah', min: 0, max: 5000000, langkah: 25000, bantuan: 'Transport, parkir, makan siang di luar.' }} nilai={p.monthlyWorkCost} ubah={(monthlyWorkCost) => setP({ ...p, monthlyWorkCost })} />
            <div className="upah slot tua" aria-live="polite">
              {upah.effectiveHourlyWage === null ? (
                <p>{upah.status === 'non_positive_wage' ? 'Ongkosnya lebih besar dari pemasukan. Cek lagi angkanya.' : 'Isi jam kerjanya dulu supaya bisa dihitung.'}</p>
              ) : (
                <>
                  <p>Sejam kamu bernilai</p>
                  <p className="upah-angka"><AngkaPutar teks={rupiah(upah.effectiveHourlyWage)} /></p>
                  {upah.nominalHourlyWage !== null && Math.round(upah.nominalHourlyWage) > Math.round(upah.effectiveHourlyWage) && (
                    <p className="bantuan">Di atas kertas {rupiah(upah.nominalHourlyWage)}, tapi kepotong ongkos dan waktu di jalan.</p>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="profil-jam">
            {tetap ? <KartuAbsen jadwal={jadwal} kuliah={kuliah} ubah={setJadwal} /> : (
              <div className="absen">
                <KolomInput kolom={jam(kuliah ? 'Jam kuliah atau belajar seminggu' : 'Jam kerja seminggu', 80)} nilai={p.workHoursPerWeek} ubah={(workHoursPerWeek) => setP({ ...p, workHoursPerWeek })} />
                <KolomInput kolom={jam('Jam di jalan seminggu', 40)} nilai={p.commuteHoursPerWeek} ubah={(commuteHoursPerWeek) => setP({ ...p, commuteHoursPerWeek })} />
              </div>
            )}
          </div>
        </div>
        <div className="aksi profil-kaki">
          <button className="tombol rumput">Simpan pemasukan</button>
          {profil && <button type="button" className="tombol" onClick={() => { simpanJadwal(null); simpan(null) }}>Hapus</button>}
          <button type="button" className="tautan" onClick={() => { if (tetap) setP(isi); setTetap(!tetap) }}>{tetap ? 'Jamku nggak tetap, isi total seminggu aja' : 'Pilih jam masuk dan pulang aja'}</button>
        </div>
      </form>
    </Dialog>
  )
}
