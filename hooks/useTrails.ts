'use client';
import { useState, useEffect } from 'react';
import { Trail } from '@/types/trail';

const STORAGE_KEY = 'trail-quest-trails';

const seedTrails: Trail[] = [
  {
    id: '1',
    name: 'Routeburn Track',
    location_name: 'Fiordland, New Zealand',
    latitude: -44.7,
    longitude: 168.1,
    distance_km: 32,
    elevation_gain_m: 1250,
    difficulty: 'Hard',
    description: 'One of New Zealand\'s Great Walks, traversing alpine terrain through Fiordland and Mt Aspiring National Parks.',
    country: 'New Zealand',
    region: 'Fiordland',
    best_season: 'November to April',
    status: 'Want to Do',
    date_added: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Tour du Mont Blanc',
    location_name: 'Chamonix, France',
    latitude: 45.9,
    longitude: 6.9,
    distance_km: 170,
    elevation_gain_m: 10000,
    difficulty: 'Expert',
    description: 'A classic multi-day trek circumnavigating Mont Blanc through France, Italy and Switzerland.',
    country: 'France',
    region: 'Alps',
    best_season: 'July to September',
    status: 'Want to Do',
    date_added: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'West Coast Trail',
    location_name: 'Vancouver Island, Canada',
    latitude: 48.7,
    longitude: -124.7,
    distance_km: 75,
    elevation_gain_m: 3800,
    difficulty: 'Hard',
    description: 'A challenging coastal wilderness trail along the rugged Pacific coast of Vancouver Island.',
    country: 'Canada',
    region: 'British Columbia',
    best_season: 'May to September',
    status: 'Done',
    date_completed: '2023-08-15',
    date_added: new Date().toISOString(),
  },
];

export function useTrails() {
  const [trails, setTrails] = useState<Trail[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setTrails(JSON.parse(stored));
    } else {
      setTrails(seedTrails);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seedTrails));
    }
    setLoaded(true);
  }, []);

  const saveTrails = (newTrails: Trail[]) => {
    setTrails(newTrails);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newTrails));
  };

  const addTrail = (trail: Trail) => {
    const newTrails = [...trails, trail];
    saveTrails(newTrails);
  };

  const updateTrail = (id: string, updates: Partial<Trail>) => {
    const newTrails = trails.map(t => t.id === id ? { ...t, ...updates } : t);
    saveTrails(newTrails);
  };

  const deleteTrail = (id: string) => {
    const newTrails = trails.filter(t => t.id !== id);
    saveTrails(newTrails);
  };

  return { trails, loaded, addTrail, updateTrail, deleteTrail };
}
