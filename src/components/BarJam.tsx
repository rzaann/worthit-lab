import type { Profil } from '../data/tipe'
import { angka } from './format'

/** Satu kotak = satu hari kerja. Terisi sebanyak hari yang habis buat bayar ini. */
export function BarJam({ jam, profil, perBulan }: { jam: number | null; profil: Profil; perBulan: boolean }) {
  if (jam === null) return <div className="barjam"><p className="bantuan">Isi gaji atau uang saku dan jam kerja untuk melihat berapa hari kerja yang kepakai.</p></div>
  const jamSehari = profil.jamPerMinggu / 5
  const hari = jam / jamSehari
  const total = 22
  const teks = hari < 1 ? `${angka(jam)} jam kerja` : hari > total ? `${angka(hari / total)} bulan kerja` : `${angka(hari)} hari kerja`
  return (
    <div className="barjam">
      <p><strong>{teks}</strong> habis buat bayar ini{perBulan ? ' tiap bulan' : ''}</p>
      <div className="hari" role="img" aria-label={`${teks} dari 22 hari kerja sebulan`}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i}><i style={{ width: `${Math.max(0, Math.min(1, hari - i)) * 100}%` }} /></span>
        ))}
      </div>
      <p className="bantuan">Satu kotak = satu hari kerja, sebulan 22 kotak. Dihitung {angka(jamSehari)} jam sehari.</p>
    </div>
  )
}
