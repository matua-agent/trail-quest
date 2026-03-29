export type Difficulty = "Easy" | "Moderate" | "Hard" | "Expert"
export type Status = "Want to Do" | "In Progress" | "Done"

export interface Trail {
  id: string
  name: string
  locationName: string
  country: string
  region: string
  latitude: number
  longitude: number
  distanceKm: number
  elevationGainM: number
  difficulty: Difficulty
  description: string
  bestSeason: string
  status: Status
  dateAdded: string
  dateCompleted?: string
  notes: string
  gpxData?: string
  sourceUrl?: string
}
