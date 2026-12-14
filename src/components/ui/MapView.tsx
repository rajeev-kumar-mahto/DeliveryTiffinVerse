import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useUiStore } from '@/lib/store/ui'
import { palettePrimary } from '@/lib/theme'

export interface MapMarker {
  lat: number
  lng: number
  label: string
}

const DEFAULT_MARKERS: MapMarker[] = [
  { lat: 28.6139, lng: 77.209, label: 'New Delhi' },
  { lat: 19.076, lng: 72.8777, label: 'Mumbai' },
  { lat: 13.0827, lng: 80.2707, label: 'Chennai' },
]

function dotIcon(primary: string) {
  return L.divIcon({
    className: 'asb-map-marker',
    html: `<span style="display:block;width:14px;height:14px;border-radius:50%;background:${primary};border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)"></span>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  })
}

export function MapView({ markers = DEFAULT_MARKERS, center = [22.5, 79.5], zoom = 5 }: { markers?: MapMarker[]; center?: [number, number]; zoom?: number }) {
  const palette = useUiStore((state) => state.palette)
  const ref = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)

  useEffect(() => {
    if (!ref.current || mapRef.current) return
    const map = L.map(ref.current, { scrollWheelZoom: false, attributionControl: false }).setView(center, zoom)
    mapRef.current = map
    // Local outline map — no external tile server (offline-safe, zero console errors).
    L.imageOverlay('/seed/india-map.svg', [
      [6.5, 66.5],
      [38.5, 98.5],
    ]).addTo(map)
    markers.forEach((marker) => L.marker([marker.lat, marker.lng], { icon: dotIcon(palettePrimary(palette)) }).addTo(map).bindPopup(marker.label))
    return () => {
      map.remove()
      mapRef.current = null
    }
    // Intentionally once: markers/center/zoom are demo props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <div ref={ref} className="rounded border" style={{ height: 320, width: '100%', zIndex: 0 }} role="application" aria-label="Map with office locations" />
}
