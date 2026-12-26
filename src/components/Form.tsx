import type { DataHitung, Mode, Profil } from '../data/tipe'
import { KOLOM, NAMA_MODE, PRESET, type Kolom } from '../data/preset'
import { layanan } from '../data/sumber'
import { Ikon } from './Ikon'
import { KolomInput } from './KolomInput'

interface Props {
  data: DataHitung
  profil: Profil
  ubahData: (d: DataHitung) => void
  ubahProfil: (p: Profil) => void
  gantiMode: (m: Mode) => void
}
export function Form({ data, profil, ubahData, ubahProfil, gantiMode }: Props) {
  const nilai = data.nilai as unknown as Record<string, number>
  const { utama, lanjutan } = KOLOM[data.mode] as unknown as { utama: Kolom[]; lanjutan: Kolom[] }
  const render = (k: Kolom) => (
    <KolomInput key={`${data.mode}-${k.kunci}`} kolom={k}
      nilai={k.profil ? profil[k.kunci as keyof Profil] : nilai[k.kunci]}
      ubah={(n) => k.profil ? ubahProfil({ ...profil, [k.kunci]: n }) : ubahData({ ...data, nilai: { ...nilai, [k.kunci]: n } } as unknown as DataHitung)} />
  )
  return (
    <section className="kaca form" aria-label="Isi angkanya">
      <div className="segmen" role="group" aria-label="Pilih yang mau dihitung">
        {(Object.keys(NAMA_MODE) as Mode[]).map((m) => (
          <button key={m} aria-pressed={m === data.mode} onClick={() => gantiMode(m)}>{NAMA_MODE[m]}</button>
        ))}
      </div>
      <div className="contoh">
        <p>Coba contoh</p>
        <div className="chip-baris">
          {PRESET.map((p) => (
            <button key={p.id} className="chip" aria-pressed={p.id === data.idContoh} onClick={() => ubahData(p.data)}>{p.data.nama}</button>
          ))}
        </div>
      </div>
      <div className="kolom nama">
        <label htmlFor="nama">Yang mau dihitung</label>
        <input id="nama" value={data.nama} maxLength={40} placeholder="Misalnya gym dekat kos" onChange={(e) => ubahData({ ...data, nama: e.target.value })} />
      </div>
      {utama.map(render)}
      <details className="lipat">
        <summary>Atur lebih detail<Ikon nama="bawah" /></summary>
        <div className="lipat-isi">
          {lanjutan.map(render)}
          {data.mode === 'langganan' && layanan.buatKalender && (
            <div className="kolom nama">
              <label htmlFor="tgl">Tanggal perpanjangan otomatis</label>
              <input id="tgl" type="date" value={data.tanggalPerpanjangan ?? ''} onChange={(e) => ubahData({ ...data, tanggalPerpanjangan: e.target.value || undefined })} />
            </div>
          )}
        </div>
      </details>
    </section>
  )
}
