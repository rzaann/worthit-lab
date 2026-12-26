import type { Ambang, DataHitung, HasilHitung, Profil, Status } from '../data/tipe'
import { ARTI_RASIO } from '../data/preset'
import { komentar } from '../data/komentar'
import { persen, tampil } from './format'
import { PAKAI_DUMMY, layanan } from '../data/sumber'
import { AngkaPutar } from './AngkaPutar'
import { BarJam } from './BarJam'
import { Ikon } from './Ikon'
import { KolomInput } from './KolomInput'
import { Lencana } from './Lencana'

interface Props {
  data: DataHitung; hasil: HasilHitung; status: Status | null; profil: Profil; ambang: Ambang
  ubahAmbang: (a: Ambang) => void; simpan: () => void; bagikan: () => void
  salinTautan: () => void; unduhKalender: (h: 3 | 7) => void
}
export function KartuHasil({ data, hasil, status, profil, ambang, ubahAmbang, simpan, bagikan, salinTautan, unduhKalender }: Props) {
  const { utama, rasioPersen: r } = hasil
  const batas = ambang[data.mode]
  const setBatas = (b: typeof batas) => ubahAmbang({ ...ambang, [data.mode]: b })
  const skala = Math.max(batas.merah * 1.4, 1)
  const pos = (n: number) => `${Math.min(100, (n / skala) * 100)}%`
  return (
    <section className="kaca hasil" aria-label="Hasil">
      <div className="hasil-atas">
        <h2>{data.nama.trim() || 'Tanpa nama'}</h2>
        <Lencana status={status} />
      </div>
      {PAKAI_DUMMY && <p className="tanda-contoh">Angka hasil masih contoh, belum mengikuti isianmu.</p>}
      <p className="hasil-label">{utama.label}</p>
      <p className="hasil-angka">{utama.nilai === null ? utama.kosong : <AngkaPutar teks={tampil(utama.nilai, utama.satuan)} />}</p>
      <p className="komentar">{komentar(data.mode, status, hasil)}</p>

      {r !== null && (
        <div className="meter">
          <div className="meter-jalur" aria-hidden="true">
            <i className="hijau" style={{ width: pos(batas.hijau) }} />
            <i className="kuning" style={{ width: `calc(${pos(batas.merah)} - ${pos(batas.hijau)})` }} />
            <i className="merah" />
            <b style={{ left: pos(r) }} />
          </div>
          <p className="bantuan">{hasil.biayaPerPakai === null && data.mode !== 'jamKerja' ? 'Belum pernah dipakai sama sekali' : `${persen(r)}, ${ARTI_RASIO[data.mode]}`}</p>
        </div>
      )}
      <details className="lipat kecil">
        <summary>Atur batas warna<Ikon nama="bawah" ukuran={18} /></summary>
        <div className="lipat-isi">
          <KolomInput kolom={{ label: 'Hijau sampai', jenis: 'angka', satuan: '%', min: 0, max: 200, langkah: 1 }} nilai={batas.hijau}
            ubah={(n) => setBatas({ hijau: n, merah: Math.max(n, batas.merah) })} />
          <KolomInput kolom={{ label: 'Merah di atas', jenis: 'angka', satuan: '%', min: 0, max: 200, langkah: 1 }} nilai={batas.merah}
            ubah={(n) => setBatas({ merah: n, hijau: Math.min(n, batas.hijau) })} />
        </div>
      </details>

      <BarJam jam={hasil.jamKerja} profil={profil} perBulan={data.mode === 'langganan' || data.mode === 'kebiasaan'} />

      <dl className="rincian">
        {hasil.rincian.map((x, i) => (
          <div key={i}><dt>{x.label}</dt><dd>{x.nilai === null ? <span className="redup">{x.kosong}</span> : tampil(x.nilai, x.satuan)}</dd></div>
        ))}
      </dl>
      <div className="aksi">
        <button className="tombol utama" onClick={simpan}><Ikon nama="tambah" />Simpan ke rak</button>
        <button className="tombol" onClick={bagikan}><Ikon nama="bagikan" />Buat struk</button>
        {layanan.buatTautan && <button className="tombol" onClick={salinTautan}>Salin tautan</button>}
        {layanan.buatKalender && data.mode === 'langganan' && data.tanggalPerpanjangan && ([7, 3] as const).map((h) => (
          <button key={h} className="tombol" onClick={() => unduhKalender(h)}>Ingatkan {h} hari sebelumnya</button>
        ))}
      </div>
    </section>
  )
}
