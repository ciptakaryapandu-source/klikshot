import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { BarChart3, Camera, History, Map, UserRound } from 'lucide-react'
import { Logo } from './Logo'
import { SyncStatus } from './SyncStatus'

const NAV = [
  { to: '/', label: 'Riwayat', icon: History, end: true },
  { to: '/peta', label: 'Peta', icon: Map },
  { to: '/potret', label: 'Potret', icon: Camera, primary: true },
  { to: '/dasbor', label: 'Dasbor', icon: BarChart3 },
  { to: '/profil', label: 'Profil', icon: UserRound },
]

export function Layout() {
  const { pathname } = useLocation()
  const fullBleed = pathname === '/peta'
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <header className="sticky top-0 z-[1000] border-b border-sand-200/80 bg-sand-100/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
          <NavLink to="/" className="flex items-center gap-2" aria-label="Klikshot — beranda">
            <Logo className="size-8" />
            <span className="font-display text-xl font-bold tracking-tight text-forest-900">Klikshot</span>
          </NavLink>
          <SyncStatus />
        </div>
      </header>

      <main className={fullBleed ? 'relative flex-1' : 'mx-auto w-full max-w-5xl flex-1 px-4 pt-4 pb-28'}>
        <Outlet />
      </main>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-[1000] border-t border-sand-200 bg-white/95 backdrop-blur" aria-label="Navigasi utama">
        <ul className="mx-auto grid max-w-lg grid-cols-5 items-end px-2 pt-1.5">
          {NAV.map(({ to, label, icon: Icon, end, primary }) => (
            <li key={to} className="flex justify-center">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  primary
                    ? 'group -mt-6 flex flex-col items-center gap-1 text-[11px] font-semibold text-forest-800'
                    : `flex min-w-14 flex-col items-center gap-1 rounded-xl px-2 py-1 text-[11px] font-semibold transition ${
                        isActive ? 'text-forest-800' : 'text-ink-500 hover:text-ink-900'
                      }`
                }
              >
                {({ isActive }) =>
                  primary ? (
                    <>
                      <span className="flex size-14 items-center justify-center rounded-full bg-forest-800 text-white shadow-lg shadow-forest-900/30 ring-4 ring-white transition group-hover:bg-forest-700 group-active:scale-95">
                        <Icon className="size-6" aria-hidden />
                      </span>
                      {label}
                    </>
                  ) : (
                    <>
                      <span className={`flex h-7 w-12 items-center justify-center rounded-full transition ${isActive ? 'bg-forest-100' : ''}`}>
                        <Icon className="size-5" aria-hidden />
                      </span>
                      {label}
                    </>
                  )
                }
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
