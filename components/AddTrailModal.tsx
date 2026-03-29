"use client"

import { useState } from "react"
import { Trail, Difficulty, Status } from "@/lib/types"
import { saveTrail } from "@/lib/storage"

interface ParsedData {
  name?: string
  location_name?: string
  latitude?: number
  longitude?: number
  distance_km?: number
  elevation_gain_m?: number
  difficulty?: Difficulty
  description?: string
  country?: string
  region?: string
  best_season?: string
}

interface EditableTrail {
  name: string
  locationName: string
  latitude: number
  longitude: number
  distanceKm: number
  elevationGainM: number
  difficulty: Difficulty
  description: string
  country: string
  region: string
  bestSeason: string
}

interface Props {
  onClose: () => void
  onSaved: () => void
}

export default function AddTrailModal({ onClose, onSaved }: Props) {
  const [url, setUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [gpxData, setGpxData] = useState<string | undefined>()
  const [editable, setEditable] = useState<EditableTrail | null>(null)

  const parseUrl = async () => {
    if (!url.trim()) return
    setLoading(true)
    setError("")
    setEditable(null)
    setGpxData(undefined)

    try {
      const res = await fetch("/api/parse-trail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      })
      if (!res.ok) throw new Error("Failed to parse")
      const data: ParsedData = await res.json()

      const fields: EditableTrail = {
        name: data.name || "",
        locationName: data.location_name || "",
        latitude: data.latitude || 0,
        longitude: data.longitude || 0,
        distanceKm: data.distance_km || 0,
        elevationGainM: data.elevation_gain_m || 0,
        difficulty: data.difficulty || "Moderate",
        description: data.description || "",
        country: data.country || "",
        region: data.region || "",
        bestSeason: data.best_season || "",
      }
      setEditable(fields)

      // Try to fetch GPX
      if (data.name) {
        try {
          const gpxRes = await fetch(`/api/search-gpx?name=${encodeURIComponent(data.name)}`)
          const gpxJson = await gpxRes.json()
          if (gpxJson.gpxData) setGpxData(gpxJson.gpxData)
        } catch {
          // GPX not found, that's ok
        }
      }
    } catch {
      setError("Failed to parse trail URL. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleSave = () => {
    if (!editable) return
    const trail: Trail = {
      id: Date.now().toString(),
      name: editable.name,
      locationName: editable.locationName,
      country: editable.country,
      region: editable.region,
      latitude: editable.latitude,
      longitude: editable.longitude,
      distanceKm: editable.distanceKm,
      elevationGainM: editable.elevationGainM,
      difficulty: editable.difficulty,
      description: editable.description,
      bestSeason: editable.bestSeason,
      status: "Want to Do",
      dateAdded: new Date().toISOString().split("T")[0],
      notes: "",
      gpxData,
      sourceUrl: url,
    }
    saveTrail(trail)
    onSaved()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-2xl w-full max-w-lg border border-gray-700 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Add New Trail</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white text-lg">✕</button>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-2">Trail URL</label>
            <div className="flex gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste AllTrails, hiking project, or any trail URL..."
                className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 text-sm"
                onKeyDown={(e) => e.key === "Enter" && parseUrl()}
              />
              <button
                onClick={parseUrl}
                disabled={loading || !url.trim()}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                {loading ? "..." : "Parse Trail"}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-700 rounded-lg p-3 mb-4 text-red-300 text-sm">
              {error}
            </div>
          )}

          {editable && (
            <div className="bg-gray-700 rounded-xl p-4 mb-4 space-y-3">
              <div>
                <label className="text-xs text-gray-400 block mb-1">Name</label>
                <input
                  value={editable.name}
                  onChange={(e) => setEditable({ ...editable, name: e.target.value })}
                  className="w-full bg-gray-600 text-white rounded px-2 py-1 text-sm border border-gray-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Location</label>
                  <input
                    value={editable.locationName}
                    onChange={(e) => setEditable({ ...editable, locationName: e.target.value })}
                    className="w-full bg-gray-600 text-white rounded px-2 py-1 text-sm border border-gray-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Country</label>
                  <input
                    value={editable.country}
                    onChange={(e) => setEditable({ ...editable, country: e.target.value })}
                    className="w-full bg-gray-600 text-white rounded px-2 py-1 text-sm border border-gray-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Distance (km)</label>
                  <input
                    type="number"
                    value={editable.distanceKm}
                    onChange={(e) => setEditable({ ...editable, distanceKm: Number(e.target.value) })}
                    className="w-full bg-gray-600 text-white rounded px-2 py-1 text-sm border border-gray-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Elevation Gain (m)</label>
                  <input
                    type="number"
                    value={editable.elevationGainM}
                    onChange={(e) => setEditable({ ...editable, elevationGainM: Number(e.target.value) })}
                    className="w-full bg-gray-600 text-white rounded px-2 py-1 text-sm border border-gray-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">Difficulty</label>
                <select
                  value={editable.difficulty}
                  onChange={(e) => setEditable({ ...editable, difficulty: e.target.value as Difficulty })}
                  className="w-full bg-gray-600 text-white rounded px-2 py-1 text-sm border border-gray-500"
                >
                  <option>Easy</option>
                  <option>Moderate</option>
                  <option>Hard</option>
                  <option>Expert</option>
                </select>
              </div>
              {gpxData && (
                <div className="text-emerald-400 text-xs">✓ GPX route data found</div>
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
              onClick={handleSave}
              disabled={!editable}
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-600 text-white py-2 rounded-lg text-sm font-medium"
            >
              Save Trail
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
