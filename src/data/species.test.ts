import { describe, expect, it } from 'vitest'
import { AREAS, SPECIES, groupSpecies, searchSpecies, speciesInArea } from './species'

describe('katalog jenis', () => {
  it('memiliki id unik', () => {
    expect(new Set(SPECIES.map((s) => s.id)).size).toBe(SPECIES.length)
  })
  it('setiap jenis memiliki taksonomi lengkap dan genus sesuai nama ilmiah', () => {
    for (const s of SPECIES) {
      for (const v of Object.values(s.taxonomy)) expect(v, s.id).toBeTruthy()
      expect(s.scientificName.startsWith(s.taxonomy.genus), s.id).toBe(true)
    }
  })
  it('hewan memakai kingdom Animalia dan tumbuhan Plantae', () => {
    expect(SPECIES.find((s) => s.id === 'komodo')!.taxonomy.kingdom).toBe('Animalia')
    expect(SPECIES.find((s) => s.id === 'padma-raksasa')!.taxonomy.kingdom).toBe('Plantae')
  })
  it('mengelompokkan dan mencari', () => {
    expect(groupSpecies(SPECIES).map((k) => k.kingdom)).toEqual(['Animalia', 'Plantae'])
    expect(searchSpecies('varanus').map((s) => s.id).sort()).toEqual(['biawak-air', 'komodo'])
  })

  it('setiap jenis di kawasan merujuk ke jenis yang ada di katalog', () => {
    const ids = new Set(SPECIES.map((s) => s.id))
    for (const a of AREAS) {
      expect(new Set(a.speciesIds).size, a.id).toBe(a.speciesIds.length)
      for (const id of a.speciesIds) expect(ids.has(id), `${a.id}: ${id}`).toBe(true)
    }
  })
  it('memfilter jenis TN Gunung Gede Pangrango', () => {
    const tnggp = speciesInArea('tnggp')
    expect(tnggp).toHaveLength(28)
    expect(tnggp.map((s) => s.id)).toContain('kodok-merah')
    expect(tnggp.map((s) => s.id)).not.toContain('komodo')
    expect(tnggp.find((s) => s.id === 'surili')!.taxonomy).toEqual({
      kingdom: 'Animalia', phylum: 'Chordata', class: 'Mammalia', order: 'Primates', family: 'Cercopithecidae', genus: 'Presbytis',
    })
  })
})
