import { describe, expect, it } from 'vitest'
import { SPECIES, groupSpecies, searchSpecies } from './species'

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
})
