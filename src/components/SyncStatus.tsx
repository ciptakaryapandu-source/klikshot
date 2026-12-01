import { CloudCheck, CloudOff, RefreshCw } from 'lucide-react'
import { useOnline } from '../hooks/useOnline'
import { useMyObservations } from '../hooks/useObservations'

export function SyncStatus() {
  const online = useOnline()
  const { pendingCount } = useMyObservations()

  if (!online) {
    return (
      <span data-testid="sync-status" data-state="offline" className="flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
        <CloudOff className="size-3.5" aria-hidden />
        Offline{pendingCount > 0 ? ` · ${pendingCount} menunggu` : ''}
      </span>
    )
  }
  if (pendingCount > 0) {
    return (
      <span data-testid="sync-status" data-state="syncing" className="flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-900">
        <RefreshCw className="size-3.5 animate-spin" aria-hidden />
        Menyinkronkan {pendingCount}
      </span>
    )
  }
  return (
    <span data-testid="sync-status" data-state="synced" className="flex items-center gap-1.5 rounded-full bg-forest-100 px-3 py-1 text-xs font-semibold text-forest-800">
      <CloudCheck className="size-3.5" aria-hidden />
      Tersinkron
    </span>
  )
}
