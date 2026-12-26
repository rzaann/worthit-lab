import type { WorkTimeEquivalent } from '../types/worthit'
import { angka, persen } from './format'

const HARI_SEBULAN = 22
interface Props { waktu: WorkTimeEquivalent; perBulan: boolean; isiProfil: () => void }

/** Satu kotak = satu hari kerja. Terisi sebanyak hari yang habis buat bayar ini. */
export function BarJam({ waktu, perBulan, isiProfil }: Props) {
  if (waktu.hours === null || waktu.workDays === null) return (
    <div className="barjam ajakan">
      <p>{waktu.status === 'non_positive_wage' ? 'Biaya kerjamu lebih besar dari pemasukan, jadi jam kerjanya belum bisa dihitung.' : 'Mau tahu ini setara berapa jam kerja?'}</p>
      <button type="button" className="tombol" onClick={isiProfil}>{waktu.status === 'non_positive_wage' ? 'Cek profil' : 'Isi pemasukan'}</button>
    </div>
  )
  const { hours, workDays: hari } = waktu
  const teks = hari < 1 ? `${angka(hours)} jam kerja` : hari > HARI_SEBULAN ? `${angka(hari / HARI_SEBULAN)} bulan kerja` : `${angka(hari)} hari kerja`
  return (
    <div className="barjam">
      <p><strong>{teks}</strong> habis buat bayar ini{perBulan ? ' tiap bulan' : ''}</p>
      <div className="hari" role="img" aria-label={`${teks} dari ${HARI_SEBULAN} hari kerja sebulan`}>
        {Array.from({ length: HARI_SEBULAN }, (_, i) => <span key={i}><i style={{ width: `${Math.max(0, Math.min(1, hari - i)) * 100}%` }} /></span>)}
      </div>
      <p className="bantuan">Satu kotak = satu hari kerja.{waktu.percentOfMonthlyIncome !== null && ` Ini ${persen(waktu.percentOfMonthlyIncome)} dari pemasukan sebulan.`}</p>
    </div>
  )
}
