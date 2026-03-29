'use client';

import { useTrails } from '@/hooks/useTrails';
import Link from 'next/link';

export default function StatsPage() {
  const { trails, loaded } = useTrails();

  if (!loaded) return <div className="text-gray-400">Loading...</div>;

  const totalKm = trails.reduce((sum, t) => sum + t.distance_km, 0);
  const totalElevation = trails.reduce((sum, t) => sum + t.elevation_gain_m, 0);

  const statusCounts = {
    'Want to Do': trails.filter(t => t.status === 'Want to Do').length,
    'In Progress': trails.filter(t => t.status === 'In Progress').length,
    'Done': trails.filter(t => t.status === 'Done').length,
  };

  const countryCounts: Record<string, number> = {};
  trails.forEach(t => {
    countryCounts[t.country] = (countryCounts[t.country] || 0) + 1;
  });

  const sortedCountries = Object.entries(countryCounts).sort((a, b) => b[1] - a[1]);
  const maxCountryCount = Math.max(...Object.values(countryCounts), 1);

  const nextAdventure = trails.find(t => t.status === 'Want to Do');

  // Donut chart
  const total = trails.length || 1;
  const donutData = [
    { label: 'Want to Do', count: statusCounts['Want to Do'], color: '#2563eb' },
    { label: 'In Progress', count: statusCounts['In Progress'], color: '#d97706' },
    { label: 'Done', count: statusCounts['Done'], color: '#10b981' },
  ];

  let cumAngle = 0;
  const donutSegments = donutData.map(d => {
    const angle = (d.count / total) * 360;
    const start = cumAngle;
    cumAngle += angle;
    return { ...d, startAngle: start, endAngle: cumAngle };
  });

  function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
    const rad = (angleDeg - 90) * Math.PI / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
    if (endAngle - startAngle >= 360) endAngle = startAngle + 359.99;
    const start = polarToCartesian(cx, cy, r, startAngle);
    const end = polarToCartesian(cx, cy, r, endAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-8">Trail Stats</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 text-center">
          <div className="text-4xl font-bold text-emerald-400">{trails.length}</div>
          <div className="text-gray-400 mt-1">Total Trails</div>
        </div>
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 text-center">
          <div className="text-4xl font-bold text-emerald-400">{totalKm.toLocaleString()}</div>
          <div className="text-gray-400 mt-1">Total Kilometers</div>
        </div>
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 text-center">
          <div className="text-4xl font-bold text-emerald-400">{totalElevation.toLocaleString()}m</div>
          <div className="text-gray-400 mt-1">Total Elevation</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Bar Chart - Trails by Country */}
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Trails by Country</h2>
          <div className="space-y-3">
            {sortedCountries.map(([country, count]) => (
              <div key={country}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{country}</span>
                  <span className="text-white font-medium">{count}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-emerald-500 h-3 rounded-full transition-all"
                    style={{ width: `${(count / maxCountryCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Donut Chart - Completion Status */}
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Completion Status</h2>
          <div className="flex items-center gap-8">
            <svg viewBox="0 0 120 120" width="150" height="150">
              {donutSegments.map((seg, i) => {
                if (seg.count === 0) return null;
                return (
                  <path
                    key={i}
                    d={describeArc(60, 60, 45, seg.startAngle, seg.endAngle)}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="20"
                  />
                );
              })}
              <circle cx="60" cy="60" r="25" fill="#1f2937" />
              <text x="60" y="55" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">
                {trails.length}
              </text>
              <text x="60" y="70" textAnchor="middle" fill="#9ca3af" fontSize="8">
                trails
              </text>
            </svg>
            <div className="space-y-3">
              {donutData.map(d => (
                <div key={d.label} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-gray-300 text-sm">{d.label}</span>
                  <span className="text-white font-medium text-sm ml-auto">{d.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Next Adventure */}
      {nextAdventure && (
        <div className="bg-gray-800 rounded-xl border border-emerald-700 p-6">
          <h2 className="text-xl font-semibold text-white mb-4">🎯 Next Adventure</h2>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="text-lg font-medium text-emerald-400">{nextAdventure.name}</h3>
              <p className="text-gray-400 text-sm">📍 {nextAdventure.location_name}</p>
              <p className="text-gray-400 text-sm mt-1">
                {nextAdventure.distance_km}km • {nextAdventure.elevation_gain_m}m elevation • {nextAdventure.difficulty}
              </p>
            </div>
            <Link
              href={`/trail/${nextAdventure.id}`}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              View Trail →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
