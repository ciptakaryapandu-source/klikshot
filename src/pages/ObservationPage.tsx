import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Hash, Loader2, MapPin, Share2, Trash2, UserRound } from 'lucide-react'
import { KingdomChip, PendingBadge } from '../components/ObservationCard'
import { ShareSheet } from '../components/ShareSheet'
import { TaxonomyCard } from '../components/TaxonomyCard'
import { useToast } from '../components/Toast'
import { locationCategoryLabel } from '../data/locationCategories'
import { useProfile } from '../hooks/useAuth'
import { useMyObservations } from '../hooks/useObservations'
import { formatCoord } from '../lib/geo'
import { formatDate, formatTime } from '../lib/format'
import { deleteObservation, subscribeObservation, subscribePhoto } from '../lib/observations'
import type { Observation } from '../lib/types'

const MiniMap = lazy(() => import('../components/MiniMap'))

export default function ObservationPage() {
  const { id = '' } = useParams()
  const { profile } = useProfile()
  const mine = useMyObservations()
  const toast = useToast()
  const navigate = useNavigate()
  const fromMine = mine.list.find((o) => o.id === id) ?? null
  const [remote, setRemote] = useState<{ o: Observation | null; done: boolean }>({ o: null, done: false })
  const [photo, setPhoto] = useState<string | null>(null)
  const [sharing, setSharing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (fromMine) return
    return subscribeObservation(id, (o, fromCache) => setRemote((r) => ({ o, done: r.done || !fromCache || !navigator.onLine || !!o })))
  }, [id, fromMine])

  useEffect(() => subscribePhoto(id, setPhoto), [id])

  const o = fromMine ?? remote.o

  if (!o) {
    if (!remote.done || mine.loading) {
      return (
        <div className="flex justify-center py-20">
          <Loader2 className="size-6 animate-spin text-ink-500" aria-label="Memuat" />
        </div>
      )
    }
    return (
      <div className="py-16 text-center">
        <p className="font-display text-xl font-bold">Observasi tidak ditemukan</p>
        <Link to="/" className="mt-3 inline-block text-forest-700 underline">
          Kembali ke riwayat
        </Link>
      </div>
    )
  }

  const isOwner = o.userId === profile.uid
  const img = photo ?? o.thumbnail

  async function onDelete() {
    try {
      const p = deleteObservation(o!.id)
      navigate('/', { replace: true })
      toast.show(navigator.onLine ? 'Observasi dihapus.' : 'Observasi dihapus. Perubahan disinkronkan saat online.', 'info')
      await p
    } catch (e) {
      toast.show(`Gagal menghapus: ${(e as Error).message}`, 'error')
    }
  }

  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-5">
      <button type="button" onClick={() => (history.length > 1 ? navigate(-1) : navigate('/'))} className="flex items-center gap-1 self-start text-sm font-semibold text-ink-700 hover:text-ink-900">
        <ArrowLeft className="size-4" aria-hidden /> Kembali
      </button>

      <div className="overflow-hidden rounded-3xl bg-ink-900">
        <img src={img} alt={`Foto ${o.commonName}`} className="max-h-[480px] w-full object-contain" data-testid="observation-photo" />
      </div>

      <header className="flex flex-col gap-1.5">
        <div className="flex flex-wrap gap-1.5">
          <KingdomChip o={o} />
          {o.pending && <PendingBadge />}
        </div>
        <h1 className="font-display text-3xl font-bold text-forest-900" data-testid="observation-title">
          {o.commonName}
        </h1>
        <p className="sci text-lg text-ink-700">{o.scientificName}</p>
      </header>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setSharing(true)}
          disabled={!img}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-forest-800 px-4 py-3 font-semibold text-white hover:bg-forest-700"
        >
          <Share2 className="size-5" aria-hidden /> Bagikan ke media sosial
        </button>
        {isOwner && (
          <button type="button" onClick={() => setConfirmDelete(true)} className="rounded-2xl bg-white px-4 py-3 text-red-700 ring-1 ring-sand-300 hover:bg-red-50" aria-label="Hapus observasi">
            <Trash2 className="size-5" />
          </button>
        )}
      </div>

      {confirmDelete && (
        <div role="alertdialog" aria-labelledby="del-title" className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <p id="del-title" className="font-semibold text-red-900">
            Hapus observasi ini secara permanen?
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={onDelete} className="rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800">
              Ya, hapus
            </button>
            <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-xl bg-white px-4 py-2 text-sm font-semibold ring-1 ring-sand-300">
              Batal
            </button>
          </div>
        </div>
      )}

      <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-sand-200 bg-white p-4 text-sm">
        <div className="col-span-2 flex items-start gap-2 sm:col-span-1">
          <CalendarDays className="mt-0.5 size-4 text-forest-700" aria-hidden />
          <div>
            <dt className="text-xs text-ink-500">Waktu pengamatan</dt>
            <dd className="font-semibold">
              {formatDate(o.observedAt)}, {formatTime(o.observedAt)}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Hash className="mt-0.5 size-4 text-forest-700" aria-hidden />
          <div>
            <dt className="text-xs text-ink-500">Jumlah individu</dt>
            <dd className="font-semibold">{o.count}</dd>
          </div>
        </div>
        <div className="col-span-2 flex items-start gap-2 sm:col-span-1">
          <MapPin className="mt-0.5 size-4 text-forest-700" aria-hidden />
          <div>
            <dt className="text-xs text-ink-500">Lokasi</dt>
            <dd className="font-semibold">
              {locationCategoryLabel(o.locationCategory)}
              {o.locationName && <span className="block font-normal text-ink-700">{o.locationName}</span>}
              {o.location && <span className="block font-normal text-ink-500 tabular-nums">{formatCoord(o.location)}</span>}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <UserRound className="mt-0.5 size-4 text-forest-700" aria-hidden />
          <div>
            <dt className="text-xs text-ink-500">Pengamat</dt>
            <dd className="font-semibold">@{o.username}</dd>
          </div>
        </div>
      </dl>

      <TaxonomyCard taxonomy={o.taxonomy} />

      {o.notes && (
        <section className="rounded-2xl border border-sand-200 bg-white p-4">
          <h2 className="mb-1 text-sm font-bold">Catatan</h2>
          <p className="text-sm whitespace-pre-wrap text-ink-700">{o.notes}</p>
        </section>
      )}

      {o.location && (
        <section>
          <h2 className="mb-2 text-sm font-bold">Peta lokasi penemuan</h2>
          <Suspense fallback={<div className="h-56 animate-pulse rounded-2xl bg-sand-200" />}>
            <MiniMap point={o.location} kingdom={o.kingdom} />
          </Suspense>
        </section>
      )}

      {sharing && img && <ShareSheet observation={o} photo={img} onClose={() => setSharing(false)} />}
    </article>
  )
}
