import { useEffect } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import type { Marker as LMarker } from 'leaflet'
import type { GeoPoint } from '../lib/types'
import { INDONESIA_CENTER, pinIcon, TILE_ATTRIBUTION, TILE_URL } from './mapIcons'
import type { Kingdom } from '../data/species'

function Recenter({ value }: { value: GeoPoint | null }) {
  const map = useMap()
  useEffect(() => {
    if (value) map.setView([value.lat, value.lng], Math.max(map.getZoom(), 15), { animate: true })
  }, [value, map])
  return null
}

function ClickToSet({ onChange }: { onChange: (p: GeoPoint) => void }) {
  useMapEvents({
    click(e) {
      onChange({ lat: e.latlng.lat, lng: e.latlng.lng, accuracy: null })
    },
  })
  return null
}

export default function LocationPicker({
  value,
  onChange,
  kingdom,
}: {
  value: GeoPoint | null
  onChange: (p: GeoPoint) => void
  kingdom?: Kingdom
}) {
  return (
    <MapContainer
      center={value ? [value.lat, value.lng] : INDONESIA_CENTER}
      zoom={value ? 15 : 4}
      className="h-52 w-full rounded-2xl"
      attributionControl
      scrollWheelZoom={false}
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
      <Recenter value={value} />
      <ClickToSet onChange={onChange} />
      {value && (
        <Marker
          position={[value.lat, value.lng]}
          icon={pinIcon(kingdom ?? 'neutral')}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const ll = (e.target as LMarker).getLatLng()
              onChange({ lat: ll.lat, lng: ll.lng, accuracy: null })
            },
          }}
        />
      )}
    </MapContainer>
  )
}
