export const LOCATION_CATEGORIES = [
  { id: 'hutan', label: 'Hutan' },
  { id: 'gunung', label: 'Gunung & Dataran Tinggi' },
  { id: 'pantai', label: 'Pantai' },
  { id: 'laut', label: 'Laut & Terumbu Karang' },
  { id: 'mangrove', label: 'Mangrove' },
  { id: 'perairan-tawar', label: 'Danau & Sungai' },
  { id: 'savana', label: 'Savana & Padang Rumput' },
  { id: 'gua', label: 'Gua & Karst' },
  { id: 'kebun-raya', label: 'Kebun Raya & Taman Kota' },
  { id: 'perkebunan', label: 'Perkebunan & Sawah' },
  { id: 'perkotaan', label: 'Permukiman & Perkotaan' },
  { id: 'lainnya', label: 'Lainnya' },
] as const

export type LocationCategoryId = (typeof LOCATION_CATEGORIES)[number]['id']

const LABELS = new Map<string, string>(LOCATION_CATEGORIES.map((c) => [c.id, c.label]))

export function locationCategoryLabel(id: string): string {
  return LABELS.get(id) ?? id
}
