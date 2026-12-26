import { useState } from 'react'
import type { IncomeMode, IncomeProfile } from '../types/worthit'
import { PROFIL_CONTOH, type Kolom } from '../data/preset'
import { PAKAI_DUMMY, layanan } from '../data/sumber'
import { Dialog } from './Dialog'
import { rupiah } from './format'
import { KolomInput } from './KolomInput'
import { Pilihan } from './Pilihan'

const MODE: Record<IncomeMode, string> = { monthly: 'Gaji bulanan', allowance: 'Uang saku', hourly: 'Upah per jam' }
const NOMINAL: Record<IncomeMode, Kolom> = {
  monthly: { label: 'Gaji bersih sebulan', jenis: 'rupiah', min: 0, max: 20000000, langkah: 100000 },
  allowance: { label: 'Uang saku sebulan', jenis: 'rupiah', min: 0, max: 10000000, langkah: 50000 },
  hourly: { label: 'Upah per jam', jenis: 'rupiah', min: 0, max: 500000, langkah: 1000 },
}

interface Props { profil: IncomeProfile | null; simpan: (p: IncomeProfile | null) => void; tutup: () => void }
export function Profil({ profil, simpan, tutup }: Props) {
  const [p, setP] = useState(profil ?? PROFIL_CONTOH)
  const upah = layanan.hitungUpah(p)
  const kuliah = p.mode === 'allowance'
  return (
    <Dialog kelas="modal kecil" judul="Pemasukan kamu" tutup={tutup}>
      <form className="profil" onSubmit={(e) => { e.preventDefault(); simpan({ ...p, updatedAt: new Date().toISOString() }) }}>
        <p className="bantuan">Dipakai buat mengubah harga jadi jam kerja. Datanya tetap di perangkatmu.</p>
        <Pilihan label="Jenis pemasukan" tampilLabel={false} opsi={MODE} nilai={p.mode} ubah={(mode) => setP({ ...p, mode, netAmount: mode === 'hourly' ? 25000 : p.mode === 'hourly' ? PROFIL_CONTOH.netAmount : p.netAmount })} />
        <KolomInput key={p.mode} kolom={NOMINAL[p.mode]} nilai={p.netAmount} ubah={(netAmount) => setP({ ...p, netAmount })} />
        <KolomInput kolom={{ label: kuliah ? 'Jam kuliah atau belajar seminggu' : 'Jam kerja seminggu', jenis: 'angka', satuan: 'jam', min: 0, max: 80, langkah: 1 }} nilai={p.workHoursPerWeek} ubah={(workHoursPerWeek) => setP({ ...p, workHoursPerWeek })} />
        <KolomInput kolom={{ label: 'Jam di jalan seminggu', jenis: 'angka', satuan: 'jam', min: 0, max: 40, langkah: 1 }} nilai={p.commuteHoursPerWeek} ubah={(commuteHoursPerWeek) => setP({ ...p, commuteHoursPerWeek })} />
        <KolomInput kolom={{ label: kuliah ? 'Ongkos kuliah sebulan' : 'Ongkos kerja sebulan', jenis: 'rupiah', min: 0, max: 5000000, langkah: 25000, bantuan: 'Transport, parkir, makan siang di luar.' }} nilai={p.monthlyWorkCost} ubah={(monthlyWorkCost) => setP({ ...p, monthlyWorkCost })} />
        <p className="upah">{upah.effectiveHourlyWage === null
          ? upah.status === 'non_positive_wage' ? 'Ongkosnya lebih besar dari pemasukan. Cek lagi angkanya.' : 'Isi jam kerja dulu supaya bisa dihitung.'
          : <>Sejam kamu bernilai <strong>{rupiah(upah.effectiveHourlyWage)}</strong>{PAKAI_DUMMY && ' (angka contoh)'}</>}</p>
        <div className="aksi">
          <button className="tombol utama">Simpan pemasukan</button>
          {profil && <button type="button" className="tombol" onClick={() => simpan(null)}>Hapus</button>}
        </div>
      </form>
    </Dialog>
  )
}
