import { getSpecies, type Kingdom } from '../data/species'
import { LOCATION_CATEGORIES, locationCategoryLabel } from '../data/locationCategories'
import type { Observation } from './types'

export type Granularity = 'week' | 'month'
export type Period = '30d' | '90d' | '12m' | 'all'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const DAY = 24 * 60 * 60 * 1000

function startOfWeek(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const dow = (x.getDay() + 6) % 7 // Senin = 0
  x.setDate(x.getDate() - dow)
  return x
}

const pad = (n: number) => String(n).padStart(2, '0')

export function bucketKey(d: Date, g: Granularity): string {
  if (g === 'month') return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
  const w = startOfWeek(d)
  return `${w.getFullYear()}-${pad(w.getMonth() + 1)}-${pad(w.getDate())}`
}

export function bucketLabel(key: string, g: Granularity): string {
  const [y, m, d] = key.split('-').map(Number)
  if (g === 'month') return `${MONTHS[m - 1]} ${String(y).slice(2)}`
  return `${d} ${MONTHS[m - 1]}`
}

/** Daftar kunci periode berurutan & tanpa celah dari start s/d end. */
export function bucketRange(start: Date, end: Date, g: Granularity): string[] {
  const keys: string[] = []
  if (g === 'month') {
    const cur = new Date(start.getFullYear(), start.getMonth(), 1)
    while (cur <= end) {
      keys.push(bucketKey(cur, g))
      cur.setMonth(cur.getMonth() + 1)
    }
  } else {
    const cur = startOfWeek(start)
    while (cur <= end) {
      keys.push(bucketKey(cur, g))
      cur.setDate(cur.getDate() + 7)
    }
  }
  return keys
}

export function periodStart(period: Period, list: Observation[], now = new Date()): Date {
  switch (period) {
    case '30d':
      return new Date(now.getTime() - 29 * DAY)
    case '90d':
      return new Date(now.getTime() - 89 * DAY)
    case '12m':
      return new Date(now.getFullYear(), now.getMonth() - 11, 1)
    case 'all': {
      if (list.length === 0) return new Date(now.getFullYear(), now.getMonth(), 1)
      const min = Math.min(...list.map((o) => o.observedAt.getTime()))
      return new Date(min)
    }
  }
}

export function pickGranularity(start: Date, end: Date): Granularity {
  return end.getTime() - start.getTime() <= 120 * DAY ? 'week' : 'month'
}

export function inRange(list: Observation[], start: Date, end: Date): Observation[] {
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime()
  const e = end.getTime()
  return list.filter((o) => o.observedAt.getTime() >= s && o.observedAt.getTime() <= e)
}

export interface Summary {
  observations: number
  individuals: number
  species: number
  contributors: number
  fauna: number
  flora: number
}

export function summarize(list: Observation[]): Summary {
  let individuals = 0
  let fauna = 0
  let flora = 0
  const species = new Set<string>()
  const users = new Set<string>()
  for (const o of list) {
    individuals += o.count
    species.add(o.speciesId)
    users.add(o.userId)
    if (o.kingdom === 'Animalia') fauna += o.count
    else flora += o.count
  }
  return { observations: list.length, individuals, species: species.size, contributors: users.size, fauna, flora }
}

export type TrendRow = { key: string; label: string } & Record<string, number | string>

/** Jumlah individu per periode, dipisah Fauna (Animalia) & Flora (Plantae). */
export function trendByKingdom(list: Observation[], start: Date, end: Date, g: Granularity): TrendRow[] {
  const rows = new Map<string, TrendRow>(
    bucketRange(start, end, g).map((key) => [key, { key, label: bucketLabel(key, g), Animalia: 0, Plantae: 0 }]),
  )
  for (const o of list) {
    const row = rows.get(bucketKey(o.observedAt, g))
    if (row) row[o.kingdom] = (row[o.kingdom] as number) + o.count
  }
  return [...rows.values()]
}

export interface SpeciesTotal {
  speciesId: string
  commonName: string
  scientificName: string
  kingdom: Kingdom
  individuals: number
  observations: number
}

export function topSpecies(list: Observation[], n = 10): SpeciesTotal[] {
  const map = new Map<string, SpeciesTotal>()
  for (const o of list) {
    const cur = map.get(o.speciesId) ?? {
      speciesId: o.speciesId,
      commonName: o.commonName,
      scientificName: o.scientificName,
      kingdom: o.kingdom,
      individuals: 0,
      observations: 0,
    }
    cur.individuals += o.count
    cur.observations += 1
    map.set(o.speciesId, cur)
  }
  return [...map.values()]
    .sort((a, b) => b.individuals - a.individuals || b.observations - a.observations || a.commonName.localeCompare(b.commonName, 'id'))
    .slice(0, n)
}

/** Jumlah individu per periode untuk tiap jenis yang dipilih (kolom = speciesId). */
export function speciesTrend(list: Observation[], speciesIds: string[], start: Date, end: Date, g: Granularity): TrendRow[] {
  const ids = new Set(speciesIds)
  const rows = new Map<string, TrendRow>(
    bucketRange(start, end, g).map((key) => {
      const row: TrendRow = { key, label: bucketLabel(key, g) }
      for (const id of speciesIds) row[id] = 0
      return [key, row]
    }),
  )
  for (const o of list) {
    if (!ids.has(o.speciesId)) continue
    const row = rows.get(bucketKey(o.observedAt, g))
    if (row) row[o.speciesId] = (row[o.speciesId] as number) + o.count
  }
  return [...rows.values()]
}

export interface CategoryTotal {
  id: string
  label: string
  individuals: number
  observations: number
}

export function byLocationCategory(list: Observation[]): CategoryTotal[] {
  const map = new Map<string, CategoryTotal>()
  for (const o of list) {
    const cur = map.get(o.locationCategory) ?? {
      id: o.locationCategory,
      label: locationCategoryLabel(o.locationCategory),
      individuals: 0,
      observations: 0,
    }
    cur.individuals += o.count
    cur.observations += 1
    map.set(o.locationCategory, cur)
  }
  const order = new Map<string, number>(LOCATION_CATEGORIES.map((c, i) => [c.id, i]))
  return [...map.values()].sort((a, b) => b.individuals - a.individuals || (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99))
}

export function speciesName(id: string): string {
  return getSpecies(id)?.commonName ?? id
}
