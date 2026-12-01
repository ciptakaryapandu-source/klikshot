import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import type { Kingdom } from '../data/species'
import type { GeoPoint } from '../lib/types'
import { pinIcon, TILE_ATTRIBUTION, TILE_URL } from './mapIcons'

export default function MiniMap({ point, kingdom }: { point: GeoPoint; kingdom: Kingdom }) {
  return (
    <MapContainer center={[point.lat, point.lng]} zoom={14} className="h-56 w-full rounded-2xl" scrollWheelZoom={false}>
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
      <Marker position={[point.lat, point.lng]} icon={pinIcon(kingdom)} />
    </MapContainer>
  )
}
