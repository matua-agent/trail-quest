'use client';

import { useState } from 'react';
import { Trail } from '@/types/trail';

interface Props {
  onClose: () => void;
  onAdd: (trail: Trail) => void;
}

export default function AddTrailModal({ onClose, onAdd }: Props) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [parsedTrail, setParsedTrail] = useState<Partial<Trail> | null>(null);
  const [searchingGpx, setSearchingGpx] = useState(false);

  const parseUrl = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/parse-trail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      if (!res.ok) throw new Error('Failed to parse trail');
      const data = await res.json();
      setParsedTrail(data);

      // Search for GPX
      if (data.name) {
        setSearchingGpx(true);
        try {
          const gpxRes = await fetch(`/api/search-gpx?name=${encodeURIComponent(data.name)}`);
          const gpxData = await gpxRes.json();
          if (gpxData.gpx) {
            setParsedTrail(prev => ({ ...prev, gpx_data: gpxData.gpx }));
          }
        } catch (e) {
          // GPX not found, that's ok
        } finally {
          setSearchingGpx(false);
        }
      }
    } catch (err) {
      setError('Failed to parse trail URL. Please try again or add manually.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    if (!parsedTrail) return;

    const trail: Trail = {
      id: Date.now().toString(),
      name: parsedTrail.name || 'Unknown Trail',
      location_name: parsedTrail.location_name || '',
      latitude: parsedTrail.latitude || 0,
      longitude: parsedTrail.longitude || 0,
      distance_km: parsedTrail.distance_km || 0,
      elevation_gain_m: parsedTrail.elevation_gain_m || 0,
      difficulty: parsedTrail.difficulty || 'Moderate',
      description: parsedTrail.description || '',
      country: parsedTrail.country || '',
      region: parsedTrail.region || '',
      best_season: parsedTrail.best_season || '',
      status: 'Want to Do',
      date_added: new Date().toISOString(),
      source_url: url,
      gpx_data: parsedTrail.gpx_data,
    };

    onAdd(trail);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-2xl w-full max-w-lg border border-gray-700">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Add New Trail</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-2">Trail URL</label>
            <div className="flex gap-2">
              <input
                type="url"
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="Paste AllTrails, hiking project, or any trail URL..."
                className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 text-sm"
                onKeyDown={e => e.key === 'Enter' && parseUrl()}
              />
              <button
                onClick={parseUrl}
                disabled={loading || !url.trim()}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                {loading ? '...' : 'Parse'}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-700 rounded-lg p-3 mb-4 text-red-300 text-sm">
              {error}
            </div>
          )}

          {searchingGpx && (
            <div className="text-emerald-400 text-sm mb-4">🗺️ Searching for GPX route data...</div>
          )}

          {parsedTrail && (
            <div className="bg-gray-700 rounded-xl p-4 mb-4">
              <h3 className="font-semibold text-white mb-3">{parsedTrail.name}</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="text-gray-400">Location: <span className="text-white">{parsedTrail.location_name}</span></div>
                <div className="text-gray-400">Country: <span className="text-white">{parsedTrail.country}</span></div>
                <div className="text-gray-400">Distance: <span className="text-white">{parsedTrail.distance_km} km</span></div>
                <div className="text-gray-400">Elevation: <span className="text-white">{parsedTrail.elevation_gain_m}m</span></div>
                <div className="text-gray-400">Difficulty: <span className="text-white">{parsedTrail.difficulty}</span></div>
                <div className="text-gray-400">Season: <span className="text-white">{parsedTrail.best_season}</span></div>
              </div>
              {parsedTrail.gpx_data && (
                <div className="mt-2 text-emerald-400 text-xs">✓ GPX route found</div>
              )}
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleAdd}
              disabled={!parsedTrail}
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-600 text-white py-2 rounded-lg text-sm font-medium"
            >
              Add Trail
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
