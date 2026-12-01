import type { GeoPoint } from './types'

/** GPS tetap bekerja tanpa internet karena memakai sensor perangkat. */
export function getCurrentPosition(timeout = 20000): Promise<GeoPoint> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Perangkat tidak mendukung GPS.'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy) }),
      (err) => {
        const msg =
          err.code === err.PERMISSION_DENIED
            ? 'Izin lokasi ditolak. Aktifkan izin lokasi atau pilih titik di peta.'
            : err.code === err.TIMEOUT
              ? 'GPS terlalu lama merespons. Coba lagi di area terbuka atau pilih titik di peta.'
              : 'Lokasi tidak tersedia. Pilih titik secara manual di peta.'
        reject(new Error(msg))
      },
      { enableHighAccuracy: true, timeout, maximumAge: 30000 },
    )
  })
}

export function formatCoord(p: GeoPoint): string {
  return `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`
}
