import { useEffect, useRef, type ReactNode } from 'react'
import { Ikon } from './Ikon'

/** <dialog> bawaan browser: fokus terkunci di dalam dan Esc menutup. */
export function Dialog({ kelas, judul, tutup, children }: { kelas: string; judul: string; tutup: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close() }, [])
  return (
    <dialog ref={ref} className={kelas} aria-label={judul} onCancel={(e) => { e.preventDefault(); tutup() }}
      onMouseDown={(e) => { if (e.target === ref.current) tutup() }}>
      <div className="dialog-isi">
        <header><h2>{judul}</h2><button className="ikon-tombol" onClick={tutup} aria-label="Tutup"><Ikon nama="silang" /></button></header>
        {children}
      </div>
    </dialog>
  )
}
