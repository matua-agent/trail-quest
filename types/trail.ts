export interface Trail {
  id: string;
  name: string;
  location_name: string;
  latitude: number;
  longitude: number;
  distance_km: number;
  elevation_gain_m: number;
  difficulty: 'Easy' | 'Moderate' | 'Hard' | 'Expert';
  description: string;
  country: string;
  region: string;
  best_season: string;
  status: 'Want to Do' | 'In Progress' | 'Done';
  date_completed?: string;
  notes?: string;
  gpx_data?: string;
  date_added: string;
  source_url?: string;
}
