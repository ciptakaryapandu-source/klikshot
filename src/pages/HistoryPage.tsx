import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Camera, FileSpreadsheet, FileText, Filter, Loader2, RotateCcw, Search } from 'lucide-react'
import { ObservationCard } from '../components/ObservationCard'
import { useToast } from '../components/Toast'
import { LOCATION_CATEGORIES, locationCategoryLabel } from '../data/locationCategories'
import { KINGDOM_LABEL, type Kingdom } from '../data/species'
import { useProfile } from '../hooks/useAuth'
import { useMyObservations } from '../hooks/useObservations'
import { filterObservations, toYMD, type ObservationFilter } from '../lib/filters'
import { formatDate, formatShortDate } from '../lib/format'
import type { Observation } from '../lib/types'

const PRESETS = [
  { id: '7', label: '7 hari', days: 7 },
  { id: '30', label: '30 hari', days: 30 },
  { id: 'month', label: 'Bulan ini', days: 0 },
] as const

function describeFilter(f: ObservationFilter): string {
  const parts: string[] = []
  if (f.from || f.to) {
    const from = f.from ? formatShortDate(new Date(`${f.from}T00:00`)) : 'awal'
    const to = f.to ? formatShortDate(new Date(`${f.to}T00:00`)) : 'sekarang'
    parts.push(`${from} – ${to}`)
  }
  if (f.locationCategory) parts.push(locationCategoryLabel(f.locationCategory))
  if (f.kingdom) parts.push(KINGDOM_LABEL[f.kingdom])
  if (f.search) parts.push(`"${f.search}"`)
  return parts.length ? parts.join(', ') : 'Semua data'
}

