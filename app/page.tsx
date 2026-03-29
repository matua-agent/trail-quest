'use client';

import { useState } from 'react';
import { useTrails } from '@/hooks/useTrails';
import TrailCard from '@/components/TrailCard';
import AddTrailModal from '@/components/AddTrailModal';
import { Trail } from '@/types/trail';

export default function HomePage() {
  const { trails, loaded, addTrail, updateTrail, deleteTrail } = useTrails();
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCountry, setFilterCountry] = useState<string>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('date_added');

  const countries = [...new Set(trails.map(t => t.country))].sort();

  let filtered = trails;
  if (filterStatus !== 'all') filtered = filtered.filter(t => t.status === filterStatus);
  if (filterCountry !== 'all') filtered = filtered.filter(t => t.country === filterCountry);
  if (filterDifficulty !== 'all') filtered = filtered.filter(t => t.difficulty === filterDifficulty);

  filtered = [...filtered].sort((a, b) => {
    if (sortBy === 'distance_km') return b.distance_km - a.distance_km;
    if (sortBy === 'elevation_gain_m') return b.elevation_gain_m - a.elevation_gain_m;
    return new Date(b.date_added).getTime() - new Date(a.date_added).getTime();
  });

  if (!loaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading trails...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">My Trail Quest</h1>
          <p className="text-gray-400 mt-1">{trails.length} trails on your bucket list</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          + Add Trail
        </button>
      </div>

      <div className="flex flex-wrap gap-4 mb-6 bg-gray-800 p-4 rounded-xl">
        <div>
          <label className="text-xs text-gray-400 block mb-1">Status</label>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="bg-gray-700 text-white text-sm rounded-lg px-3 py-2 border border-gray-600"
          >
            <option value="all">All Status</option>
            <option value="Want to Do">Want to Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-400 block mb-1">Country</label>
          <select
            value={filterCountry}
            onChange={e => setFilterCountry(e.target.value)}
            className="bg-gray-700 text-white text-sm rounded-lg px-3 py-2 border border-gray-600"
          >
            <option value="all">All Countries</option>
            {countries.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-400 block mb-1">Difficulty</label>
          <select
            value={filterDifficulty}
            onChange={e => setFilterDifficulty(e.target.value)}
            className="bg-gray-700 text-white text-sm rounded-lg px-3 py-2 border border-gray-600"
          >
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Moderate">Moderate</option>
            <option value="Hard">Hard</option>
            <option value="Expert">Expert</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-400 block mb-1">Sort By</label>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="bg-gray-700 text-white text-sm rounded-lg px-3 py-2 border border-gray-600"
          >
            <option value="date_added">Date Added</option>
            <option value="distance_km">Distance</option>
            <option value="elevation_gain_m">Elevation</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-4">🏔️</p>
          <p className="text-xl">No trails found</p>
          <p className="mt-2">Add your first trail to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(trail => (
            <TrailCard
              key={trail.id}
              trail={trail}
              onDelete={() => deleteTrail(trail.id)}
            />
          ))}
        </div>
      )}

      {showAddModal && (
        <AddTrailModal
          onClose={() => setShowAddModal(false)}
          onAdd={(trail) => {
            addTrail(trail);
            setShowAddModal(false);
          }}
        />
      )}
    </div>
  );
}
