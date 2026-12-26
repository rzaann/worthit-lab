import type { Status } from '../data/tipe'
import { LABEL_STATUS } from '../data/komentar'
import { Ikon } from './Ikon'

const IKON = { hijau: 'cek', kuning: 'minus', merah: 'silang' } as const
export const Lencana = ({ status }: { status: Status | null }) => status === null
  ? <span className="lencana abu">Belum bisa dinilai</span>
  : <span className={`lencana ${status}`}><Ikon nama={IKON[status]} ukuran={16} />{LABEL_STATUS[status]}</span>
