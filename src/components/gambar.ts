import type { EvaluationInput, ItemCategory } from '../types/worthit'

export const WARNA: Record<string, string> = { d: '#8d97ab', h: '#4d566b', s: '#e3e7ee', b: '#3b7be0', w: '#ffffff', c: '#f4f0e6', o: '#7a4526', p: '#d59a5b', r: '#e2513f', g: '#7fd1ff', y: '#ffd34d', l: '#5fbf3f' }

/** Gambar 12 x 12. Satu huruf satu balok, titik berarti kosong. */
export const PETA = {
  gym: ['', '', '.dd......dd.', 'ddd......ddd', 'dhd......dhd', 'dhdssssssdhd', 'dhdssssssdhd', 'dhd......dhd', 'ddd......ddd', '.dd......dd.'],
  streaming: ['', '.ssssssssss.', '.sbbbbbbbbs.', '.sbbwbbbbbs.', '.sbbwwbbbbs.', '.sbbwwwbbbs.', '.sbbwwbbbbs.', '.sbbwbbbbbs.', '.sbbbbbbbbs.', '.ssssssssss.', '....ssss....', '..ssssssss..'],
  kopi: ['....s..s....', '...s..s.....', '', '.cccccccc...', '.cooooooccc.', '.cccccccc.c.', '.cccccccc.c.', '.ccccccccc..', '.cccccccc...', '..cccccc....', '', '.pppppppp...'],
  sepatu: ['', '', '.rr.........', '.rrr..r.....', '.rrrrrrr....', '.rrwrwrrr...', '.rrrwrwrrrr.', '.rrrrrrrrrrr', '.wwwwwwwwwww', '.ddddddddddd'],
  tws: ['', '.ww......ww.', 'wwww....wwww', 'whww....wwhw', 'wwww....wwww', '.www....www.', '..ww....ww..', '..ww....ww..', '..ww....ww..', '..gg....gg..'],
  servis: ['.......sss..', '......ss....', '......ss...s', '......ssssss', '.....sssssd.', '....sssddd..', '...sssd.....', '..sssd......', '.sssd.......', 'sssd........', 'ssd.........'],
  peti: ['', '.oooooooooo.', 'oppppppppppo', 'oppppppppppo', 'oooooyyooooo', 'oppppyyppppo', 'oppppppppppo', 'oppppppppppo', 'oppppppppppo', 'oooooooooooo'],
  petiBuka: ['oooooooooooo', 'oppppppppppo', 'oppppppppppo', 'oooooooooooo', 'oyyyyyyyyyyo', 'oywyywyywyyo', 'oooooooooooo', 'oppppyyppppo', 'oppppppppppo', 'oppppppppppo', 'oooooooooooo'],
  geprek: ['', '....oooo....', '...oppppo...', '..opyppppo..', '..oppppypo..', '..opyppppo..', '...opppo....', '....ooo.....', '...ww.......', '..www.......', '..ww........'],
  bakso: ['', '....dd..dd..', '..dddddddd..', '..dddddddd..', 'cccccccccccc', 'cbbbbbbbbbbc', 'cccccccccccc', '.cccccccccc.', '..cccccccc..', '...cccccc...'],
  mie: ['', '..o.o.......', '..yyyyyyyy..', '.yyoyyoyyoy.', 'rrrrrrrrrrrr', 'rwwwwwwwwwwr', '.rwwwwwwwwr.', '.rrrrrrrrrr.', '..rrrrrrrr..', '..rrrrrrrr..'],
  tiket: ['', '', 'rrrrrrrrrrrr', 'rrrwrrrrrrrr', '.rrwrwwwwrr.', '.rrwrrrrrrr.', '.rrwrwwwwrr.', 'rrrwrrrrrrrr', 'rrrrrrrrrrrr'],
  hp: ['..hhhhhhhh..', '..hbbbbbbh..', '..hbwbbbbh..', '..hbbbbbbh..', '..hbbbbbbh..', '..hbbbbbbh..', '..hbbbbbbh..', '..hbbbbbbh..', '..hbbbbbbh..', '..hhhhhhhh..', '..hhhsshhh..', '..hhhhhhhh..'],
  baju: ['..bb....bb..', '.bbbbbbbbbb.', 'bbbbbbbbbbbb', 'bbbbbbbbbbbb', 'bb.bbbbbb.bb', '...bbbbbb...', '...bbbbbb...', '...bbbbbb...', '...bbbbbb...', '...bbbbbb...'],
  kamera: ['', '..ddd.......', 'dddddddddddd', 'dyddhhhhdddd', 'dddhhgghhddd', 'dddhgwgghddd', 'dddhgggghddd', 'ddddhhhhdddd', 'dddddddddddd'],
  tambah: ['', '', '....llll....', '....llll....', '..llllllll..', '..llllllll..', '..llllllll..', '..llllllll..', '....llll....', '....llll....'],
}

/** Rumah 16 x 11. Dibangun dari fondasi ke atap, satu huruf satu balok. */
export const RUMAH = [
  '......rrrr......', '....rrrrrrrr....', '..rrrrrrrrrrrr..', 'rrrrrrrrrrrrrrrr',
  '.kkkkkkkkkkkkkk.', '.kgggkkkkkkgggk.', '.kgggkkttkkgggk.', '.kkkkkkttkkkkkk.', '.kkkkkkttkkkkkk.',
  'bbbbbbbbbbbbbbbb',
]
export const WARNA_RUMAH: Record<string, string> = { r: '#c4452f', k: '#d9a765', g: '#9fe0ff', t: '#6b3f1d', b: '#8b949c' }
export const BALOK_RUMAH = RUMAH.map((baris, y) => [...baris].flatMap((h, x) => (h === '.' ? [] : [{ x, y, h }]))).reverse().flat()
export type NamaPiksel = keyof typeof PETA

const PER_KATEGORI: Partial<Record<ItemCategory, NamaPiksel>> = { gadget: 'hp', fashion: 'baju', hobby: 'kamera', food_drink: 'kopi', health_fitness: 'gym', entertainment: 'streaming', transport: 'servis' }
export function gambarUntuk(d: EvaluationInput): NamaPiksel {
  const id = d.id.split('--')[0]
  return id !== 'tambah' && Object.hasOwn(PETA, id) ? id as NamaPiksel : PER_KATEGORI[d.category] ?? 'peti'
}
