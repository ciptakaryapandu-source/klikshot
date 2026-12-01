import { Sparkles } from 'lucide-react'
import { KINGDOM_LABEL, TAXON_RANKS, type Taxonomy } from '../data/species'

export function TaxonomyCard({ taxonomy, auto = false }: { taxonomy: Taxonomy | null; auto?: boolean }) {
  return (
    <section aria-labelledby="taxo-title" className="rounded-2xl border border-sand-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 id="taxo-title" className="text-sm font-bold text-ink-900">
          Klasifikasi ilmiah
        </h3>
        {auto && taxonomy && (
          <span className="flex items-center gap-1 rounded-full bg-forest-50 px-2 py-0.5 text-[11px] font-semibold text-forest-700">
            <Sparkles className="size-3" aria-hidden /> Terisi otomatis
          </span>
        )}
      </div>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {TAXON_RANKS.map(({ key, label }) => {
          const v = taxonomy?.[key]
          return (
            <div key={key} className="rounded-xl bg-sand-50 px-3 py-2 ring-1 ring-sand-200">
              <dt className="text-[11px] font-semibold tracking-wide text-ink-500 uppercase">{label}</dt>
              <dd data-testid={`taxon-${key}`} className={`truncate text-sm font-semibold ${v ? 'text-ink-900' : 'text-ink-300'} ${key === 'genus' && v ? 'sci' : ''}`}>
                {v ? (key === 'kingdom' ? `${v} (${KINGDOM_LABEL[v as Taxonomy['kingdom']]})` : v) : '—'}
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
