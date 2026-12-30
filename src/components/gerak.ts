import { flushSync } from 'react-dom'

export const kurangiGerak = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Lembar kecil meluncur dari hasil ke tombol Rak, lalu tombolnya memantul. */
export function terbang(dari: HTMLElement, ke: HTMLElement) {
  if (kurangiGerak()) return
  const a = dari.getBoundingClientRect(), b = ke.getBoundingClientRect()
  const lembar = document.createElement('div')
  lembar.className = 'lembar-terbang'
  lembar.style.left = `${a.right - 90}px`
  lembar.style.top = `${a.top}px`
  document.body.append(lembar)
  const x = b.left + b.width / 2 - a.right + 68, y = b.top - a.top - 8
  const jalan = lembar.animate([
    { transform: 'scale(.6)', opacity: 0 },
    { transform: 'translate(-34px, 46px) rotate(-9deg)', opacity: 1, offset: 0.4 },
    { transform: `translate(${x}px, ${y}px) rotate(6deg) scale(.25)`, opacity: 0.7 },
  ], { duration: 640, easing: 'steps(14)' })
  jalan.onfinish = () => {
    lembar.remove()
    ke.animate([{ transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(4px)' }, { transform: 'none' }], { duration: 320, easing: 'steps(8)' })
  }
}

/** Dipasang lewat ref. Isinya digambar sekali, saat pertama kali masuk layar. */
export function saatTampak(el: HTMLElement | null) {
  if (!el) return
  const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.tampak = ''; o.disconnect() } }, { threshold: 0.2 })
  o.observe(el)
  return () => o.disconnect()
}

/** Tema baru menyebar dari tombol yang ditekan. Browser lama langsung berganti. */
export function sebarTema(tombol: HTMLElement, ganti: () => void) {
  if (!document.startViewTransition || kurangiGerak()) { ganti(); return }
  const r = tombol.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2
  const jari = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  document.startViewTransition(() => flushSync(ganti)).ready.then(() => {
    document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${jari}px at ${x}px ${y}px)`] }, { duration: 480, easing: 'steps(12)', pseudoElement: '::view-transition-new(root)' })
  }).catch(() => undefined)
}
