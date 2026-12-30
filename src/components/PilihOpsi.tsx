import { useState } from 'react'
import { KELOMPOK } from '../data/kebutuhan'
import { barangBaru } from '../data/preset'
import type { BillingCycle, EvaluationInput, EvaluationType } from '../types/worthit'
import { Dialog } from './Dialog'
import { rupiahMuat } from './format'
import { gambarUntuk } from './gambar'
import { Piksel } from './Piksel'

const PER: Record<BillingCycle, string> = { weekly: 'per minggu', monthly: 'per bulan', quarterly: 'per 3 bulan', yearly: 'per tahun' }
const harga = (d: EvaluationInput) => d.type === 'one_time' ? `${rupiahMuat(d.price)} sekali beli` : `${rupiahMuat(d.pricePerCycle)} ${PER[d.billingCycle]}`
const polos = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

interface Props { judul: string; kini: string; aktif: EvaluationInput; items: EvaluationInput[]; pilih: (id: string) => void; buat: (d: EvaluationInput) => void; tutup: () => void }
/** Daftar pilihan yang bisa dicari. Yang tidak ada di daftar bisa ditulis sendiri. */
export function PilihOpsi({ judul, kini, aktif, items, pilih, buat, tutup }: Props) {
  const [cari, setCari] = useState('')
  const [saring, setSaring] = useState<string | null>(null)
  const kata = polos(cari).split(' ').filter(Boolean)
  const punyaku = { nama: 'Punyaku', kata: 'rak barangku', isi: [{ id: 'aktif', data: aktif }, ...items.map((data) => ({ id: data.id, data }))] }
  const semua = [punyaku, ...KELOMPOK.map((k) => ({ nama: k.nama, kata: k.kata, isi: k.isi.map(({ data }) => ({ id: data.id, data })) }))]
  const cocok = (teks: string) => { const t = ` ${polos(teks)}`; return kata.every((k) => t.includes(` ${k}`)) }
  // Waktu mencari, semua kelompok ikut dicari supaya tidak ada yang kelewat.
  const tampil = kata.length === 0 ? semua.filter((k) => saring === null || k.nama === saring)
    : semua.map((k) => ({ ...k, isi: cocok(`${k.nama} ${k.kata}`) ? k.isi : k.isi.filter((x) => cocok(`${x.data.name} ${k.nama} ${k.kata}`)) })).filter((k) => k.isi.length > 0)
  const nama = cari.trim().slice(0, 60)
  const tulis = (type: EvaluationType) => buat({ ...barangBaru(type), id: `buatan-${Date.now()}`, name: nama || 'Barang lain' })
  return (
    <Dialog kelas="modal opsi" judul={judul} tutup={tutup}>
      <div className="opsi-atas">
        <input type="search" className="opsi-cari" aria-label="Cari kebutuhan" placeholder="Cari kebutuhanmu" autoComplete="off" value={cari} onChange={(e) => setCari(e.target.value)} />
        <div className="opsi-saring" role="group" aria-label="Kelompok kebutuhan">
          {[null, ...semua.map((k) => k.nama)].map((k) => <button type="button" key={k ?? 'semua'} className="chip" aria-pressed={kata.length === 0 && saring === k} onClick={() => { setSaring(k); setCari('') }}>{k ?? 'Semua'}</button>)}
        </div>
      </div>
      {tampil.map((k) => (
        <section key={k.nama} className="opsi-kelompok" aria-label={k.nama}>
          <h3>{k.nama}</h3>
          <ul>{k.isi.map(({ id, data }) => (
            <li key={id}><button type="button" className="slot opsi-isi" aria-pressed={id === kini} onClick={() => pilih(id)}>
              <Piksel nama={gambarUntuk(data)} ukuran={36} /><span><b>{data.name.trim() || 'Barangku'}{id === 'aktif' && ' (lagi dihitung)'}</b><small>{harga(data)}</small></span>
            </button></li>
          ))}</ul>
        </section>
      ))}
      <div className="slot opsi-buat">
        <p>{tampil.length === 0 ? `"${nama}" belum ada di daftar.` : 'Nggak ada yang cocok?'} {nama ? `Pakai "${nama}" dan isi harganya sendiri.` : 'Bikin sendiri, nanti harganya kamu isi.'}</p>
        <div className="aksi"><button type="button" className="tombol" onClick={() => tulis('one_time')}>Beli sekali</button><button type="button" className="tombol" onClick={() => tulis('subscription')}>Bayar rutin</button></div>
      </div>
    </Dialog>
  )
}