export default function HistoryPage() {
  const { profile } = useProfile()
  const { list, loading, error } = useMyObservations()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [exporting, setExporting] = useState<'pdf' | 'xlsx' | null>(null)

  const filter: ObservationFilter = {
    from: params.get('dari') ?? '',
    to: params.get('sampai') ?? '',
    locationCategory: params.get('kategori') ?? '',
    kingdom: (params.get('kelompok') as Kingdom | null) ?? '',
    search: params.get('cari') ?? '',
  }
  const active = Boolean(filter.from || filter.to || filter.locationCategory || filter.kingdom || filter.search)

  function set(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  function preset(days: number) {
    const now = new Date()
    const from = days === 0 ? new Date(now.getFullYear(), now.getMonth(), 1) : new Date(now.getTime() - (days - 1) * 86400000)
    const next = new URLSearchParams(params)
    next.set('dari', toYMD(from))
    next.set('sampai', toYMD(now))
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => filterObservations(list, filter), [list, filter.from, filter.to, filter.locationCategory, filter.kingdom, filter.search])

  const byDay = useMemo(() => {
    const groups = new Map<string, Observation[]>()
    for (const o of filtered) {
      const k = toYMD(o.observedAt)
      if (!groups.has(k)) groups.set(k, [])
      groups.get(k)!.push(o)
    }
    return [...groups.entries()]
  }, [filtered])

  async function doExport(kind: 'pdf' | 'xlsx') {
    setExporting(kind)
    try {
      const { exportExcel, exportPdf } = await import('../lib/export')
      const meta = { username: profile.username, filterSummary: describeFilter(filter) }
      await (kind === 'pdf' ? exportPdf(filtered, meta) : exportExcel(filtered, meta))
      toast.show(`${filtered.length} observasi diekspor ke ${kind === 'pdf' ? 'PDF' : 'Excel'}.`, 'success')
    } catch (e) {
      toast.show(`Ekspor gagal: ${(e as Error).message}`, 'error')
    } finally {
      setExporting(null)
    }
  }

  const input = 'h-11 w-full rounded-xl border border-sand-300 bg-white px-3 text-sm'

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-forest-900">Riwayat observasi</h1>
          <p className="text-sm text-ink-500">
            {loading ? 'Memuat…' : active ? `${filtered.length} dari ${list.length} observasi` : `${list.length} observasi oleh @${profile.username}`}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => doExport('pdf')}
            disabled={!filtered.length || !!exporting}
            className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm font-semibold ring-1 ring-sand-300 hover:bg-sand-50 disabled:opacity-50"
          >
            {exporting === 'pdf' ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <FileText className="size-4 text-red-700" aria-hidden />}
            Ekspor PDF
          </button>
          <button
            type="button"
            onClick={() => doExport('xlsx')}
            disabled={!filtered.length || !!exporting}
            className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm font-semibold ring-1 ring-sand-300 hover:bg-sand-50 disabled:opacity-50"
          >
            {exporting === 'xlsx' ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <FileSpreadsheet className="size-4 text-forest-700" aria-hidden />}
            Ekspor Excel
          </button>
        </div>
      </div>

      <section aria-label="Filter riwayat" className="rounded-2xl border border-sand-200 bg-white p-3">
        <div className="mb-3 flex items-center gap-2 rounded-xl bg-sand-100 px-3">
          <Search className="size-4 text-ink-500" aria-hidden />
          <input
            value={filter.search}
            onChange={(e) => set('cari', e.target.value)}
            placeholder="Cari jenis atau tempat…"
            aria-label="Cari jenis atau tempat"
            className="h-10 flex-1 bg-transparent text-sm outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <label className="text-xs font-semibold text-ink-500">
            Dari tanggal
            <input type="date" value={filter.from} max={filter.to || undefined} onChange={(e) => set('dari', e.target.value)} className={`${input} mt-1`} />
          </label>
          <label className="text-xs font-semibold text-ink-500">
            Sampai tanggal
            <input type="date" value={filter.to} min={filter.from || undefined} onChange={(e) => set('sampai', e.target.value)} className={`${input} mt-1`} />
          </label>
          <label className="text-xs font-semibold text-ink-500">
            Kategori lokasi
            <select value={filter.locationCategory} onChange={(e) => set('kategori', e.target.value)} className={`${input} mt-1`}>
              <option value="">Semua lokasi</option>
              {LOCATION_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-ink-500">
            Kelompok
            <select value={filter.kingdom} onChange={(e) => set('kelompok', e.target.value)} className={`${input} mt-1`}>
              <option value="">Flora & fauna</option>
              <option value="Animalia">Fauna saja</option>
              <option value="Plantae">Flora saja</option>
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Filter className="size-4 text-ink-500" aria-hidden />
          {PRESETS.map((p) => (
            <button key={p.id} type="button" onClick={() => preset(p.days)} className="rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-ink-700 hover:bg-sand-200">
              {p.label}
            </button>
          ))}
          {active && (
            <button type="button" onClick={() => setParams({}, { replace: true })} className="ml-auto flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-forest-700 hover:bg-forest-50">
              <RotateCcw className="size-3.5" aria-hidden /> Reset filter
            </button>
          )}
        </div>
      </section>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800">Gagal memuat data: {error}</p>}

      {!loading && list.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-sand-300 px-6 py-12 text-center">
          <Camera className="size-10 text-forest-600" aria-hidden />
          <p className="font-display text-xl font-bold">Belum ada temuan</p>
          <p className="max-w-xs text-sm text-ink-500">Mulai jelajahi sekitar dan potret flora atau fauna pertamamu.</p>
          <Link to="/potret" className="rounded-2xl bg-forest-800 px-5 py-3 font-semibold text-white hover:bg-forest-700">
            Potret temuan pertama
          </Link>
        </div>
      )}

      {!loading && list.length > 0 && filtered.length === 0 && (
        <p className="rounded-2xl bg-white p-6 text-center text-sm text-ink-500">Tidak ada observasi yang cocok dengan filter.</p>
      )}

      {byDay.map(([day, items]) => (
        <section key={day} aria-label={formatDate(items[0].observedAt)}>
          <h2 className="mb-2 text-xs font-bold tracking-wide text-ink-500 uppercase">{formatDate(items[0].observedAt)}</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {items.map((o) => (
              <ObservationCard key={o.id} o={o} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
