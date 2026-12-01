import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Table2 } from 'lucide-react'
import { ChartCard, ChartTooltip, INK, KINGDOM_COLOR, LegendRow, SERIES, StatTile, useStableColors } from '../components/charts'
import { LOCATION_CATEGORIES } from '../data/locationCategories'
import { useObservationsByScope } from '../hooks/useObservations'
import {
  byLocationCategory,
  inRange,
  periodStart,
  pickGranularity,
  speciesTrend,
  summarize,
  topSpecies,
  trendByKingdom,
  type Period,
} from '../lib/analytics'
import { formatCompact, formatNumber } from '../lib/format'
import type { Scope } from '../lib/observations'

const PERIODS: { id: Period; label: string }[] = [
  { id: '30d', label: '30 hari' },
  { id: '90d', label: '90 hari' },
  { id: '12m', label: '12 bulan' },
  { id: 'all', label: 'Semua' },
]

const axisTick = { fill: INK.secondary, fontSize: 11 }

export default function DashboardPage() {
  const [scope, setScope] = useState<Scope>('all')
  const [period, setPeriod] = useState<Period>('12m')
  const [category, setCategory] = useState('')
  const [focus, setFocus] = useState('')
  const [showTable, setShowTable] = useState(false)
  const { list: raw, loading } = useObservationsByScope(scope)

  const now = useMemo(() => new Date(), [raw])
  const scoped = useMemo(() => (category ? raw.filter((o) => o.locationCategory === category) : raw), [raw, category])
  const start = useMemo(() => periodStart(period, scoped, now), [period, scoped, now])
  const g = pickGranularity(start, now)
  const list = useMemo(() => inRange(scoped, start, now), [scoped, start, now])

  const summary = useMemo(() => summarize(list), [list])
  const kingdomTrend = useMemo(() => trendByKingdom(list, start, now, g), [list, start, now, g])
  const top = useMemo(() => topSpecies(list, 10), [list])
  const allSpecies = useMemo(() => topSpecies(list, 999), [list])
  const trendIds = useMemo(() => (focus && allSpecies.some((s) => s.speciesId === focus) ? [focus] : top.slice(0, 5).map((s) => s.speciesId)), [focus, allSpecies, top])
  const colors = useStableColors(trendIds)
  const sTrend = useMemo(() => speciesTrend(list, trendIds, start, now, g), [list, trendIds, start, now, g])
  const names = useMemo(() => Object.fromEntries(allSpecies.map((s) => [s.speciesId, s.commonName])), [allSpecies])
  const categories = useMemo(() => byLocationCategory(list), [list])

  const seg = (on: boolean) => `rounded-full px-3 py-1.5 text-xs font-semibold transition ${on ? 'bg-forest-800 text-white' : 'text-ink-700 hover:bg-sand-100'}`
  const unitLabel = g === 'week' ? 'per minggu' : 'per bulan'
  const faunaPct = summary.individuals ? Math.round((summary.fauna / summary.individuals) * 100) : 0

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold text-forest-900">Dasbor analitik</h1>
        <p className="text-sm text-ink-500">Tren populasi jenis berdasarkan jumlah individu yang tercatat pengunjung.</p>
      </div>

      {/* Filter: satu baris di atas semua grafik */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-full bg-white p-1 ring-1 ring-sand-200" role="group" aria-label="Cakupan data">
          <button type="button" className={seg(scope === 'all')} aria-pressed={scope === 'all'} onClick={() => setScope('all')}>
            Semua pengunjung
          </button>
          <button type="button" className={seg(scope === 'mine')} aria-pressed={scope === 'mine'} onClick={() => setScope('mine')}>
            Saya
          </button>
        </div>
        <div className="flex rounded-full bg-white p-1 ring-1 ring-sand-200" role="group" aria-label="Periode">
          {PERIODS.map((p) => (
            <button key={p.id} type="button" className={seg(period === p.id)} aria-pressed={period === p.id} onClick={() => setPeriod(p.id)}>
              {p.label}
            </button>
          ))}
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Kategori lokasi"
          className="h-9 rounded-full bg-white px-3 text-xs font-semibold ring-1 ring-sand-200"
        >
          <option value="">Semua lokasi</option>
          {LOCATION_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Individu tercatat" value={formatCompact(summary.individuals)} />
        <StatTile label="Observasi" value={formatCompact(summary.observations)} />
        <StatTile label="Jenis teridentifikasi" value={formatNumber(summary.species)} />
        <StatTile label={scope === 'all' ? 'Pengunjung kontributor' : 'Kategori lokasi dikunjungi'} value={formatNumber(scope === 'all' ? summary.contributors : categories.length)} />
      </div>

      {summary.individuals > 0 && (
        <div className="rounded-2xl border border-sand-200 bg-white p-4">
          <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full" role="img" aria-label={`Fauna ${faunaPct}%, flora ${100 - faunaPct}%`}>
            {summary.fauna > 0 && <span className="h-full rounded-full" style={{ width: `${faunaPct}%`, background: KINGDOM_COLOR.Animalia }} />}
            {summary.flora > 0 && <span className="h-full flex-1 rounded-full" style={{ background: KINGDOM_COLOR.Plantae }} />}
          </div>
          <div className="mt-2 flex justify-between text-xs text-ink-700">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: KINGDOM_COLOR.Animalia }} aria-hidden />
              Fauna · {formatNumber(summary.fauna)} ({faunaPct}%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: KINGDOM_COLOR.Plantae }} aria-hidden />
              Flora · {formatNumber(summary.flora)} ({100 - faunaPct}%)
            </span>
          </div>
        </div>
      )}

      {!loading && list.length === 0 ? (
        <p className="rounded-3xl border-2 border-dashed border-sand-300 p-10 text-center text-sm text-ink-500">Belum ada data observasi pada periode & filter ini.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ChartCard title="Tren individu tercatat" subtitle={`Fauna vs flora, ${unitLabel}`}>
            <LegendRow
              items={[
                { key: 'Animalia', label: 'Fauna', color: KINGDOM_COLOR.Animalia },
                { key: 'Plantae', label: 'Flora', color: KINGDOM_COLOR.Plantae },
              ]}
            />
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={kingdomTrend} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
                  <CartesianGrid vertical={false} stroke={INK.grid} />
                  <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={{ stroke: INK.axis }} minTickGap={16} />
                  <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} tickFormatter={formatCompact} />
                  <Tooltip cursor={{ stroke: INK.axis }} content={<ChartTooltip names={{ Animalia: 'Fauna', Plantae: 'Flora' }} />} />
                  {(['Animalia', 'Plantae'] as const).map((k) => (
                    <Line key={k} type="linear" dataKey={k} stroke={KINGDOM_COLOR[k]} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={false} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Tren populasi jenis"
            subtitle={focus ? `Individu ${names[focus] ?? ''} ${unitLabel}` : `5 jenis teratas, individu ${unitLabel}`}
            actions={
              <div className="flex items-center gap-2">
                <select value={focus} onChange={(e) => setFocus(e.target.value)} aria-label="Pilih jenis" className="h-8 max-w-40 rounded-full bg-sand-100 px-2 text-xs font-semibold">
                  <option value="">5 jenis teratas</option>
                  {allSpecies.map((s) => (
                    <option key={s.speciesId} value={s.speciesId}>
                      {s.commonName}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowTable((v) => !v)}
                  aria-pressed={showTable}
                  className={`rounded-full p-1.5 ${showTable ? 'bg-forest-800 text-white' : 'bg-sand-100 text-ink-700'}`}
                  aria-label="Tampilkan tabel"
                >
                  <Table2 className="size-4" />
                </button>
              </div>
            }
          >
            <LegendRow items={trendIds.map((id) => ({ key: id, label: names[id] ?? id, color: colors[id] ?? SERIES[0] }))} />
            {showTable ? (
              <div className="max-h-60 overflow-auto">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-white text-left text-ink-500">
                    <tr>
                      <th className="py-1 pr-2 font-semibold">Periode</th>
                      {trendIds.map((id) => (
                        <th key={id} className="px-2 py-1 text-right font-semibold">
                          {names[id]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {sTrend.map((r) => (
                      <tr key={r.key} className="border-t border-sand-200">
                        <td className="py-1 pr-2">{r.label}</td>
                        {trendIds.map((id) => (
                          <td key={id} className="px-2 py-1 text-right">
                            {formatNumber(Number(r[id]))}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sTrend} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
                    <CartesianGrid vertical={false} stroke={INK.grid} />
                    <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={{ stroke: INK.axis }} minTickGap={16} />
                    <YAxis allowDecimals={false} tick={axisTick} tickLine={false} axisLine={false} tickFormatter={formatCompact} />
                    <Tooltip cursor={{ stroke: INK.axis }} content={<ChartTooltip names={names} />} />
                    {trendIds.map((id) => (
                      <Line key={id} type="linear" dataKey={id} name={names[id]} stroke={colors[id]} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={false} />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>

          <ChartCard title="Jenis paling sering dijumpai" subtitle="Total individu tercatat">
            <div style={{ height: Math.max(120, top.length * 34) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={top} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="commonName" width={130} tick={{ ...axisTick, fill: INK.primary }} tickLine={false} axisLine={{ stroke: INK.axis }} />
                  <Tooltip cursor={{ fill: '#f6f4ec' }} content={<ChartTooltip names={{ individuals: 'Individu' }} />} />
                  <Bar dataKey="individuals" fill={SERIES[0]} barSize={18} radius={[0, 4, 4, 0]} isAnimationActive={false}>
                    <LabelList dataKey="individuals" position="right" fill={INK.primary} fontSize={11} formatter={(v: unknown) => formatNumber(Number(v))} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="Sebaran per kategori lokasi" subtitle="Total individu tercatat per habitat">
            <div style={{ height: Math.max(120, categories.length * 34) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categories} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="label" width={150} tick={{ ...axisTick, fill: INK.primary }} tickLine={false} axisLine={{ stroke: INK.axis }} />
                  <Tooltip cursor={{ fill: '#f6f4ec' }} content={<ChartTooltip names={{ individuals: 'Individu' }} />} />
                  <Bar dataKey="individuals" fill={SERIES[0]} barSize={18} radius={[0, 4, 4, 0]} isAnimationActive={false}>
                    <LabelList dataKey="individuals" position="right" fill={INK.primary} fontSize={11} formatter={(v: unknown) => formatNumber(Number(v))} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      )}
    </div>
  )
}
