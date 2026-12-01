import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
  type DocumentSnapshot,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { Species } from '../data/species'
import type { GeoPoint, Observation, UserProfile } from './types'

const OBS = 'observations'
const PHOTOS = 'observationPhotos'

export interface NewObservationInput {
  species: Species
  count: number
  photo: string
  thumbnail: string
  location: GeoPoint | null
  locationName: string
  locationCategory: string
  notes: string
  observedAt: Date
}

/**
 * Simpan observasi. Penulisan TIDAK ditunggu (tidak di-await) supaya tetap
 * instan saat offline — Firestore menyimpannya di antrean lokal dan
 * mengirimkannya otomatis begitu koneksi tersedia.
 */
export function createObservation(input: NewObservationInput, profile: UserProfile): { id: string; synced: Promise<void> } {
  const ref = doc(collection(db, OBS))
  const batch = writeBatch(db)
  const { species } = input
  batch.set(ref, {
    userId: profile.uid,
    username: profile.username,
    userPhotoURL: profile.photoURL ?? null,
    speciesId: species.id,
    commonName: species.commonName,
    scientificName: species.scientificName,
    kingdom: species.taxonomy.kingdom,
    taxonomy: species.taxonomy,
    count: input.count,
    thumbnail: input.thumbnail,
    location: input.location,
    locationName: input.locationName.trim(),
    locationCategory: input.locationCategory,
    notes: input.notes.trim(),
    observedAt: Timestamp.fromDate(input.observedAt),
    createdAt: serverTimestamp(),
  })
  batch.set(doc(db, PHOTOS, ref.id), { userId: profile.uid, dataUrl: input.photo })
  return { id: ref.id, synced: batch.commit() }
}

export function deleteObservation(id: string): Promise<void> {
  const batch = writeBatch(db)
  batch.delete(doc(db, OBS, id))
  batch.delete(doc(db, PHOTOS, id))
  return batch.commit()
}

function toDate(v: unknown): Date {
  if (v instanceof Timestamp) return v.toDate()
  if (v instanceof Date) return v
  return new Date()
}

export function fromSnapshot(snap: DocumentSnapshot): Observation | null {
  const d = snap.data({ serverTimestamps: 'estimate' })
  if (!d) return null
  return {
    id: snap.id,
    userId: d.userId,
    username: d.username ?? '',
    userPhotoURL: d.userPhotoURL ?? null,
    speciesId: d.speciesId,
    commonName: d.commonName,
    scientificName: d.scientificName,
    kingdom: d.kingdom,
    taxonomy: d.taxonomy,
    count: typeof d.count === 'number' ? d.count : 1,
    thumbnail: d.thumbnail ?? '',
    location: d.location ?? null,
    locationName: d.locationName ?? '',
    locationCategory: d.locationCategory ?? 'lainnya',
    notes: d.notes ?? '',
    observedAt: toDate(d.observedAt),
    createdAt: toDate(d.createdAt),
    pending: snap.metadata.hasPendingWrites,
  }
}

export type Scope = 'mine' | 'all'

export function subscribeObservations(
  scope: Scope,
  uid: string,
  onData: (list: Observation[], fromCache: boolean) => void,
  onError: (e: Error) => void,
): Unsubscribe {
  const q =
    scope === 'mine'
      ? query(collection(db, OBS), where('userId', '==', uid))
      : query(collection(db, OBS), orderBy('observedAt', 'desc'), limit(1000))
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snap) => {
      const list = snap.docs.map((d) => fromSnapshot(d)).filter((o): o is Observation => o !== null)
      list.sort((a, b) => b.observedAt.getTime() - a.observedAt.getTime())
      onData(list, snap.metadata.fromCache)
    },
    onError,
  )
}

export function subscribeObservation(id: string, onData: (o: Observation | null, fromCache: boolean) => void): Unsubscribe {
  return onSnapshot(doc(db, OBS, id), { includeMetadataChanges: true }, (snap) => onData(fromSnapshot(snap), snap.metadata.fromCache), () =>
    onData(null, true),
  )
}

export function subscribePhoto(id: string, onData: (dataUrl: string | null) => void): Unsubscribe {
  return onSnapshot(
    doc(db, PHOTOS, id),
    (snap) => onData((snap.data()?.dataUrl as string | undefined) ?? null),
    () => onData(null),
  )
}
