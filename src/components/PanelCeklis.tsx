import { useId, useState } from 'react'
import type { ImpulseChecklist } from '../types/worthit'
import { Ceklis } from './Ceklis'

export function PanelCeklis({ awal, ubah }: { awal: ImpulseChecklist | null; ubah: (c: ImpulseChecklist | null) => void }) {
  const [buka, setBuka] = useState(false)
  const id = useId()
  return (
    <section className="panel-ceklis slot" aria-label="Ceklis impulsif">
      <div className="panel-atas">
        <div><h3>Impulsif nggak, ya?</h3><p className="bantuan">{awal ? 'Jawabanmu sudah ikut masuk skor.' : 'Jawab 5 pertanyaan singkat supaya skornya lebih pas buat kamu.'}</p></div>
        <button type="button" className="tombol" aria-expanded={buka} aria-controls={id} onClick={() => setBuka(!buka)}>{buka ? 'Tutup' : awal ? 'Ubah jawaban' : 'Mulai jawab'}</button>
      </div>
      <div className="buka-tutup" id={id} data-buka={buka} inert={!buka}><div><Ceklis awal={awal} ubah={ubah} /></div></div>
    </section>
  )
}
