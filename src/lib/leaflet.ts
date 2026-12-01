// leaflet.markercluster membutuhkan `L` global saat dimuat.
import L from 'leaflet'
;(window as unknown as { L: typeof L }).L = L
export default L
