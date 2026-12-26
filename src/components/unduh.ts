export function unduh(isi: Blob, nama: string) {
  const url = URL.createObjectURL(isi)
  const a = Object.assign(document.createElement('a'), { href: url, download: nama })
  document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
