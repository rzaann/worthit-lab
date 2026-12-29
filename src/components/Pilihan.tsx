import type { CSSProperties } from 'react'

interface Props<T extends string> { label: string; opsi: Record<T, string>; nilai: T; ubah: (n: T) => void; tampilLabel?: boolean; besar?: boolean }

/** Penandanya bergeser ke pilihan baru. */
export function Pilihan<T extends string>({ label, opsi, nilai, ubah, tampilLabel = true, besar = false }: Props<T>) {
  const kunci = Object.keys(opsi) as T[]
  return (
    <div className="kolom" role="group" aria-label={label}>
      {tampilLabel && <p className="kolom-judul">{label}</p>}
      <div className={besar ? 'segmen besar' : 'segmen'} style={{ '--jumlah': kunci.length, '--ke': kunci.indexOf(nilai) } as CSSProperties}>
        {kunci.map((k) => <button type="button" key={k} aria-pressed={k === nilai} onClick={() => ubah(k)}>{opsi[k]}</button>)}
      </div>
    </div>
  )
}
