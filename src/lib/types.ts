import type { Kingdom, Taxonomy } from '../data/species'

export interface GeoPoint {
  lat: number
  lng: number
  accuracy?: number | null
}

/** Bentuk data observasi yang dipakai di seluruh UI (tanggal sudah berupa Date). */
export interface Observation {
  id: string
  userId: string
  username: string
  userPhotoURL: string | null
  speciesId: string
  commonName: string
  scientificName: string
  kingdom: Kingdom
  taxonomy: Taxonomy
  count: number
  thumbnail: string
  location: GeoPoint | null
  locationName: string
  locationCategory: string
  notes: string
  observedAt: Date
  createdAt: Date
  /** true bila observasi masih tersimpan lokal dan belum terkirim ke server. */
  pending: boolean
}

export interface UserProfile {
  uid: string
  username: string
  displayName: string
  email: string
  photoURL: string | null
  createdAt: Date
}
