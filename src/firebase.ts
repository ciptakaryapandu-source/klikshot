import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, GoogleAuthProvider, signInWithCredential } from 'firebase/auth'
import {
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore'
import { firebaseConfig, USE_EMULATOR } from './config'

export const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
auth.languageCode = 'id'

export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })

// Cache persisten (IndexedDB): data tetap bisa dibaca & ditulis saat offline,
// lalu antrean tulis dikirim otomatis ketika perangkat kembali online.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  ignoreUndefinedProperties: true,
})

if (USE_EMULATOR) {
  const host = location.hostname
  connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true })
  connectFirestoreEmulator(db, host, 8080)
  // Khusus emulator: login Google tanpa popup (untuk tes otomatis).
  ;(window as unknown as Record<string, unknown>).__klikshotEmulatorSignIn = (email: string, name: string) =>
    signInWithCredential(
      auth,
      GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, name, email_verified: true })),
    )
}
