import { useState } from 'react'

const SIZES = { sm: 'size-7 text-xs', md: 'size-10 text-sm', lg: 'size-14 text-lg', xl: 'size-20 text-2xl' }

export function Avatar({ name, src, size = 'md' }: { name: string; src: string | null; size?: keyof typeof SIZES }) {
  const [failed, setFailed] = useState(false)
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?'
  if (src && !failed) {
    return <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} className={`${SIZES[size]} shrink-0 rounded-full object-cover`} />
  }
  return (
    <span className={`${SIZES[size]} flex shrink-0 items-center justify-center rounded-full bg-forest-100 font-bold text-forest-800`} aria-hidden>
      {initials}
    </span>
  )
}
