'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Trail } from '@/types/trail';
import dynamic from 'next/dynamic';
import WeatherWidget from '@/components/WeatherWidget';
import ElevationProfile from '@/components/ElevationProfile';

const TrailMap = dynamic(() => import('@/components/TrailMap'), { ssr: false });

const difficultyColors: Record<string, string> = {
  Easy: 'bg-green-600',
  Moderate: 'bg-yellow-600',
  Hard: 'bg-orange-600',
  Expert: 'bg-red-600',
};

const statusColors: Record<string, string> = {
  'Want to Do': 'bg-blue-600',
  'In Progress': 'bg-amber-600',
  'Done': 'bg-emerald-600',
};

const ALPINE_REGIONS = ['Alps', 'Rockies', 'Cascades', 'Southern Alps', 'Andes', 'Fiordland'];

function getAvalancheLink(country: string, region: string): { url: string; label: string } | null {
  const r = region.toLowerCase();
  const c = country.toLowerCase();
  if (c.includes('canada') || r.includes('rockies') || r.includes('columbia')) {
    return { url: 'https://avalanche.ca', label: 'Avalanche Canada' };
  }
  if (c.includes('united states') || c.includes('usa') || r.includes('cascades')) {
    return { url: 'https://avalanche.org', label: 'Avalanche.org (US)' };
  }
  if (r.includes('alps') || c.includes('france') || c.includes('switzerland') || c.includes('austria')) {
    return { url: 'https://meteoalarm.org', label: 'MeteoAlarm (Europe)' };
  }
  if (c.includes('new zealand') || r.includes('southern alps')) {
    return { url: 'https://avalanche.net.nz', label: 'Avalanche NZ' };
  }
  if (r.includes('andes')) {
    return { url: 'https://avalanche.org', label: 'Avalanche.org' };
  }
  return null;
}

function isAlpine(region: string): boolean {
  return ALPINE_REGIONS.some(r => region.toLowerCase().includes(r.toLowerCase()));
}

export default function TrailDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [trail, setTrail] = useState<Trail | null>(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('trail-quest-trails');
    if (stored) {
      const trails: Trail[] = JSON.parse(stored);
      const found = trails.find(t => t.id === params.id);
      if (found) {
        setTrail(found);
        setNotes(found.notes || '');
      }
    }
  }, [params.id]);

  const updateTrail = (updates: Partial<Trail>) => {
    if (!trail) return;
    const stored = localStorage.getItem('trail-quest-trails');
    if (stored) {
      const trails: Trail[] = JSON.parse(stored);
      const updated = trails.map(t => t.id === trail.id ? { ...t, ...updates } : t);
      localStorage.setItem('trail-quest-trails', JSON.stringify(updated));
      setTrail(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  if (!trail) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Trail not found</div>
      </div>
    );
  }

  const naismithHours = (trail.distance_km / 5) + (trail.elevation_gain_m / 600);
  const hours = Math.floor(naismithHours);
  const minutes = Math.round((naismithHours - hours) * 60);
  const avalancheLink = getAvalancheLink(trail.country, trail.region);
  const alpine = isAlpine(trail.region);

  return (
    <div className="max-w-6xl mx-auto">
      <button
        onClick={() => router.back()}
        className="text-gray-400 hover:text-white mb-6 flex items-center gap-2 text-sm"
      >
        ← Back to trails
      </button>

      <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">{trail.name}</h1>
          <p className="text-gray-400 mt-1">📍 {trail.location_name}</p>
        </div>
        <div className="flex gap-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium text-white ${difficultyColors[trail.difficulty]}`}>
            {trail.difficulty}
          </span>
          <span className={`px-3 py-1 rounded-full text-sm font-medium text-white ${statusColors[trail.status]}`}>
            {trail.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Map */}
          <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
            <div className="h-96">
              <TrailMap
                latitude={trail.latitude}
                longitude={trail.longitude}
                name={trail.name}
                gpxData={trail.gpx_data}
              />
            </div>
          </div>

          {/* Elevation Profile */}
          {trail.gpx_data && (
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-4">
              <h2 className="text-lg font-semibold text-white mb-4">Elevation Profile</h2>
              <ElevationProfile gpxData={trail.gpx_data} />
            </div>
          )}

          {/* Weather */}
          <div className="bg-gray-800 rounded-xl border border-gray-700 p-4">
            <h2 className="text-lg font-semibold text-white mb-4">7-Day Weather Forecast</h2>
            <WeatherWidget lat={trail.latitude} lng={trail.longitude} />
          </div>

          {/* Notes */}
          <div className="bg-gray-800 rounded-xl border border-gray-700 p-4">
            <h2 className="text-lg font-semibold text-white mb-4">Notes</h2>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              onBlur={() => updateTrail({ notes })}
              placeholder="Add your notes, planning details, gear list..."
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 text-sm h-32 resize-none"
            />
          </div>
        </div>

        <div className="space-y-6">
          {/* Trail Info */}
          <div className="bg-gray-800 rounded-xl border border-gray-700 p-4">
            <h2 className="text-lg font-semibold text-white mb-4">Trail Info</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Distance</span>
                <span className="text-white font-medium">{trail.distance_km} km</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Elevation Gain</span>
                <span className="text-white font-medium">{trail.elevation_gain_m}m</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Est. Time (Naismith)</span>
                <span className="text-white font-medium">{hours}h {minutes}m</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Best Season</span>
                <span className="text-white font-medium">{trail.best_season || 'N/A'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Country</span>
                <span className="text-white font-medium">{trail.country}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Region</span>
                <span className="text-white font-medium">{trail.region}</span>
              </div>
            </div>
            {trail.description && (
              <p className="text-gray-300 text-sm mt-4 leading-relaxed">{trail.description}</p>
            )}
          </div>

          {/* Status Tracker */}
          <div className="bg-gray-800 rounded-xl border border-gray-700 p-4">
            <h2 className="text-lg font-semibold text-white mb-4">Status</h2>
            <select
              value={trail.status}
              onChange={e => updateTrail({ status: e.target.value as Trail['status'] })}
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 text-sm mb-3"
            >
              <option value="Want to Do">Want to Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Done">Done</option>
            </select>
            {trail.status === 'Done' && (
              <div>
                <label className="text-xs text-gray-400 block mb-1">Date Completed</label>
                <input
                  type="date"
                  value={trail.date_completed || ''}
                  onChange={e => updateTrail({ date_completed: e.target.value })}
                  className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 text-sm"
                />
              </div>
            )}
          </div>

          {/* Avalanche Risk */}
          {alpine && avalancheLink && (
            <div className="bg-amber-900/30 border border-amber-700 rounded-xl p-4">
              <h2 className="text-lg font-semibold text-amber-300 mb-2">⚠️ Alpine Hazard</h2>
              <p className="text-amber-200 text-sm mb-3">This trail is in an alpine region. Check current avalanche conditions before heading out.</p>
              <a
                href={avalancheLink.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-amber-700 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                {avalancheLink.label} →
              </a>
            </div>
          )}

          {/* Source URL */}
          {trail.source_url && (
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-4">
              <a
                href={trail.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:text-emerald-300 text-sm"
              >
                View Original Source →
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
