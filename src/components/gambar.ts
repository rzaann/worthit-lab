import { GAMBAR_KEBUTUHAN } from '../data/kebutuhan'
import type { EvaluationInput, ItemCategory } from '../types/worthit'

export const WARNA: Record<string, string> = { d: '#8d97ab', h: '#4d566b', s: '#e3e7ee', b: '#3b7be0', w: '#ffffff', c: '#f4f0e6', o: '#7a4526', p: '#d59a5b', r: '#e2513f', g: '#7fd1ff', y: '#ffd34d', l: '#5fbf3f', k: '#f29bb7' }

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
  laptop: ['', '.hhhhhhhhhh.', '.hbbbbbbbbh.', '.hbwbbbbbbh.', '.hbbbbbbbbh.', '.hbbbbbbbbh.', '.hbbbbbbbbh.', '.hhhhhhhhhh.', 'ssssssssssss', 'sdddddddddds', 'ssssssssssss'],
  buku: ['', '.rrrrrrrrr..', '.rrrrrrrrrw.', '.rryyyyyrrw.', '.rrrrrrrrrw.', '.rryyyrrrrw.', '.rrrrrrrrrw.', '.rrrrrrrrrw.', '.rrrrrrrrrw.', '.rwwwwwwwww.', '..rrrrrrrrr.'],
  motor: ['', '.......dd...', '........dd..', '.hhhh...rr..', '.rrrrr.rrr..', '..rrrrrrrr..', '...rrrrr.rr.', '.hhh.rr.hhh.', 'hhshh..hhshh', '.hhh....hhh.'],
  mobil: ['', '', '...bbbbbb...', '..bggbggbb..', '.bbggbgggbb.', 'bbbbbbbbbbbb', 'bbbbbbbbbbby', 'bbbbbbbbbbbb', '.hhh....hhh.', '.hsh....hsh.', '.hhh....hhh.'],
  kereta: ['.yyyyyyyyyy.', 'yyyyyyyyyyyy', 'yggggyyggggy', 'yggggyyggggy', 'yggggyyggggy', 'yyyyyyyyyyyy', 'yrrrrrrrrrry', 'yyyyyyyyyyyy', 'ywyyyyyyyywy', 'yyyyyyyyyyyy', '.hh......hh.'],
  sepeda: ['..hh....dd..', '...r....r...', '...rrrrrr...', '...rr..rr...', '..r.r.r..r..', '.hhhrr..hhh.', 'h.r.hrrh..rh', 'h...h..h...h', 'h...h..h...h', '.hhh....hhh.'],
  botol: ['....hhhh....', '.....hh.....', '....ssss....', '...kkkkkk...', '..kkkkkkkk..', '..kwwwwwwk..', '..kwkkkkwk..', '..kwwwwwwk..', '..kkkkkkkk..', '..kkkkkkkk..', '..kkkkkkkk..'],
  gunting: ['.ss......ss.', '..ss....ss..', '..ss....ss..', '...ss..ss...', '....ssss....', '.....ss.....', '....rrrr....', '.rrrr..rrrr.', '.r..r..r..r.', '.r..r..r..r.', '.rrrr..rrrr.'],
  tas: ['', '....oooo....', '...oo..oo...', '.pppppppppp.', 'pppppppppppp', 'ppppoyyopppp', 'ppppoyyopppp', 'pppppppppppp', 'pppppppppppp', '.oooooooooo.'],
  jam: ['....hhhh....', '....hhhh....', '...yyyyyy...', '..ywwwwwwy..', '..ywwhwwwy..', '..ywwhhwwy..', '..ywwwwwwy..', '..ywwwwwwy..', '...yyyyyy...', '....hhhh....', '....hhhh....'],
  gaun: ['...k....k...', '...kk..kk...', '...kkkkkk...', '....kkkk....', '....yyyy....', '...kkkkkk...', '..kkkkkkkk..', '..kkkkkkkk..', '.kkkkkkkkkk.', '.kkkkkkkkkk.', 'kkkkkkkkkkkk'],
  stik: ['', '', '..ddd..ddd..', '.dddddddddd.', 'ddhdddddddrd', 'dhhhdddydddd', 'ddhdddddbddd', 'dddddddddddd', 'dddd....dddd', 'ddd......ddd'],
  gitar: ['.........oo.', '........ooo.', '.......oo...', '......oo....', '..ppppo.....', '.ppppopp....', '.pphhopp....', 'ppphhpppp...', 'ppppppppp...', '.ppppppp....', '..ppppp.....'],
  bola: ['...wwwwww...', '..wwwhhwww..', '.wwwhhhhwww.', 'wwwwhhhhwwww', 'whwwwhhwwwhw', 'hhwwwwwwwwhh', 'hhwwwwwwwwhh', 'whwwwwwwwwhw', '.wwhhwwhhww.', '..whhwwhhw..', '...wwwwww...'],
  susu: ['.....kk.....', '....kkkk....', '...yyyyyy...', '...yyyyyy...', '..swwwwwws..', '..swbbwwws..', '..swwwwwws..', '..swbbwwws..', '..swwwwwws..', '..swbbwwws..', '...ssssss...'],
  mainan: ['', '...rrrrrr...', '...rrwwrr...', '...rrwwrr...', '...rrrrrr...', 'bbbbbbyyyyyy', 'bbwwbbyywwyy', 'bbwwbbyywwyy', 'bbbbbbyyyyyy'],
  makan: ['', '....wwww....', '..wwwwwwww..', '.wwllwwwrrw.', 'bbbbbbbbbbbb', 'bgbbbbbbbbbb', '.bbbbbbbbbb.', '..bbbbbbbb..', '...bbbbbb...'],
  cuci: ['.ssssssssss.', '.sdssssbbbs.', '.ssssssssss.', '.swwwwwwwws.', '.swwhhhhwws.', '.swhgggghws.', '.swhgwgghws.', '.swhgggghws.', '.swwhhhhwws.', '.swwwwwwwws.', '.ssssssssss.'],
  kipas: ['...dddddd...', '..dggwwggd..', '.dgggwwgggd.', '.dgwwddwwgd.', '.dgwwddwwgd.', '.dgggwwgggd.', '..dggwwggd..', '...dddddd...', '.....dd.....', '.....dd.....', '...dddddd...'],
  kasur: ['', '', 'pp..........', 'pp..........', 'ppwww.......', 'ppwwwbbbbbbb', 'ppbbbbbbbbbb', 'ppbbbbbbbbbb', 'pppppppppppp', 'pp........pp', 'pp........pp'],
  kursi: ['..bbbbbb....', '..bbbbbb....', '..bbbbbb....', '..bbbbbb....', '..bbbbbb....', '..dd........', '..ddbbbbbb..', '...bbbbbbb..', '......dd....', '......dd....', '...dddddddd.', '...d..dd..d.'],
  kucing: ['.oo......oo.', '.opo....opo.', '.pppppppppp.', 'pppppppppppp', 'pphhpppphhpp', 'pphhpppphhpp', 'pppppkkppppp', 'ppwwwkkwwwpp', '.pwwwwwwwwp.', '..pppppppp..'],
  rumah: ['.....rr.....', '....rrrr....', '...rrrrrr...', '..rrrrrrrr..', '.rrrrrrrrrr.', '..cccccccc..', '..cggccooc..', '..cggccooc..', '..cccccooc..', '..cccccooc..'],
  wifi: ['', '..gggggggg..', '.gg......gg.', 'gg........gg', '...gggggg...', '..gg....gg..', '', '....gggg....', '...gg..gg...', '', '.....gg.....', '.....gg.....'],
  hati: ['', '..rr....rr..', '.rrrr..rrrr.', 'rrwrrrrrrrrr', 'rrrrrrrrrrrr', 'rrrrrrrrrrrr', '.rrrrrrrrrr.', '..rrrrrrrr..', '...rrrrrr...', '....rrrr....', '.....rr.....'],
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
  if (Object.hasOwn(GAMBAR_KEBUTUHAN, id)) return GAMBAR_KEBUTUHAN[id]
  return id !== 'tambah' && Object.hasOwn(PETA, id) ? id as NamaPiksel : PER_KATEGORI[d.category] ?? 'peti'
}
