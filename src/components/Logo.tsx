export function Logo({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="16" fill="#14532d" />
      <path d="M20 22h5l3-5h8l3 5h5a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V26a4 4 0 0 1 4-4Z" fill="#f6f4ec" />
      <circle cx="32" cy="34.5" r="8.5" fill="#14532d" />
      <path d="M32 40c-3.2-2.3-4.3-5.4-3-9.2 2.8.4 4.8 1.8 5.6 4.3.4-2.6 1.8-4.4 4.2-5.4.6 4.6-1.6 8.2-6.8 10.3Z" fill="#4cb26c" />
      <circle cx="44" cy="27" r="1.8" fill="#f47230" />
    </svg>
  )
}
