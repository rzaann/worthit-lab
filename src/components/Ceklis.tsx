import { useState } from 'react'
import type { ImpulseChecklist } from '../types/worthit'
import { PERTANYAAN } from '../data/preset'

/** Kontrak data butuh kelima jawaban sekaligus, jadi jawaban sebagian disimpan di sini dulu. */
export function Ceklis({ awal, ubah }: { awal: ImpulseChecklist | null; ubah: (c: ImpulseChecklist | null) => void }) {
  const [jawab, setJawab] = useState<Partial<ImpulseChecklist>>(awal ?? {})
  const terisi = Object.keys(jawab).length
  function pilih(kunci: keyof ImpulseChecklist, nilai: boolean) {
    const baru = { ...jawab, [kunci]: nilai }
    setJawab(baru)
    ubah(Object.keys(baru).length === PERTANYAAN.length ? (baru as ImpulseChecklist) : null)
  }
  return (
    <div className="ceklis">
      {PERTANYAAN.map(({ kunci, teks }) => (
        <div key={kunci} className="tanya" role="group" aria-label={teks}>
          <p>{teks}</p>
          {[true, false].map((n) => <button type="button" key={String(n)} aria-pressed={jawab[kunci] === n} onClick={() => pilih(kunci, n)}>{n ? 'Ya' : 'Nggak'}</button>)}
        </div>
      ))}
      <div className="ceklis-maju" aria-hidden="true">{PERTANYAAN.map(({ kunci }, i) => <i key={kunci} data-isi={i < terisi} />)}</div>
      <div className="ceklis-kaki">
        <p className="bantuan">{terisi === PERTANYAAN.length ? 'Lengkap. Jawabanmu ikut masuk skor.' : `${terisi} dari ${PERTANYAAN.length} terjawab. Baru masuk skor setelah lengkap.`}</p>
        {terisi > 0 && <button type="button" onClick={() => { setJawab({}); ubah(null) }}>Kosongkan</button>}
      </div>
    </div>
  )
}
