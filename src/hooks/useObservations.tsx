import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { subscribeObservations, type Scope } from '../lib/observations'
import type { Observation } from '../lib/types'
import { useProfile } from './useAuth'
import { useOnline } from './useOnline'
import { useToast } from '../components/Toast'

interface ObsState {
  list: Observation[]
  loading: boolean
  error: string | null
  /** true bila data baru berasal dari cache lokal (belum dikonfirmasi server). */
  fromCache: boolean
}

interface MineApi extends ObsState {
  pendingCount: number
}

const MineContext = createContext<MineApi | null>(null)

function useSubscription(scope: Scope, uid: string, enabled = true): ObsState {
  const [state, setState] = useState<ObsState>({ list: [], loading: true, error: null, fromCache: true })
  useEffect(() => {
    if (!enabled) return
    return subscribeObservations(
      scope,
      uid,
      (list, fromCache) => setState({ list, loading: false, error: null, fromCache }),
      (e) => setState((s) => ({ ...s, loading: false, error: e.message })),
    )
  }, [scope, uid, enabled])
  return state
}

/** Satu langganan bersama untuk observasi milik pengguna (riwayat, profil, status sinkron). */
export function MyObservationsProvider({ children }: { children: ReactNode }) {
  const { profile } = useProfile()
  const state = useSubscription('mine', profile.uid)
  const pendingCount = state.list.filter((o) => o.pending).length
  const online = useOnline()
  const toast = useToast()
  // Jumlah observasi yang sempat mengantre saat offline (untuk notifikasi setelah sinkron).
  const queuedOffline = useRef(0)

  useEffect(() => {
    if (!online && pendingCount > 0) queuedOffline.current = Math.max(queuedOffline.current, pendingCount)
    if (online && pendingCount === 0 && queuedOffline.current > 0) {
      toast.show(`${queuedOffline.current} observasi berhasil disinkronkan ke cloud.`, 'success')
      queuedOffline.current = 0
    }
  }, [pendingCount, online, toast])

  return <MineContext.Provider value={{ ...state, pendingCount }}>{children}</MineContext.Provider>
}

export function useMyObservations(): MineApi {
  const ctx = useContext(MineContext)
  if (!ctx) throw new Error('useMyObservations harus di dalam MyObservationsProvider')
  return ctx
}

/** Observasi semua pengunjung (untuk peta komunitas & dasbor). */
export function useObservationsByScope(scope: Scope): ObsState {
  const { profile } = useProfile()
  const mine = useMyObservations()
  const all = useSubscription('all', profile.uid, scope === 'all')
  return scope === 'mine' ? mine : all
}
