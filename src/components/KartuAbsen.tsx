import type { CSSProperties } from 'react'
import { angka } from './format'
import { Ikon } from './Ikon'
import { JALAN_MAKS, aturBeda, hitungJadwal, jamHari, jamTeks, type JamHari, type Jadwal } from './jadwal'
import { Pilihan } from './Pilihan'

const HARI = [['Sen', 'Senin'], ['Sel', 'Selasa'], ['Rab', 'Rabu'], ['Kam', 'Kamis'], ['Jum', 'Jumat'], ['Sab', 'Sabtu'], ['Min', 'Minggu']]
const PILIHAN_JAM = Array.from({ length: 96 }, (_, i) => i * 15)
const PILIHAN_ISTIRAHAT = [0, 15, 30, 45, 60, 90, 120, 150, 180]
const CARA = { sama: 'Sama tiap hari', beda: 'Beda tiap hari' }
const SHIFT = {
  kerja: [['Kantoran', 480, 1020], ['Pagi', 420, 900], ['Sore', 900, 1380], ['Malam', 1380, 420]],
  kuliah: [['Kelas pagi', 480, 720], ['Kelas siang', 780, 1020], ['Seharian', 480, 960]],
} as const

const lama = (menit: number) => menit === 0 ? 'Nggak ada' : menit < 60 ? `${menit} menit` : `${angka(menit / 60)} jam`

/** 3,25 jam ditulis 3 jam 15 menit, karena angka desimal jam gampang salah dibaca. */
const teksJam = (n: number, pendek = false) => {
  const menit = Math.round(n * 60), sisa = menit % 60
  return sisa % 30 === 0 ? `${angka(menit / 60)} jam` : pendek ? `${Math.floor(menit / 60)}j ${sisa}m` : `${Math.floor(menit / 60)} jam ${sisa} menit`
}

function Langkah({ label, nilai, langkah, maks, ubah }: { label: string; nilai: number; langkah: number; maks: number; ubah: (n: number) => void }) {
  return (
    <div role="group" aria-label={label}>
      <p className="kolom-judul">{label}</p>
      <div className="langkah">
        <button type="button" aria-label={`Kurangi ${langkah} menit`} disabled={nilai === 0} onClick={() => ubah(Math.max(0, nilai - langkah))}><Ikon nama="minus" ukuran={18} /></button>
        <output key={nilai}>{lama(nilai)}</output>
        <button type="button" aria-label={`Tambah ${langkah} menit`} disabled={nilai >= maks} onClick={() => ubah(Math.min(maks, nilai + langkah))}><Ikon nama="tambah" ukuran={18} /></button>
      </div>
    </div>
  )
}

