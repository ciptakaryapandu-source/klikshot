import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth'
import { doc, onSnapshot, runTransaction, serverTimestamp, Timestamp } from 'firebase/firestore'
import { auth, db, googleProvider } from '../firebase'
import type { UserProfile } from '../lib/types'

export type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'needsProfile'; user: User }
  | { status: 'offlineNoProfile'; user: User }
  | { status: 'ready'; user: User; profile: UserProfile }

interface AuthApi {
  state: AuthState
  signIn: () => Promise<void>
  signOut: () => Promise<void>
  registerUsername: (username: string) => Promise<void>
}

const AuthContext = createContext<AuthApi | null>(null)

export const USERNAME_RE = /^[a-z0-9_.]{3,20}$/

export function normalizeUsername(v: string): string {
  return v.trim().toLowerCase().replace(/^@/, '')
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [profileState, setProfileState] = useState<{ uid: string; profile: UserProfile | null; fromCache: boolean } | null>(null)

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  useEffect(() => {
    if (!user) return
    return onSnapshot(
      doc(db, 'users', user.uid),
      { includeMetadataChanges: true },
      (snap) => {
        const d = snap.data({ serverTimestamps: 'estimate' })
        setProfileState({
          uid: user.uid,
          fromCache: snap.metadata.fromCache,
          profile: d
            ? {
                uid: user.uid,
                username: d.username,
                displayName: d.displayName ?? '',
                email: d.email ?? '',
                photoURL: d.photoURL ?? null,
                createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate() : new Date(),
              }
            : null,
        })
      },
      () => setProfileState({ uid: user.uid, profile: null, fromCache: true }),
    )
  }, [user])

  const state: AuthState = useMemo(() => {
    if (user === undefined) return { status: 'loading' }
    if (user === null) return { status: 'signedOut' }
    if (!profileState || profileState.uid !== user.uid) return { status: 'loading' }
    if (profileState.profile) return { status: 'ready', user, profile: profileState.profile }
    // Dokumen profil belum ada. Bila hasil ini hanya dari cache, tunggu jawaban server —
    // kecuali perangkat offline (pendaftaran username butuh internet).
    if (profileState.fromCache) return navigator.onLine ? { status: 'loading' } : { status: 'offlineNoProfile', user }
    return { status: 'needsProfile', user }
  }, [user, profileState])

  const api = useMemo<AuthApi>(
    () => ({
      state,
      async signIn() {
        try {
          await signInWithPopup(auth, googleProvider)
        } catch (e) {
          const code = (e as { code?: string }).code
          if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
            await signInWithRedirect(auth, googleProvider)
            return
          }
          throw e
        }
      },
      async signOut() {
        await fbSignOut(auth)
      },
      async registerUsername(raw: string) {
        const u = auth.currentUser
        if (!u) throw new Error('Sesi login berakhir. Silakan masuk kembali.')
        const username = normalizeUsername(raw)
        if (!USERNAME_RE.test(username)) throw new Error('Username 3–20 karakter: huruf kecil, angka, titik, atau garis bawah.')
        await runTransaction(db, async (tx) => {
          const nameRef = doc(db, 'usernames', username)
          const taken = await tx.get(nameRef)
          if (taken.exists()) {
            if (taken.data().uid !== u.uid) throw new Error(`Username @${username} sudah dipakai pengunjung lain.`)
          } else {
            tx.set(nameRef, { uid: u.uid, createdAt: serverTimestamp() })
          }
          tx.set(doc(db, 'users', u.uid), {
            uid: u.uid,
            username,
            displayName: u.displayName ?? '',
            email: u.email ?? '',
            photoURL: u.photoURL ?? null,
            createdAt: serverTimestamp(),
          })
        })
      },
    }),
    [state],
  )

  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthApi {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}

/** Hanya untuk halaman yang dirender setelah profil siap. */
export function useProfile(): { user: User; profile: UserProfile } {
  const { state } = useAuth()
  if (state.status !== 'ready') throw new Error('Profil belum siap')
  return { user: state.user, profile: state.profile }
}
