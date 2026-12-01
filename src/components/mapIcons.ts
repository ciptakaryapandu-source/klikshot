import L from 'leaflet'
import type { Kingdom } from '../data/species'

const FILL: Record<Kingdom | 'neutral', string> = {
  Animalia: '#f47230',
  Plantae: '#00b894',
  neutral: '#14532d',
}

const cache = new Map<string, L.DivIcon>()

export function pinIcon(kind: Kingdom | 'neutral' = 'neutral'): L.DivIcon {
  const hit = cache.get(kind)
  if (hit) return hit
  const icon = L.divIcon({
    className: 'ks-pin',
    iconSize: [30, 40],
    iconAnchor: [15, 38],
    popupAnchor: [0, -34],
    html: `<svg width="30" height="40" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 39C15 39 28 24.5 28 14.5A13 13 0 0 0 2 14.5C2 24.5 15 39 15 39Z" fill="${FILL[kind]}" stroke="#fff" stroke-width="2.5"/><circle cx="15" cy="14.5" r="5" fill="#fff"/></svg>`,
  })
  cache.set(kind, icon)
  return icon
}

export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
/** Titik tengah Indonesia sebagai tampilan awal peta. */
export const INDONESIA_CENTER: [number, number] = [-2.5, 118]
