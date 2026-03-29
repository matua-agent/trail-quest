'use client';

import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix leaflet default marker icons
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface Props {
  latitude: number;
  longitude: number;
  name: string;
  gpxData?: string;
}

function parseGpxToPolyline(gpxData: string): [number, number][] {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(gpxData, 'text/xml');
    const trkpts = doc.querySelectorAll('trkpt');
    const points: [number, number][] = [];
    trkpts.forEach(pt => {
      const lat = parseFloat(pt.getAttribute('lat') || '0');
      const lon = parseFloat(pt.getAttribute('lon') || '0');
      if (!isNaN(lat) && !isNaN(lon)) {
        points.push([lat, lon]);
      }
    });
    return points;
  } catch {
    return [];
  }
}

export default function TrailMap({ latitude, longitude, name, gpxData }: Props) {
  const polylinePoints = gpxData ? parseGpxToPolyline(gpxData) : [];

  return (
    <MapContainer
      center={[latitude, longitude]}
      zoom={12}
      style={{ height: '100%', width: '100%' }}
      className="z-0"
    >
      <TileLayer
        attribution='Map data: &copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
        url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[latitude, longitude]}>
        <Popup>{name}</Popup>
      </Marker>
      {polylinePoints.length > 0 && (
        <Polyline
          positions={polylinePoints}
          color="#10b981"
          weight={3}
        />
      )}
    </MapContainer>
  );
}
