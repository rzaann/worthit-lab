import type { VerdictLevel } from '../types/worthit'
import { LABEL_VERDICT } from '../data/komentar'
import { Ikon } from './Ikon'

const IKON = { worth_it: 'cek', consider: 'minus', rethink: 'jam', skip: 'silang' } as const
export const Lencana = ({ verdict }: { verdict: VerdictLevel }) => (
  <span className={`lencana ${verdict}`}><Ikon nama={IKON[verdict]} ukuran={16} />{LABEL_VERDICT[verdict]}</span>
)
