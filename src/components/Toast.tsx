import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { CheckCircle2, CloudOff, Info, XCircle } from 'lucide-react'

type Kind = 'success' | 'error' | 'info' | 'offline'
interface Toast {
  id: number
  text: string
  kind: Kind
}

const ToastContext = createContext<{ show: (text: string, kind?: Kind) => void } | null>(null)

const ICON = { success: CheckCircle2, error: XCircle, info: Info, offline: CloudOff }
const TONE = {
  success: 'bg-forest-800 text-white',
  error: 'bg-red-700 text-white',
  info: 'bg-ink-900 text-white',
  offline: 'bg-amber-600 text-white',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const show = useCallback((text: string, kind: Kind = 'info') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t.filter((x) => x.text !== text).slice(-2), { id, text, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500)
  }, [])
  const api = useMemo(() => ({ show }), [show])
  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[2000] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => {
          const Icon = ICON[t.kind]
          return (
            <div key={t.id} role="status" className={`toast-in flex max-w-md items-start gap-2 rounded-2xl px-4 py-3 text-sm shadow-lg ${TONE[t.kind]}`}>
              <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{t.text}</span>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast harus di dalam ToastProvider')
  return ctx
}
