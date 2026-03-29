"use client"

import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
})

interface Props {
  latitude: number
  longitude: number
  gpxPoints?: { lat: number; lng: number; ele: number }[]
}

export default function TrailMap({ latitude, longitude, gpxPoints }: Props) {
  const polyline: [number, number][] = gpxPoints
    ? gpxPoints.map((p) => [p.lat, p.lng])
    : []

  return (
    <MapContainer
      center={[latitude, longitude]}
      zoom={12}
      style={{ height: "400px", width: "100%" }}
      className="z-0"
    >
      <TileLayer
        attribution="&copy; OpenTopoMap (CC-BY-SA)"
        url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[latitude, longitude]} />
      {polyline.length > 0 && (
        <Polyline positions={polyline} color="#3b82f6" weight={3} />
      )}
    </MapContainer>
  )
}
