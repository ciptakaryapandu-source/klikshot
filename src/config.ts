const env = import.meta.env

export const USE_EMULATOR = env.VITE_USE_EMULATOR === 'true'

export const firebaseConfig = USE_EMULATOR
  ? {
      apiKey: 'demo-api-key',
      authDomain: 'demo-klikshot.firebaseapp.com',
      projectId: 'demo-klikshot',
      appId: '1:000000000000:web:demo',
    }
  : {
      apiKey: env.VITE_FIREBASE_API_KEY as string | undefined,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
      projectId: env.VITE_FIREBASE_PROJECT_ID as string | undefined,
      storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
      messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
      appId: env.VITE_FIREBASE_APP_ID as string | undefined,
    }

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId)

export const APP_URL: string = (env.VITE_APP_URL as string | undefined) || (typeof location !== 'undefined' ? location.origin : '')
