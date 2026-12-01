import { describe, expect, it } from 'vitest'
import { bucketKey, bucketRange, byLocationCategory, speciesTrend, summarize, topSpecies, trendByKingdom } from './analytics'
import type { Observation } from './types'

function obs(p: Partial<Observation> & { observedAt: Date }): Observation {
  return {
    id: Math.random().toString(36).slice(2),
    userId: 'u1',
    username: 'tester',
    userPhotoURL: null,
    speciesId: 'komodo',
    commonName: 'Komodo',
    scientificName: 'Varanus komodoensis',
    kingdom: 'Animalia',
    taxonomy: { kingdom: 'Animalia', phylum: 'Chordata', class: 'Reptilia', order: 'Squamata', family: 'Varanidae', genus: 'Varanus' },
    count: 1,
    thumbnail: '',
    location: null,
    locationName: '',
    locationCategory: 'hutan',
    notes: '',
    createdAt: p.observedAt,
    pending: false,
    ...p,
  }
}

describe('bucketKey', () => {
  it('memetakan tanggal ke awal minggu (Senin)', () => {
    expect(bucketKey(new Date(2026, 10, 29), 'week')).toBe('2026-11-23') // Minggu → Senin sebelumnya
    expect(bucketKey(new Date(2026, 10, 30), 'week')).toBe('2026-11-30') // Senin
  })
  it('memetakan tanggal ke bulan', () => {
    expect(bucketKey(new Date(2026, 0, 31), 'month')).toBe('2026-01')
  })
})

describe('bucketRange', () => {
  it('menghasilkan bulan berurutan tanpa celah', () => {
    expect(bucketRange(new Date(2025, 10, 15), new Date(2026, 1, 2), 'month')).toEqual(['2025-11', '2025-12', '2026-01', '2026-02'])
  })
  it('menghasilkan minggu berurutan', () => {
    expect(bucketRange(new Date(2026, 10, 18), new Date(2026, 11, 1), 'week')).toEqual(['2026-11-16', '2026-11-23', '2026-11-30'])
  })
})

describe('agregasi', () => {
  const list = [
    obs({ observedAt: new Date(2026, 9, 3), count: 3 }),
    obs({ observedAt: new Date(2026, 10, 5), count: 2, userId: 'u2' }),
    obs({
      observedAt: new Date(2026, 10, 6),
      count: 5,
      speciesId: 'kelapa',
      commonName: 'Kelapa',
      scientificName: 'Cocos nucifera',
      kingdom: 'Plantae',
      locationCategory: 'pantai',
    }),
  ]

  it('meringkas total', () => {
    expect(summarize(list)).toEqual({ observations: 3, individuals: 10, species: 2, contributors: 2, fauna: 5, flora: 5 })
  })

  it('menjumlahkan individu per kingdom per bulan, termasuk bulan kosong', () => {
    const rows = trendByKingdom(list, new Date(2026, 8, 1), new Date(2026, 10, 30), 'month')
    expect(rows.map((r) => [r.key, r.Animalia, r.Plantae])).toEqual([
      ['2026-09', 0, 0],
      ['2026-10', 3, 0],
      ['2026-11', 2, 5],
    ])
  })

  it('mengurutkan jenis teratas berdasarkan jumlah individu', () => {
    const top = topSpecies(list, 5)
    expect(top.map((t) => [t.speciesId, t.individuals, t.observations])).toEqual([
      ['komodo', 5, 2],
      ['kelapa', 5, 1],
    ])
  })

  it('membuat tren per jenis', () => {
    const rows = speciesTrend(list, ['komodo'], new Date(2026, 9, 1), new Date(2026, 10, 30), 'month')
    expect(rows.map((r) => r.komodo)).toEqual([3, 2])
  })

  it('mengelompokkan per kategori lokasi', () => {
    expect(byLocationCategory(list).map((c) => [c.id, c.individuals])).toEqual([
      ['hutan', 5],
      ['pantai', 5],
    ])
  })
})
