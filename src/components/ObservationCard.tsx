import { Link } from 'react-router-dom'
import { CloudUpload, MapPin } from 'lucide-react'
import { locationCategoryLabel } from '../data/locationCategories'
import { formatTime } from '../lib/format'
import type { Observation } from '../lib/types'
import { KingdomIcon } from './SpeciesPicker'

export function KingdomChip({ o }: { o: Pick<Observation, 'kingdom'> }) {
  const fauna = o.kingdom === 'Animalia'
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${fauna ? 'bg-fauna-soft text-[#9a3a12]' : 'bg-flora-soft text-[#006652]'}`}
    >
      <KingdomIcon kingdom={o.kingdom} className="size-3" />
      {fauna ? 'Fauna' : 'Flora'}
    </span>
  )
}

export function PendingBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900" data-testid="pending-badge">
      <CloudUpload className="size-3" aria-hidden /> Belum tersinkron
    </span>
  )
}

export function ObservationCard({ o }: { o: Observation }) {
  return (
    <Link
      to={`/observasi/${o.id}`}
      className="flex gap-3 rounded-2xl border border-sand-200 bg-white p-2.5 transition hover:border-forest-300 hover:shadow-sm"
      data-testid="observation-card"
    >
      <img src={o.thumbnail} alt="" loading="lazy" className="size-20 shrink-0 rounded-xl bg-sand-200 object-cover" />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <KingdomChip o={o} />
          {o.pending && <PendingBadge />}
        </div>
        <p className="truncate font-semibold">
          {o.commonName}
          {o.count > 1 && <span className="ml-1 text-sm font-normal text-ink-500">×{o.count}</span>}
        </p>
        <p className="sci truncate text-sm text-ink-500">{o.scientificName}</p>
        <p className="flex items-center gap-1 truncate text-xs text-ink-500">
          <MapPin className="size-3 shrink-0" aria-hidden />
          <span className="truncate">
            {locationCategoryLabel(o.locationCategory)}
            {o.locationName ? ` · ${o.locationName}` : ''}
          </span>
          <span className="ml-auto shrink-0 pl-2 tabular-nums">{formatTime(o.observedAt)}</span>
        </p>
      </div>
    </Link>
  )
}
