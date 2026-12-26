interface Props<T extends string> { label: string; opsi: Record<T, string>; nilai: T; ubah: (n: T) => void; tampilLabel?: boolean }

export function Pilihan<T extends string>({ label, opsi, nilai, ubah, tampilLabel = true }: Props<T>) {
  const kunci = Object.keys(opsi) as T[]
  return (
    <div className="kolom" role="group" aria-label={label}>
      {tampilLabel && <p className="kolom-judul">{label}</p>}
      <div className="segmen" data-jumlah={kunci.length}>
        {kunci.map((k) => <button type="button" key={k} aria-pressed={k === nilai} onClick={() => ubah(k)}>{opsi[k]}</button>)}
      </div>
    </div>
  )
}
