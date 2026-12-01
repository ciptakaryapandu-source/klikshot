import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import L from '../lib/leaflet'
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import { Crosshair, Layers, Loader2 } from 'lucide-react'
import { INDONESIA_CENTER, pinIcon, TILE_ATTRIBUTION, TILE_URL } from '../components/mapIcons'
import { LOCATION_CATEGORIES, locationCategoryLabel } from '../data/locationCategories'
import type { Kingdom } from '../data/species'
import { useObservationsByScope } from '../hooks/useObservations'
import { getCurrentPosition } from '../lib/geo'
import { escapeHtml, formatShortDate } from '../lib/format'
import type { Scope } from '../lib/observations'
import type { Observation } from '../lib/types'

function popupHtml(o: Observation): string {
  return `
    <div>
      <img src="${o.thumbnail}" alt="" style="width:100%;height:130px;object-fit:cover;display:block;background:#ebe6d6" />
      <div style="padding:10px 12px 12px">
        <div style="font-weight:700;font-size:15px;color:#1c2520">${escapeHtml(o.commonName)}${o.count > 1 ? ` <span style="font-weight:500;color:#66736b">×${o.count}</span>` : ''}</div>
        <div class="sci" style="color:#66736b;font-size:13px">${escapeHtml(o.scientificName)}</div>
        <div style="margin-top:6px;font-size:12px;color:#3e4a43">${escapeHtml(locationCategoryLabel(o.locationCategory))}${o.locationName ? ` · ${escapeHtml(o.locationName)}` : ''}</div>
        <div style="font-size:12px;color:#66736b">${formatShortDate(o.observedAt)} · @${escapeHtml(o.username)}</div>
        <a href="/observasi/${encodeURIComponent(o.id)}" data-obs="${encodeURIComponent(o.id)}" style="display:inline-block;margin-top:8px;font-weight:700;font-size:13px;color:#14532d">Lihat detail →</a>
      </div>
    </div>`
}

export default function MapPage() {
  const [scope, setScope] = useState<Scope>('all')
  const [kingdom, setKingdom] = useState<Kingdom | ''>('')
  const [category, setCategory] = useState('')
  const { list, loading, fromCache } = useObservationsByScope(scope)
  const navigate = useNavigate()
  const elRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const clusterRef = useRef<L.MarkerClusterGroup | null>(null)
  const fittedRef = useRef<string>('')
  const [locating, setLocating] = useState(false)

  const points = useMemo(
    () => list.filter((o) => o.location && (!kingdom || o.kingdom === kingdom) && (!category || o.locationCategory === category)),
    [list, kingdom, category],
  )

  useEffect(() => {
    if (!elRef.current) return
    const map = L.map(elRef.current, { zoomControl: false }).setView(INDONESIA_CENTER, 5)
    L.control.zoom({ position: 'bottomright' }).addTo(map)
    L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map)
    const cluster = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 48 })
    map.addLayer(cluster)
    mapRef.current = map
    clusterRef.current = cluster
    return () => {
      map.remove()
      mapRef.current = null
      clusterRef.current = null
    }
  }, [])

  // Tautan "Lihat detail" di popup → navigasi SPA (tanpa muat ulang).
  useEffect(() => {
    const el = elRef.current
    if (!el) return
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[data-obs]')
      if (!a) return
      e.preventDefault()
      navigate(`/observasi/${a.getAttribute('data-obs')}`)
    }
    el.addEventListener('click', onClick)
    return () => el.removeEventListener('click', onClick)
  }, [navigate])

  useEffect(() => {
    const cluster = clusterRef.current
    const map = mapRef.current
    if (!cluster || !map) return
    cluster.clearLayers()
    const markers = points.map((o) =>
      L.marker([o.location!.lat, o.location!.lng], { icon: pinIcon(o.kingdom), title: o.commonName }).bindPopup(popupHtml(o), { maxWidth: 240 }),
    )
    cluster.addLayers(markers)
    // Sesuaikan tampilan sekali per filter, setelah data server tiba (atau langsung bila offline).
    const key = `${scope}|${kingdom}|${category}`
    const settled = !fromCache || !navigator.onLine
    if (markers.length && settled && fittedRef.current !== key) {
      fittedRef.current = key
      map.fitBounds(cluster.getBounds(), { padding: [48, 48], maxZoom: 14 })
    }
  }, [points, scope, kingdom, category, fromCache])

  async function locateMe() {
    setLocating(true)
    try {
      const p = await getCurrentPosition()
      mapRef.current?.setView([p.lat, p.lng], 14)
      L.circleMarker([p.lat, p.lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#257de0', fillOpacity: 1 }).addTo(mapRef.current!)
    } catch {
      /* abaikan */
    } finally {
      setLocating(false)
    }
  }

  const seg = (on: boolean) => `rounded-full px-3 py-1.5 text-xs font-semibold transition ${on ? 'bg-forest-800 text-white' : 'text-ink-700 hover:bg-sand-100'}`

  return (
    <div className="relative h-[calc(100dvh-3.5rem)]">
      <div ref={elRef} className="ks-map absolute inset-0 z-0" data-testid="map" />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] flex flex-col gap-2 p-3">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="flex rounded-full bg-white p-1 shadow-md" role="group" aria-label="Cakupan data">
            <button type="button" className={seg(scope === 'all')} aria-pressed={scope === 'all'} onClick={() => setScope('all')}>
              Semua pengunjung
            </button>
            <button type="button" className={seg(scope === 'mine')} aria-pressed={scope === 'mine'} onClick={() => setScope('mine')}>
              Temuan saya
            </button>
          </div>
          <div className="flex rounded-full bg-white p-1 shadow-md" role="group" aria-label="Kelompok">
            {([['', 'Semua'], ['Animalia', 'Fauna'], ['Plantae', 'Flora']] as const).map(([k, label]) => (
              <button key={k} type="button" className={seg(kingdom === k)} aria-pressed={kingdom === k} onClick={() => setKingdom(k)}>
                {k && <span className="mr-1 inline-block size-2 rounded-full" style={{ background: k === 'Animalia' ? '#f47230' : '#00b894' }} aria-hidden />}
                {label}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-1 rounded-full bg-white py-1 pr-1 pl-3 shadow-md">
            <Layers className="size-3.5 text-ink-500" aria-hidden />
            <span className="sr-only">Kategori lokasi</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-full bg-transparent py-1 pr-2 text-xs font-semibold outline-none">
              <option value="">Semua lokasi</option>
              {LOCATION_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <span className="pointer-events-auto self-start rounded-full bg-ink-900/80 px-3 py-1 text-xs font-semibold text-white" data-testid="map-count">
          {loading ? 'Memuat…' : `${points.length} titik temuan`}
        </span>
      </div>

      <button
        type="button"
        onClick={locateMe}
        className="absolute right-3 bottom-[13.5rem] z-[500] rounded-full bg-white p-3 text-forest-800 shadow-md hover:bg-sand-50"
        aria-label="Lokasi saya"
      >
        {locating ? <Loader2 className="size-5 animate-spin" /> : <Crosshair className="size-5" />}
      </button>
    </div>
  )
}
