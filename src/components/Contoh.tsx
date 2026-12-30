import type { EvaluationInput } from '../types/worthit'
import { PRESET } from '../data/preset'
import { gambarUntuk } from './gambar'
import { Piksel } from './Piksel'

const PENDEK: Record<string, string> = { gym: 'Gym', streaming: 'Nonton', kopi: 'Kopi', servis: 'Servis', sepatu: 'Sepatu', tws: 'TWS' }

/** Slot barang. Yang paling kiri buat barang pengguna sendiri. */
export function Contoh({ data, pilih, baru }: { data: EvaluationInput; pilih: (d: EvaluationInput) => void; baru: () => void }) {
  const kini = data.id.split('--')[0]
  return (
    <div className="kantong" role="group" aria-label="Pilih barang">
      <button type="button" className="kantong-slot" aria-pressed={kini === 'baru'} onClick={baru}><Piksel nama="tambah" ukuran={40} /><span>Barangku</span></button>
      {PRESET.map((p) => (
        <button type="button" key={p.id} className="kantong-slot" aria-label={`Contoh ${p.name}`} aria-pressed={p.id === kini} onClick={() => pilih(p)}><Piksel nama={gambarUntuk(p)} ukuran={40} /><span>{PENDEK[p.id] ?? p.name}</span></button>
      ))}
    </div>
  )
}
