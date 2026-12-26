/** Tiap digit punya gulungan 0-9 yang berputar halus saat nilainya berubah. */
export function AngkaPutar({ teks }: { teks: string }) {
  const huruf = [...teks]
  return (
    <span className="putar">
      <span className="sr">{teks}</span>
      <span aria-hidden="true" className="putar-isi">
        {huruf.map((h, i) => {
          // Kunci dihitung dari kanan supaya digit satuan tetap di gulungan yang sama.
          const kunci = huruf.length - i
          return /\d/.test(h) ? (
            <span className="digit" key={`d${kunci}`}>
              <span className="gulungan" style={{ transform: `translateY(${-Number(h) * 10}%)` }}>
                {Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}
              </span>
            </span>
          ) : <span key={`t${kunci}`}>{h === ' ' ? '\u00a0' : h}</span>
        })}
      </span>
    </span>
  )
}
