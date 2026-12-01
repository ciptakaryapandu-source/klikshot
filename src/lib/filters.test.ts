import { describe, expect, it } from 'vitest'
import { filterObservations } from './filters'
import type { Observation } from './types'

const base = {
  userId: 'u', username: 'u', userPhotoURL: null, speciesId: 'komodo', commonName: 'Komodo',
  scientificName: 'Varanus komodoensis', kingdom: 'Animalia' as const,
  taxonomy: { kingdom: 'Animalia' as const, phylum: 'Chordata', class: 'Reptilia', order: 'Squamata', family: 'Varanidae', genus: 'Varanus' },
  count: 1, thumbnail: '', location: null, locationName: 'Pulau Rinca', notes: '', pending: false,
}
const list: Observation[] = [
  { ...base, id: 'a', locationCategory: 'hutan', observedAt: new Date(2026, 10, 1, 8), createdAt: new Date() },
  { ...base, id: 'b', locationCategory: 'pantai', observedAt: new Date(2026, 10, 15, 23, 30), createdAt: new Date() },
  { ...base, id: 'c', locationCategory: 'pantai', observedAt: new Date(2026, 10, 16, 0, 10), createdAt: new Date(), kingdom: 'Plantae', commonName: 'Kelapa', scientificName: 'Cocos nucifera', locationName: 'Pantai Kuta' },
]

describe('filterObservations', () => {
  it('memfilter rentang tanggal secara inklusif (hari lokal penuh)', () => {
    expect(filterObservations(list, { from: '2026-11-15', to: '2026-11-15' }).map((o) => o.id)).toEqual(['b'])
    expect(filterObservations(list, { from: '2026-11-01' }).map((o) => o.id)).toEqual(['a', 'b', 'c'])
    expect(filterObservations(list, { to: '2026-11-14' }).map((o) => o.id)).toEqual(['a'])
  })
  it('memfilter kategori lokasi dan kingdom', () => {
    expect(filterObservations(list, { locationCategory: 'pantai' }).map((o) => o.id)).toEqual(['b', 'c'])
    expect(filterObservations(list, { locationCategory: 'pantai', kingdom: 'Plantae' }).map((o) => o.id)).toEqual(['c'])
  })
  it('mencari nama jenis atau lokasi', () => {
    expect(filterObservations(list, { search: 'kuta' }).map((o) => o.id)).toEqual(['c'])
    expect(filterObservations(list, { search: 'varanus' }).map((o) => o.id)).toEqual(['a', 'b'])
  })
})
