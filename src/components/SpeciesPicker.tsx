import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Mountain, PawPrint, Search, Sprout, X } from 'lucide-react'
import { AREAS, groupSpecies, KINGDOM_LABEL, searchSpecies, SPECIES, speciesInArea, type Kingdom, type Species } from '../data/species'

type Tab = 'all' | Kingdom

const AREA_KEY = 'klikshot:speciesArea'

function readArea(): string {
  try {
    const v = localStorage.getItem(AREA_KEY) ?? ''
    return AREAS.some((a) => a.id === v) ? v : ''
  } catch {
    return ''
  }
}

export function KingdomIcon({ kingdom, className = 'size-4' }: { kingdom: Kingdom; className?: string }) {
  return kingdom === 'Animalia' ? <PawPrint className={className} aria-hidden /> : <Sprout className={className} aria-hidden />
}

export function SpeciesPicker({ value, onChange }: { value: Species | null; onChange: (s: Species) => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [tab, setTab] = useState<Tab>('all')
  const [area, setArea] = useState(readArea)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()

  const groups = useMemo(() => {
    const byKingdom = tab === 'all' ? SPECIES : SPECIES.filter((s) => s.taxonomy.kingdom === tab)
    const base = area ? speciesInArea(area, byKingdom) : byKingdom
    return groupSpecies(searchSpecies(q, base))
  }, [q, tab, area])

  function chooseArea(id: string) {
    setArea(id)
    try {
      localStorage.setItem(AREA_KEY, id)
    } catch {
      /* abaikan */
    }
  }

  const activeArea = AREAS.find((a) => a.id === area)

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  function pick(s: Species) {
    onChange(s)
    setOpen(false)
    setQ('')
  }

  return (
    <>
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        data-testid="species-picker"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-2xl border border-sand-300 bg-white px-4 py-3 text-left transition hover:border-forest-400 focus-visible:ring-2 focus-visible:ring-forest-300 focus-visible:outline-none"
      >
        {value ? (
          <>
            <span
              className={`flex size-9 items-center justify-center rounded-xl ${value.taxonomy.kingdom === 'Animalia' ? 'bg-fauna-soft text-[#b8461a]' : 'bg-flora-soft text-[#007a62]'}`}
            >
              <KingdomIcon kingdom={value.taxonomy.kingdom} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{value.commonName}</span>
              <span className="sci block truncate text-sm text-ink-500">{value.scientificName}</span>
            </span>
          </>
        ) : (
          <span className="flex-1 text-ink-500">Pilih jenis flora / fauna…</span>
        )}
        <ChevronDown className="size-5 text-ink-500" aria-hidden />
      </button>

      {open && (
        <div className="fixed inset-0 z-[3000] flex items-end justify-center bg-ink-900/40 sm:items-center" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pilih jenis"
            onClick={(e) => e.stopPropagation()}
            className="sheet-in flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            <div className="flex shrink-0 items-center gap-2 border-b border-sand-200 p-3">
              <div className="flex flex-1 items-center gap-2 rounded-xl bg-sand-100 px-3">
                <Search className="size-4 text-ink-500" aria-hidden />
                <input
                  ref={inputRef}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Cari nama umum, ilmiah, atau famili…"
                  aria-label="Cari jenis"
                  className="h-11 flex-1 bg-transparent outline-none"
                />
              </div>
              <button type="button" onClick={() => setOpen(false)} className="rounded-xl p-2 text-ink-500 hover:bg-sand-100" aria-label="Tutup">
                <X className="size-5" />
              </button>
            </div>
            <div className="flex shrink-0 gap-2 px-3 pt-3" role="tablist" aria-label="Kelompok">
              {(['all', 'Animalia', 'Plantae'] as Tab[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${tab === t ? 'bg-forest-800 text-white' : 'bg-sand-100 text-ink-700 hover:bg-sand-200'}`}
                >
                  {t === 'all' ? 'Semua' : KINGDOM_LABEL[t]}
                </button>
              ))}
            </div>
            <div className="flex shrink-0 gap-2 overflow-x-auto px-3 pt-2 pb-1" role="group" aria-label="Kawasan">
              <button
                type="button"
                aria-pressed={!area}
                onClick={() => chooseArea('')}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${!area ? 'bg-forest-100 text-forest-800 ring-1 ring-forest-300' : 'bg-white text-ink-700 ring-1 ring-sand-200 hover:bg-sand-100'}`}
              >
                Semua kawasan
              </button>
              {AREAS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={area === a.id}
                  onClick={() => chooseArea(a.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${area === a.id ? 'bg-forest-100 text-forest-800 ring-1 ring-forest-300' : 'bg-white text-ink-700 ring-1 ring-sand-200 hover:bg-sand-100'}`}
                >
                  <Mountain className="size-3.5" aria-hidden />
                  {a.shortName}
                  <span className="text-ink-500">{a.speciesIds.length}</span>
                </button>
              ))}
            </div>
            {activeArea && <p className="shrink-0 px-4 pt-1 text-xs text-ink-500">Jenis yang tercatat di {activeArea.name}.</p>}
            <div id={listId} role="listbox" aria-label="Daftar jenis" className="flex-1 overflow-y-auto overscroll-contain p-3">
              {groups.length === 0 && <p className="p-6 text-center text-sm text-ink-500">Tidak ada jenis yang cocok dengan “{q}”.</p>}
              {groups.map((k) => (
                <div key={k.kingdom}>
                  {k.groups.map((g) => (
                    <div key={g.name} className="mb-3">
                      <p className="sticky top-0 z-10 flex items-center gap-1.5 bg-white py-1.5 text-xs font-bold tracking-wide text-ink-500 uppercase">
                        <KingdomIcon kingdom={k.kingdom} className="size-3.5" />
                        {KINGDOM_LABEL[k.kingdom]} · {g.name}
                      </p>
                      <ul>
                        {g.items.map((s) => {
                          const selected = value?.id === s.id
                          return (
                            <li key={s.id}>
                              <button
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onClick={() => pick(s)}
                                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-sand-100 ${selected ? 'bg-forest-50' : ''}`}
                              >
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate font-semibold">{s.commonName}</span>
                                  <span className="sci block truncate text-sm text-ink-500">
                                    {s.scientificName} · <span className="font-sans not-italic">{s.taxonomy.family}</span>
                                  </span>
                                </span>
                                {selected && <Check className="size-4 text-forest-700" aria-hidden />}
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
