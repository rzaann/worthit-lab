// Suara dibuat langsung di browser, jadi tidak ada berkas yang diunduh.
type Nada = [bentuk: OscillatorType, dari: number, ke: number, mulai: number, lama: number, keras: number]
const NADA = {
  batu: [['square', 190, 70, 0, 0.05, 0.05]],
  rumput: [['triangle', 260, 90, 0, 0.09, 0.14]],
  simpan: [['square', 330, 330, 0, 0.07, 0.04], ['square', 440, 440, 0.07, 0.07, 0.04], ['square', 660, 660, 0.14, 0.12, 0.04]],
  pakai: [['square', 520, 780, 0, 0.09, 0.045]],
  balok: [['triangle', 180, 80, 0, 0.07, 0.16], ['triangle', 220, 95, 0.09, 0.07, 0.16], ['triangle', 270, 110, 0.18, 0.09, 0.16]],
} satisfies Record<string, Nada[]>
export type NamaSuara = keyof typeof NADA

const KUNCI = 'worthit-suara'
let nyala = (() => { try { return localStorage.getItem(KUNCI) !== 'mati' } catch { return true } })()
let alat: AudioContext | null = null

export const suaraNyala = () => nyala
export function aturSuara(v: boolean) {
  nyala = v
  try { localStorage.setItem(KUNCI, v ? 'nyala' : 'mati') } catch { /* mode privat: pilihannya tidak diingat */ }
}
export function bunyi(nama: NamaSuara) {
  if (!nyala || typeof AudioContext === 'undefined') return
  try {
    alat ??= new AudioContext()
    // Browser baru mengizinkan suara setelah ada sentuhan, jadi dibangunkan di sini.
    if (alat.state === 'suspended') void alat.resume()
    for (const [bentuk, dari, ke, mulai, lama, keras] of NADA[nama]) {
      const t = alat.currentTime + mulai, o = alat.createOscillator(), g = alat.createGain()
      o.type = bentuk
      o.frequency.setValueAtTime(dari, t)
      o.frequency.exponentialRampToValueAtTime(ke, t + lama)
      g.gain.setValueAtTime(keras, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + lama)
      o.connect(g).connect(alat.destination)
      o.start(t)
      o.stop(t + lama + 0.02)
    }
  } catch { /* perangkat tanpa suara */ }
}
/** Satu pendengar untuk semua tombol. Tombol dengan data-suara memakai suaranya sendiri. */
export function dengarTombol(e: MouseEvent) {
  const t = e.target instanceof Element ? e.target.closest<HTMLElement>('button, summary') : null
  if (!t || t.dataset.suara === 'diam') return
  bunyi((t.dataset.suara as NamaSuara | undefined) ?? (t.classList.contains('rumput') ? 'rumput' : 'batu'))
}
