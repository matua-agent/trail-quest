'use client';

import Link from 'next/link';
import { Trail } from '@/types/trail';

const difficultyColors: Record<string, string> = {
  Easy: 'bg-green-600 text-green-100',
  Moderate: 'bg-yellow-600 text-yellow-100',
  Hard: 'bg-orange-600 text-orange-100',
  Expert: 'bg-red-600 text-red-100',
};

const statusColors: Record<string, string> = {
  'Want to Do': 'bg-blue-600 text-blue-100',
  'In Progress': 'bg-amber-600 text-amber-100',
  'Done': 'bg-emerald-600 text-emerald-100',
};

interface Props {
  trail: Trail;
  onDelete: () => void;
}

export default function TrailCard({ trail, onDelete }: Props) {
  const naismithHours = (trail.distance_km / 5) + (trail.elevation_gain_m / 600);
  const hours = Math.floor(naismithHours);
  const minutes = Math.round((naismithHours - hours) * 60);

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden hover:border-emerald-600 transition-colors">
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-white leading-tight">{trail.name}</h3>
          <button
            onClick={(e) => {
              e.preventDefault();
              onDelete();
            }}
            className="text-gray-500 hover:text-red-400 ml-2 text-sm"
          >
            ✕
          </button>
        </div>

        <p className="text-gray-400 text-sm mb-3">📍 {trail.location_name}</p>

        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${difficultyColors[trail.difficulty]}`}>
            {trail.difficulty}
          </span>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[trail.status]}`}>
            {trail.status}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
          <div className="bg-gray-700 rounded-lg p-2.5">
            <div className="text-gray-400 text-xs">Distance</div>
            <div className="text-white font-medium">{trail.distance_km} km</div>
          </div>
          <div className="bg-gray-700 rounded-lg p-2.5">
            <div className="text-gray-400 text-xs">Elevation</div>
            <div className="text-white font-medium">{trail.elevation_gain_m}m</div>
          </div>
          <div className="bg-gray-700 rounded-lg p-2.5">
            <div className="text-gray-400 text-xs">Est. Time</div>
            <div className="text-white font-medium">{hours}h {minutes}m</div>
          </div>
          <div className="bg-gray-700 rounded-lg p-2.5">
            <div className="text-gray-400 text-xs">Best Season</div>
            <div className="text-white font-medium text-xs">{trail.best_season || 'N/A'}</div>
          </div>
        </div>

        <Link
          href={`/trail/${trail.id}`}
          className="block w-full text-center bg-emerald-700 hover:bg-emerald-600 text-white py-2 rounded-lg text-sm font-medium transition-colors"
        >
          View Details →
        </Link>
      </div>
    </div>
  );
}
