import { Logo } from './Logo'

export function Splash({ text = 'Memuat…' }: { text?: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 text-forest-800">
      <Logo className="size-14 animate-pulse" />
      <p className="text-sm text-ink-500">{text}</p>
    </div>
  )
}
