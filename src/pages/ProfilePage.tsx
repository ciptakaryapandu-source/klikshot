import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, Bird, Compass, Footprints, Leaf, LogOut, Mail, Sparkles } from 'lucide-react'
import { Avatar } from '../components/Avatar'
import { ObservationCard } from '../components/ObservationCard'
import { useAuth, useProfile } from '../hooks/useAuth'
import { useMyObservations } from '../hooks/useObservations'
import { summarize } from '../lib/analytics'
import { formatDate, formatNumber } from '../lib/format'

export default function ProfilePage() {
  const { profile } = useProfile()
  const { signOut } = useAuth()
  const { list, pendingCount } = useMyObservations()
  const [confirmLogout, setConfirmLogout] = useState(false)
  const s = useMemo(() => summarize(list), [list])

  const badges = useMemo(() => {
    const birds = list.filter((o) => o.taxonomy.class === 'Aves').length
    const flora = list.filter((o) => o.kingdom === 'Plantae').length
    const habitats = new Set(list.map((o) => o.locationCategory)).size
    return [
      { icon: Footprints, title: 'Langkah pertama', desc: 'Catat 1 observasi', done: list.length >= 1 },
      { icon: Bird, title: 'Pengamat burung', desc: 'Catat 3 observasi burung', done: birds >= 3 },
      { icon: Leaf, title: 'Sahabat flora', desc: 'Catat 5 observasi flora', done: flora >= 5 },
      { icon: Compass, title: 'Penjelajah habitat', desc: 'Temukan di 3 kategori lokasi', done: habitats >= 3 },
      { icon: Sparkles, title: 'Kolektor jenis', desc: 'Identifikasi 10 jenis berbeda', done: s.species >= 10 },
    ]
  }, [list, s.species])

  function onLogout() {
    if (pendingCount > 0 && !confirmLogout) {
      setConfirmLogout(true)
      return
    }
    signOut()
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <section className="flex items-center gap-4 rounded-3xl bg-forest-800 p-5 text-white">
        <Avatar name={profile.displayName || profile.username} src={profile.photoURL} size="xl" />
        <div className="min-w-0">
          <p className="font-display text-2xl font-bold" data-testid="profile-username">
            @{profile.username}
          </p>
          <p className="truncate text-forest-100">{profile.displayName}</p>
          <p className="flex items-center gap-1 truncate text-xs text-forest-200">
            <Mail className="size-3" aria-hidden /> {profile.email}
          </p>
          <p className="mt-1 text-xs text-forest-200">Bergabung {formatDate(profile.createdAt)}</p>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['Observasi', s.observations],
          ['Jenis', s.species],
          ['Fauna', s.fauna],
          ['Flora', s.flora],
        ].map(([label, v]) => (
          <div key={label} className="rounded-2xl border border-sand-200 bg-white p-4">
            <p className="text-xs font-semibold text-ink-500">{label}</p>
            <p className="text-2xl font-bold">{formatNumber(Number(v))}</p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-2 flex items-center gap-1.5 font-bold">
          <Award className="size-4 text-forest-700" aria-hidden /> Lencana penjelajah
        </h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {badges.map(({ icon: Icon, title, desc, done }) => (
            <li key={title} className={`flex items-center gap-3 rounded-2xl border p-3 ${done ? 'border-forest-200 bg-forest-50' : 'border-sand-200 bg-white opacity-60'}`}>
              <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${done ? 'bg-forest-800 text-white' : 'bg-sand-200 text-ink-500'}`}>
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-ink-500">{done ? 'Tercapai' : desc}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-bold">Temuan terbaru</h2>
          <Link to="/" className="text-sm font-semibold text-forest-700">
            Lihat semua riwayat →
          </Link>
        </div>
        {list.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-center text-sm text-ink-500">Belum ada observasi.</p>
        ) : (
          <div className="grid grid-cols-1 gap-2">
            {list.slice(0, 3).map((o) => (
              <ObservationCard key={o.id} o={o} />
            ))}
          </div>
        )}
      </section>

      {confirmLogout && (
        <p role="alert" className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-900">
          Ada {pendingCount} observasi yang belum tersinkron. Sambungkan ke internet dulu agar data tidak hilang. Tekan “Keluar” sekali lagi untuk tetap keluar.
        </p>
      )}
      <button type="button" onClick={onLogout} className="flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 font-semibold text-red-700 ring-1 ring-sand-300 hover:bg-red-50">
        <LogOut className="size-4" aria-hidden /> Keluar
      </button>
    </div>
  )
}
