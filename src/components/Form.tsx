import type { EvaluationInput, EvaluationType, ItemCategory, UsagePeriod } from '../types/worthit'
import { BENCHMARK } from '../data/benchmark'
import { KOLOM_BELI, KOLOM_LANGGANAN, NAMA_JENIS, NAMA_PERIODE, NAMA_PRIORITAS, NAMA_SIKLUS, PRESET } from '../data/preset'
import { rupiah } from './format'
import { Ikon } from './Ikon'
import { KolomInput } from './KolomInput'
import { Pilihan } from './Pilihan'

interface Props { data: EvaluationInput; ubah: (d: EvaluationInput) => void; pilih: (d: EvaluationInput) => void; gantiJenis: (t: EvaluationType) => void }

export function Form({ data, ubah, pilih, gantiJenis }: Props) {
  const patokan = BENCHMARK[data.category]
  const maksPakai = (p: UsagePeriod) => (p === 'total' ? 2000 : KOLOM_BELI.usageCount.max)
  return (
    <section className="form" aria-label="Isi angkanya">
      <h1>Beneran kepakai, atau cuma kepengin?</h1>
      <Pilihan label="Jenis pengeluaran" tampilLabel={false} besar opsi={NAMA_JENIS} nilai={data.type} ubah={gantiJenis} />
      <div className="contoh" key={data.type}>
        <p>Mulai dari contoh</p>
        {PRESET.filter((p) => p.type === data.type).map((p) => {
          const pilihan = p.id === data.id.split('--')[0]
          return (
            <button type="button" key={p.id} className="contoh-baris" aria-pressed={pilihan} onClick={() => pilih(p)}>
              <span>{p.name}</span><span>{pilihan ? 'Dipilih' : p.type === 'one_time' ? rupiah(p.price) : `${rupiah(p.pricePerCycle)}, ${NAMA_SIKLUS[p.billingCycle].toLowerCase()}`}</span>
            </button>
          )
        })}
      </div>
      <div className="dua">
        <div className="kolom nama">
          <label htmlFor="nama">Yang mau dihitung</label>
          <input id="nama" value={data.name} maxLength={40} autoComplete="off" placeholder="Misalnya gym dekat kos" onChange={(e) => ubah({ ...data, name: e.target.value })} />
        </div>
        <div className="kolom nama">
          <label htmlFor="kategori">Kategori</label>
          <select id="kategori" value={data.category} onChange={(e) => ubah({ ...data, category: e.target.value as ItemCategory })}>
            {Object.values(BENCHMARK).map((b) => <option key={b.category} value={b.category}>{b.label}</option>)}
          </select>
        </div>
      </div>

      {data.type === 'one_time' ? (
        <>
          <KolomInput kolom={KOLOM_BELI.price} nilai={data.price} ubah={(price) => ubah({ ...data, price })} />
          <div className="kolom">
            <KolomInput key={data.usagePeriod} kolom={{ ...KOLOM_BELI.usageCount, max: maksPakai(data.usagePeriod) }} nilai={data.usageCount} ubah={(usageCount) => ubah({ ...data, usageCount })} />
            <Pilihan label="Dihitung per" opsi={NAMA_PERIODE} nilai={data.usagePeriod} ubah={(usagePeriod) => ubah({ ...data, usagePeriod, usageCount: Math.min(data.usageCount, maksPakai(usagePeriod)) })} />
          </div>
          <div className="kolom">
            <KolomInput kolom={KOLOM_BELI.lifespanMonths} nilai={data.lifespanMonths} ubah={(lifespanMonths) => ubah({ ...data, lifespanMonths })} />
            {patokan.suggestedLifespanMonths !== data.lifespanMonths && (
              <p className="patokan">{patokan.label} ({patokan.exampleItem}) biasanya sekitar {patokan.suggestedLifespanMonths} bulan.
                <button type="button" onClick={() => ubah({ ...data, lifespanMonths: patokan.suggestedLifespanMonths })}>Pakai {patokan.suggestedLifespanMonths} bulan</button></p>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="kolom">
            <KolomInput kolom={KOLOM_LANGGANAN.pricePerCycle} nilai={data.pricePerCycle} ubah={(pricePerCycle) => ubah({ ...data, pricePerCycle })} />
            <Pilihan label="Bayarnya tiap" opsi={NAMA_SIKLUS} nilai={data.billingCycle} ubah={(billingCycle) => ubah({ ...data, billingCycle })} />
          </div>
          <KolomInput kolom={KOLOM_LANGGANAN.monthlyUsageSessions} nilai={data.monthlyUsageSessions ?? 0} ubah={(monthlyUsageSessions) => ubah({ ...data, monthlyUsageSessions })} />
          <KolomInput kolom={KOLOM_LANGGANAN.sharedMembers} nilai={data.sharedMembers} ubah={(sharedMembers) => ubah({ ...data, sharedMembers })} />
        </>
      )}
      <p className="bantuan">Patokan bagus kategori ini: di bawah {rupiah(patokan.goodCostPerUseMax)} tiap pakai. Angka perkiraan.</p>
      <Pilihan label="Ini buat kamu" opsi={NAMA_PRIORITAS} nilai={data.priority} ubah={(priority) => ubah({ ...data, priority })} />

      <details className="lipat">
        <summary>Atur lebih detail<Ikon nama="bawah" /></summary>
        <div className="lipat-isi">
          {data.type === 'one_time' ? (
            <>
              <KolomInput kolom={KOLOM_BELI.resaleValue} nilai={data.resaleValue} ubah={(resaleValue) => ubah({ ...data, resaleValue })} />
              <KolomInput kolom={KOLOM_BELI.extraOwnershipCost} nilai={data.extraOwnershipCost} ubah={(extraOwnershipCost) => ubah({ ...data, extraOwnershipCost })} />
              <KolomInput kolom={KOLOM_BELI.annualMaintenanceCost} nilai={data.annualMaintenanceCost} ubah={(annualMaintenanceCost) => ubah({ ...data, annualMaintenanceCost })} />
            </>
          ) : (
            <>
              <KolomInput kolom={KOLOM_LANGGANAN.annualReturnRatePct} nilai={data.annualReturnRatePct} ubah={(annualReturnRatePct) => ubah({ ...data, annualReturnRatePct })} />
              <label className="centang"><input type="checkbox" checked={data.isAutoRenew} onChange={(e) => ubah({ ...data, isAutoRenew: e.target.checked })} />Diperpanjang otomatis</label>
            </>
          )}
          <div className="kolom nama">
            <label htmlFor="catatan">Catatan</label>
            <textarea id="catatan" rows={2} maxLength={200} value={data.notes} onChange={(e) => ubah({ ...data, notes: e.target.value })} />
          </div>
        </div>
      </details>
    </section>
  )
}
