import { Trail } from "./types"

const STORAGE_KEY = "trail-quest-trails"

const SEED_TRAILS: Trail[] = [
  {
    id: "seed-1",
    name: "Routeburn Track",
    locationName: "Fiordland National Park",
    country: "New Zealand",
    region: "Fiordland",
    latitude: -44.74,
    longitude: 168.12,
    distanceKm: 32,
    elevationGainM: 1250,
    difficulty: "Hard",
    description: "One of New Zealand's Great Walks, traversing stunning alpine terrain.",
    bestSeason: "November–April",
    status: "Want to Do",
    dateAdded: new Date().toISOString().split("T")[0],
    notes: "",
  },
  {
    id: "seed-2",
    name: "Tour du Mont Blanc",
    locationName: "Mont Blanc Massif",
    country: "France",
    region: "Alps",
    latitude: 45.92,
    longitude: 6.92,
    distanceKm: 170,
    elevationGainM: 10000,
    difficulty: "Expert",
    description: "A classic multi-day trek circumnavigating Mont Blanc through France, Italy, and Switzerland.",
    bestSeason: "June–September",
    status: "Want to Do",
    dateAdded: new Date().toISOString().split("T")[0],
    notes: "",
  },
  {
    id: "seed-3",
    name: "West Coast Trail",
    locationName: "Pacific Rim National Park",
    country: "Canada",
    region: "Rockies",
    latitude: 48.78,
    longitude: -124.73,
    distanceKm: 75,
    elevationGainM: 3800,
    difficulty: "Hard",
    description: "A rugged coastal trail along Vancouver Island's remote west coast.",
    bestSeason: "May–September",
    status: "Done",
    dateAdded: new Date().toISOString().split("T")[0],
    notes: "",
  },
]

export function getTrails(): Trail[] {
  if (typeof window === "undefined") return []
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_TRAILS))
    return SEED_TRAILS
  }
  try {
    return JSON.parse(raw) as Trail[]
  } catch {
    return SEED_TRAILS
  }
}

export function saveTrail(trail: Trail): void {
  const trails = getTrails()
  trails.push(trail)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trails))
}

export function updateTrail(id: string, updates: Partial<Trail>): void {
  const trails = getTrails()
  const idx = trails.findIndex((t) => t.id === id)
  if (idx !== -1) {
    trails[idx] = { ...trails[idx], ...updates }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trails))
  }
}

export function deleteTrail(id: string): void {
  const trails = getTrails().filter((t) => t.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trails))
}
