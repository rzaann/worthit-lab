import { PETA, WARNA, type NamaPiksel } from './gambar'

export function Piksel({ nama, ukuran }: { nama: NamaPiksel; ukuran: number }) {
  return (
    <svg className="piksel" width={ukuran} height={ukuran} viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
      {PETA[nama].flatMap((baris, y) => [...baris.matchAll(/([a-z])\1*/g)].map((m) => <rect key={`${m.index}-${y}`} x={m.index} y={y} width={m[0].length} height={1} fill={WARNA[m[1]]} />))}
    </svg>
  )
}

const MULUT = { skip: 'M4 7h3v1H4zM3 8h1v1H3zM7 8h1v1H7z', rethink: 'M3 7h5v1H3z', consider: 'M4 7h3v1H4z', worth_it: 'M3 6h1v1H3zM7 6h1v1H7zM4 7h3v1H4z' }
/** Si struk. Mukanya ikut hasil penilaian. */
export const Struki = ({ verdict }: { verdict: keyof typeof MULUT }) => (
  <svg width="44" height="56" viewBox="0 0 11 14" shapeRendering="crispEdges" aria-hidden="true">
    <path d="M1 0h9v11H1z" fill="#1d2433" /><path d="M2 1h7v9H2z" fill="#ffffff" /><path d="M3 3h1v2H3zM7 3h1v2H7z" fill="#1d2433" />
    <path d={MULUT[verdict]} fill="#e2513f" /><path d="M3 11h1v2h1v1H3zM7 11h1v2h1v1H7z" fill="#1d2433" />
  </svg>
)
