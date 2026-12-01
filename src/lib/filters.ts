import type { Kingdom } from '../data/species'
import type { Observation } from './types'

export interface ObservationFilter {
  /** yyyy-mm-dd (inklusif), waktu lokal. */
  from?: string
  /** yyyy-mm-dd (inklusif), waktu lokal. */
  to?: string
  locationCategory?: string
  kingdom?: Kingdom | ''
  search?: string
}

function startOfLocalDay(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(y, m - 1, d, 0, 0, 0, 0)
}

function endOfLocalDay(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(y, m - 1, d, 23, 59, 59, 999)
}

export function filterObservations(list: Observation[], f: ObservationFilter): Observation[] {
  const from = f.from ? startOfLocalDay(f.from).getTime() : -Infinity
  const to = f.to ? endOfLocalDay(f.to).getTime() : Infinity
  const q = f.search?.trim().toLowerCase() ?? ''
  return list.filter((o) => {
    const t = o.observedAt.getTime()
    if (t < from || t > to) return false
    if (f.locationCategory && o.locationCategory !== f.locationCategory) return false
    if (f.kingdom && o.kingdom !== f.kingdom) return false
    if (q) {
      const hay = `${o.commonName} ${o.scientificName} ${o.locationName} ${o.notes}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export function toYMD(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