/** Satu baris satu hari. Hari yang libur tinggal dimatikan dari nama harinya. */
function Mingguan({ jadwal: j, kuliah, ubah }: { jadwal: Jadwal; kuliah: boolean; ubah: (j: Jadwal) => void }) {
  const { tiap } = hitungJadwal(j)
  const ganti = (i: number, isi: Partial<JamHari>) => ubah({ ...j, rinci: j.hari.map((_, n) => ({ ...jamHari(j, n), ...(n === i ? isi : {}) })) })
  return (
    <div className="mingguan" role="group" aria-label={kuliah ? 'Jam kuliah tiap hari' : 'Jam kerja tiap hari'}>
      <div className="mingguan-judul" aria-hidden="true"><span>Hari</span><span>{kuliah ? 'Mulai' : 'Masuk'}</span><span>{kuliah ? 'Selesai' : 'Pulang'}</span><span>Istirahat</span><span>Jadinya</span></div>
      {HARI.map(([pendek, panjang], i) => {
        const h = jamHari(j, i), jam = tiap[i]
        return (
          <div key={pendek} role="group" aria-label={panjang} data-libur={jam === null}>
            <button type="button" className="mingguan-hari" aria-label={`${panjang} masuk`} aria-pressed={j.hari[i]} onClick={() => ubah({ ...j, hari: j.hari.map((x, n) => (n === i ? !x : x)) })}>{pendek}</button>
            {jam === null ? <span className="mingguan-libur">Libur</span> : (
              <>
                {([['masuk', kuliah ? 'mulai' : 'masuk'], ['pulang', kuliah ? 'selesai' : 'pulang']] as const).map(([k, kata]) => (
                  <select key={k} className={k} aria-label={`Jam ${kata} ${panjang}`} value={h[k]} onChange={(e) => ganti(i, { [k]: Number(e.target.value) })}>{PILIHAN_JAM.map((m) => <option key={m} value={m}>{jamTeks(m)}</option>)}</select>
                ))}
                <select aria-label={`Istirahat ${panjang}`} value={h.istirahat} onChange={(e) => ganti(i, { istirahat: Number(e.target.value) })}>{PILIHAN_ISTIRAHAT.map((m) => <option key={m} value={m}>{m === 0 ? 'Tanpa' : m < 60 ? `${m} mnt` : `${angka(m / 60)} jam`}</option>)}</select>
                <output>{jam === 0 ? 'Cek lagi' : teksJam(jam, true)}</output>
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function KartuAbsen({ jadwal: j, kuliah, ubah }: { jadwal: Jadwal; kuliah: boolean; ubah: (j: Jadwal) => void }) {
  const h = hitungJadwal(j), salah = HARI.filter((_, i) => h.tiap[i] === 0).map(([, panjang]) => panjang)
  const pilihan = [['masuk', kuliah ? 'Mulai jam' : 'Masuk jam'], ['pulang', kuliah ? 'Selesai jam' : 'Pulang jam']] as const
  // Semua dalam persen dari 24 jam. Digambar dua kali supaya shift malam menyambung lewat tengah malam.
  const p = (menit: number) => `${(menit / 1440) * 100}%`
  return (
    <div className="absen">
      <Pilihan label="Jam tiap hari" tampilLabel={false} opsi={CARA} nilai={j.beda ? 'beda' : 'sama'} ubah={(c) => ubah(aturBeda(j, c === 'beda'))} />
      {j.beda ? <Mingguan jadwal={j} kuliah={kuliah} ubah={ubah} /> : <>
      <div className="absen-jam">
        {pilihan.map(([k, label]) => (
          <label key={k} className={k}>
            <span>{label}</span>
            <select value={j[k]} onChange={(e) => ubah({ ...j, [k]: Number(e.target.value) })}>
              {PILIHAN_JAM.map((m) => <option key={m} value={m}>{jamTeks(m)}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="chip-baris">
        {SHIFT[kuliah ? 'kuliah' : 'kerja'].map(([nama, masuk, pulang]) => (
          <button type="button" key={nama} className="chip" title={`${jamTeks(masuk)}-${jamTeks(pulang)}`} aria-pressed={j.masuk === masuk && j.pulang === pulang} onClick={() => ubah({ ...j, masuk, pulang })}>
            {nama}
          </button>
        ))}
      </div>

      <div className="absen-tabel" role="group" aria-label={kuliah ? 'Hari kuliah' : 'Hari kerja'}>
        <div className="absen-label" aria-hidden="true"><span /><span>Masuk</span><span>Pulang</span></div>
        {HARI.map(([pendek, panjang], i) => (
          <button type="button" key={pendek} aria-label={panjang} aria-pressed={j.hari[i]} onClick={() => ubah({ ...j, hari: j.hari.map((x, n) => (n === i ? !x : x)) })}>
            <span>{pendek}</span>
            {/* Kunci memuat jamnya, jadi capnya menempel ulang setiap kali jam diganti. */}
            {(['masuk', 'pulang'] as const).map((k, baris) => (
              <span key={k}>{j.hari[i] && <b key={j[k]} className={k} style={{ '--tunda': `${i * 45 + baris * 30}ms`, '--miring': `${((i * 7 + baris * 5) % 9) - 4}deg` } as CSSProperties}>{jamTeks(j[k])}</b>}</span>
            ))}
          </button>
        ))}
      </div>

      <div className="harian" aria-hidden="true">
        <div className="harian-jalur">
          {[0, -1440].map((geser) => (
            <div key={geser}>
              <i className="jalan" style={{ left: p(j.masuk - j.jalan + geser), width: p(h.durasi + j.jalan * 2) }} />
              <i className="kerja" style={{ left: p(j.masuk + geser), width: p(h.durasi) }} />
            </div>
          ))}
        </div>
        <div className="harian-angka">{[0, 6, 12, 18, 24].map((n) => <span key={n}>{n}</span>)}</div>
      </div>
      </>}
      <p className="absen-hitung" aria-live="polite">
        {h.hari === 0 ? 'Pilih minimal satu hari.' : salah.length > 0 ? (j.beda ? `Jam ${salah.join(', ')} belum pas.` : 'Jam masuk dan pulangnya belum pas.') : (
          <><strong>{teksJam(h.kerja)} seminggu.</strong> {h.terpendek === h.terpanjang ? teksJam(h.terpendek) : `${teksJam(h.terpendek)} sampai ${teksJam(h.terpanjang)}`} sehari, {h.hari} hari{h.jalan > 0 && `, plus ${angka(h.jalan)} jam di jalan`}.{h.besok && (j.beda ? ' Ada yang pulangnya besok pagi.' : ' Pulangnya besok pagi.')}</>
        )}
      </p>

      <div className="absen-tambah">
        {!j.beda && <Langkah label="Istirahat, nggak dihitung" nilai={j.istirahat} langkah={30} maks={180} ubah={(istirahat) => ubah({ ...j, istirahat })} />}
        <Langkah label="Di jalan, sekali berangkat" nilai={j.jalan} langkah={15} maks={JALAN_MAKS} ubah={(jalan) => ubah({ ...j, jalan })} />
      </div>
    </div>
  )
}
