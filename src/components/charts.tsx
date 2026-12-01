import { useRef, type ReactNode } from 'react'
import { formatNumber } from '../lib/format'

// Palet kategorikal tervalidasi (urutan tetap; jangan diputar ulang).
export const SERIES = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac'] as const
export const KINGDOM_COLOR = { Animalia: '#f47230', Plantae: '#00b894' } as const
export const INK = { primary: '#1c2520', secondary: '#66736b', grid: '#e7e7e7', axis: '#c2c2c2' }

/** Warna mengikuti entitas: jenis yang sudah punya warna mempertahankannya. */
export function useStableColors(ids: string[]): Record<string, string> {
  const assigned = useRef(new Map<string, string>())
  const map = assigned.current
  for (const k of [...map.keys()]) if (!ids.includes(k)) map.delete(k)
  for (const id of ids) {
    if (map.has(id)) continue
    const used = new Set(map.values())
    const free = SERIES.find((c) => !used.has(c))
    if (free) map.set(id, free)
  }
  return Object.fromEntries(map)
}

export function ChartCard({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-sand-200 bg-white p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-bold text-ink-900">{title}</h2>
          {subtitle && <p className="text-xs text-ink-500">{subtitle}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}

export function LegendRow({ items }: { items: { key: string; label: string; color: string }[] }) {
  return (
    <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-700" aria-label="Legenda">
      {items.map((i) => (
        <li key={i.key} className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded-full" style={{ background: i.color, height: 3 }} aria-hidden />
          {i.label}
        </li>
      ))}
    </ul>
  )
}

interface TipEntry {
  dataKey?: string | number | ((obj: unknown) => unknown)
  name?: string | number
  value?: number | string | (number | string)[]
  color?: string
}

export function ChartTooltip({
  active,
  payload,
  label,
  names,
  unit = 'individu',
}: {
  active?: boolean
  payload?: readonly TipEntry[]
  label?: string | number
  names?: Record<string, string>
  unit?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-sand-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-semibold text-ink-900">{label}</p>
      <ul className="space-y-0.5">
        {payload.map((p) => {
          const key = String(p.dataKey)
          return (
            <li key={key} className="flex items-center gap-2 text-ink-700">
              <span className="size-2 rounded-full" style={{ background: p.color }} aria-hidden />
              <span className="flex-1">{names?.[key] ?? p.name}</span>
              <span className="font-semibold text-ink-900 tabular-nums">
                {formatNumber(Number(p.value))} {unit}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-sand-200 bg-white p-4">
      <p className="text-xs font-semibold text-ink-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-ink-900">{value}</p>
      {hint && <p className="text-xs text-ink-500">{hint}</p>}
    </div>
  )
}
