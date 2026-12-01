import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, Crosshair, ImagePlus, Loader2, MapPin, Minus, Plus, RotateCcw } from 'lucide-react'
import { SpeciesPicker } from '../components/SpeciesPicker'
import { TaxonomyCard } from '../components/TaxonomyCard'
import { useToast } from '../components/Toast'
import { LOCATION_CATEGORIES } from '../data/locationCategories'
import type { Species } from '../data/species'
import { useProfile } from '../hooks/useAuth'
import { useOnline } from '../hooks/useOnline'
import { formatCoord, getCurrentPosition } from '../lib/geo'
import { processPhoto, readExif, type ExifInfo, type ProcessedPhoto } from '../lib/image'
import { createObservation } from '../lib/observations'
import type { GeoPoint } from '../lib/types'

const LocationPicker = lazy(() => import('../components/LocationPicker'))

function toLocalInput(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

const LAST_CATEGORY_KEY = 'klikshot:lastLocationCategory'
const LAST_PLACE_KEY = 'klikshot:lastLocationName'

function readPref(key: string): string {
  try {
    return localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

function writePref(key: string, v: string) {
  try {
    localStorage.setItem(key, v)
  } catch {
    /* abaikan */
  }
}

export default function CapturePage() {
  const { profile } = useProfile()
  const online = useOnline()
  const toast = useToast()
  const navigate = useNavigate()
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)

  const [photo, setPhoto] = useState<ProcessedPhoto | null>(null)
  const [processing, setProcessing] = useState(false)
  const [species, setSpecies] = useState<Species | null>(null)
  const [count, setCount] = useState(1)
  const [location, setLocation] = useState<GeoPoint | null>(null)
  const [exifLocation, setExifLocation] = useState<GeoPoint | null>(null)
  const [gpsState, setGpsState] = useState<'idle' | 'locating' | 'error'>('idle')
  const [gpsError, setGpsError] = useState<string | null>(null)
  const [locationCategory, setLocationCategory] = useState(() => readPref(LAST_CATEGORY_KEY))
  const [locationName, setLocationName] = useState(() => readPref(LAST_PLACE_KEY))
  const [observedAt, setObservedAt] = useState(() => toLocalInput(new Date()))
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  async function locate() {
    setGpsState('locating')
    setGpsError(null)
    try {
      setLocation(await getCurrentPosition())
      setGpsState('idle')
    } catch (e) {
      setGpsState('error')
      setGpsError((e as Error).message)
    }
  }

  useEffect(() => {
    locate()
  }, [])

  async function onFile(file: File | undefined, fromGallery: boolean) {
    if (!file) return
    setProcessing(true)
    try {
      const [processed, exif] = await Promise.all([processPhoto(file), fromGallery ? readExif(file) : Promise.resolve<ExifInfo>({})])
      setPhoto(processed)
      setErrors((e) => ({ ...e, photo: '' }))
      if (exif.takenAt) setObservedAt(toLocalInput(exif.takenAt))
      if (exif.location) {
        setExifLocation(exif.location)
        setLocation(exif.location)
        toast.show('Lokasi diambil dari data GPS di foto.', 'info')
      }
    } catch {
      toast.show('Foto tidak dapat dibaca. Coba foto lain.', 'error')
    } finally {
      setProcessing(false)
      if (cameraRef.current) cameraRef.current.value = ''
      if (galleryRef.current) galleryRef.current.value = ''
    }
  }

  function validate(): boolean {
    const e: Record<string, string> = {}
    if (!photo) e.photo = 'Ambil atau pilih foto terlebih dahulu.'
    if (!species) e.species = 'Pilih jenis flora/fauna dari daftar.'
    if (!locationCategory) e.locationCategory = 'Pilih kategori lokasi.'
    if (!(count >= 1)) e.count = 'Jumlah minimal 1.'
    const t = new Date(observedAt)
    if (Number.isNaN(t.getTime())) e.observedAt = 'Tanggal tidak valid.'
    else if (t.getTime() > Date.now() + 5 * 60 * 1000) e.observedAt = 'Waktu pengamatan tidak boleh di masa depan.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function onSubmit(ev: FormEvent) {
    ev.preventDefault()
    if (!validate() || !photo || !species) {
      document.querySelector('[data-error="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setSaving(true)
    const { id, synced } = createObservation(
      {
        species,
        count,
        photo: photo.photo,
        thumbnail: photo.thumbnail,
        location,
        locationName,
        locationCategory,
        notes,
        observedAt: new Date(observedAt),
      },
      profile,
    )
    synced.catch((e: Error) => toast.show(`Gagal menyinkronkan observasi: ${e.message}`, 'error'))
    writePref(LAST_CATEGORY_KEY, locationCategory)
    writePref(LAST_PLACE_KEY, locationName)
    toast.show(
      online ? `${species.commonName} tersimpan!` : `${species.commonName} tersimpan di perangkat. Akan disinkronkan otomatis saat online.`,
      online ? 'success' : 'offline',
    )
    navigate(`/observasi/${id}`, { replace: true })
  }

  const fieldErr = (k: string) =>
    errors[k] ? (
      <p className="mt-1 text-sm text-red-700" role="alert">
        {errors[k]}
      </p>
    ) : null

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-forest-900">Potret temuan</h1>
        <p className="text-sm text-ink-500">Foto, pilih jenis, dan klasifikasinya terisi otomatis.</p>
      </div>

      {/* 1. Foto */}
      <section data-error={!!errors.photo}>
        <h2 className="mb-2 text-sm font-bold text-ink-700">1 · Foto</h2>
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0], false)} />
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          hidden
          data-testid="gallery-input"
          onChange={(e) => onFile(e.target.files?.[0], true)}
        />
        {photo ? (
          <div className="relative overflow-hidden rounded-3xl bg-ink-900">
            <img src={photo.photo} alt="Pratinjau foto temuan" className="max-h-[420px] w-full object-contain" />
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-2 text-sm font-semibold text-ink-900 shadow"
            >
              <RotateCcw className="size-4" aria-hidden /> Ganti foto
            </button>
          </div>
        ) : (
          <div className={`grid grid-cols-2 gap-3 ${errors.photo ? 'rounded-3xl ring-2 ring-red-300' : ''}`}>
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              disabled={processing}
              className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-3xl bg-forest-800 font-semibold text-white shadow-md transition hover:bg-forest-700 active:scale-[0.99]"
            >
              {processing ? <Loader2 className="size-8 animate-spin" aria-hidden /> : <Camera className="size-8" aria-hidden />}
              {processing ? 'Memproses…' : 'Buka kamera'}
            </button>
            <button
              type="button"
              onClick={() => galleryRef.current?.click()}
              disabled={processing}
              className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-sand-300 bg-white font-semibold text-ink-700 transition hover:border-forest-400"
            >
              <ImagePlus className="size-8" aria-hidden />
              Pilih dari galeri
            </button>
          </div>
        )}
        {fieldErr('photo')}
      </section>

      {/* 2. Jenis + taksonomi */}
      <section className="flex flex-col gap-3" data-error={!!errors.species}>
        <h2 className="text-sm font-bold text-ink-700">2 · Jenis</h2>
        <SpeciesPicker
          value={species}
          onChange={(s) => {
            setSpecies(s)
            setErrors((e) => ({ ...e, species: '' }))
          }}
        />
        {fieldErr('species')}
        <TaxonomyCard taxonomy={species?.taxonomy ?? null} auto />
        <div>
          <label htmlFor="count" className="text-sm font-semibold text-ink-700">
            Jumlah individu terlihat
          </label>
          <div className="mt-1 flex items-center gap-2">
            <button type="button" aria-label="Kurangi" onClick={() => setCount((c) => Math.max(1, c - 1))} className="rounded-xl bg-white p-3 ring-1 ring-sand-300 hover:bg-sand-50">
              <Minus className="size-4" />
            </button>
            <input
              id="count"
              type="number"
              inputMode="numeric"
              min={1}
              max={100000}
              value={count}
              onChange={(e) => setCount(Math.max(1, Math.min(100000, Math.floor(Number(e.target.value) || 1))))}
              className="h-11 w-24 rounded-xl border border-sand-300 bg-white text-center font-semibold"
            />
            <button type="button" aria-label="Tambah" onClick={() => setCount((c) => Math.min(100000, c + 1))} className="rounded-xl bg-white p-3 ring-1 ring-sand-300 hover:bg-sand-50">
              <Plus className="size-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. Lokasi */}
      <section className="flex flex-col gap-3" data-error={!!errors.locationCategory}>
        <h2 className="text-sm font-bold text-ink-700">3 · Lokasi penemuan</h2>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-sand-200" data-testid="location-text">
            <MapPin className="size-4 text-forest-700" aria-hidden />
            {gpsState === 'locating' ? 'Mencari sinyal GPS…' : location ? formatCoord(location) : 'Belum ada titik lokasi'}
            {location?.accuracy ? <span className="text-ink-500">±{location.accuracy} m</span> : null}
          </span>
          <button type="button" onClick={locate} disabled={gpsState === 'locating'} className="flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1.5 font-semibold text-forest-800 hover:bg-forest-100">
            {gpsState === 'locating' ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Crosshair className="size-4" aria-hidden />}
            Gunakan GPS
          </button>
          {exifLocation && location !== exifLocation && (
            <button type="button" onClick={() => setLocation(exifLocation)} className="rounded-full bg-sand-200 px-3 py-1.5 font-semibold text-ink-700">
              Pakai lokasi dari foto
            </button>
          )}
        </div>
        {gpsError && <p className="text-sm text-amber-800">{gpsError}</p>}
        <Suspense fallback={<div className="h-52 animate-pulse rounded-2xl bg-sand-200" />}>
          <LocationPicker value={location} onChange={setLocation} kingdom={species?.taxonomy.kingdom} />
        </Suspense>
        <p className="text-xs text-ink-500">Ketuk peta atau geser penanda untuk menyesuaikan titik. GPS tetap bekerja tanpa internet.</p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="locationCategory" className="text-sm font-semibold text-ink-700">
              Kategori lokasi
            </label>
            <select
              id="locationCategory"
              value={locationCategory}
              onChange={(e) => {
                setLocationCategory(e.target.value)
                setErrors((er) => ({ ...er, locationCategory: '' }))
              }}
              className={`mt-1 h-12 w-full rounded-xl border bg-white px-3 ${errors.locationCategory ? 'border-red-400' : 'border-sand-300'}`}
            >
              <option value="">Pilih kategori…</option>
              {LOCATION_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            {fieldErr('locationCategory')}
          </div>
          <div>
            <label htmlFor="locationName" className="text-sm font-semibold text-ink-700">
              Nama tempat / destinasi <span className="font-normal text-ink-500">(opsional)</span>
            </label>
            <input
              id="locationName"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              maxLength={120}
              placeholder="mis. TN Komodo, Loh Buaya"
              className="mt-1 h-12 w-full rounded-xl border border-sand-300 bg-white px-3"
            />
          </div>
        </div>
      </section>

      {/* 4. Detail */}
      <section className="flex flex-col gap-3" data-error={!!errors.observedAt}>
        <h2 className="text-sm font-bold text-ink-700">4 · Detail</h2>
        <div>
          <label htmlFor="observedAt" className="text-sm font-semibold text-ink-700">
            Waktu pengamatan
          </label>
          <input
            id="observedAt"
            type="datetime-local"
            value={observedAt}
            max={toLocalInput(new Date())}
            onChange={(e) => setObservedAt(e.target.value)}
            className="mt-1 h-12 w-full rounded-xl border border-sand-300 bg-white px-3"
          />
          {fieldErr('observedAt')}
        </div>
        <div>
          <label htmlFor="notes" className="text-sm font-semibold text-ink-700">
            Catatan <span className="font-normal text-ink-500">(opsional)</span>
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={1000}
            rows={3}
            placeholder="Perilaku, kondisi cuaca, ciri khusus…"
            className="mt-1 w-full rounded-xl border border-sand-300 bg-white px-3 py-2"
          />
        </div>
      </section>

      <div className="sticky bottom-24 z-10">
        <button
          type="submit"
          disabled={saving || processing}
          className="w-full rounded-2xl bg-forest-800 px-5 py-4 font-semibold text-white shadow-lg shadow-forest-900/20 transition hover:bg-forest-700 disabled:opacity-60"
        >
          {saving ? 'Menyimpan…' : online ? 'Simpan observasi' : 'Simpan offline'}
        </button>
      </div>
    </form>
  )
}
