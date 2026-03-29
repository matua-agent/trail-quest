"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import dynamic from "next/dynamic"
import { Trail, Difficulty, Status } from "@/lib/types"
import { getTrails, updateTrail } from "@/lib/storage"
import { parseGpx } from "@/lib/gpx-parser"
import ElevationProfile from "@/components/ElevationProfile"
import WeatherWidget from "@/components/WeatherWidget"
import AvalancheWarning from "@/components/AvalancheWarning"

const TrailMap = dynamic(() => import("@/components/TrailMap"), { ssr: false })

const difficultyColors: Record<Difficulty, string> = {
  Easy: "bg-emerald-500",
  Moderate: "bg-yellow-500 text-gray-900",
  Hard: "bg-orange-500",
  Expert: "bg-red-500",
}

const statusColors: Record<Status, string> = {
  "Want to Do": "bg-blue-500",
  "In Progress": "bg-amber-500 text-gray-900",
  Done: "bg-emerald-600",
}

export default function TrailDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [trail, setTrail] = useState<Trail | null>(null)
  const [notes, setNotes] = useState("")

  useEffect(() => {
    const id = params.id as string
    const found = getTrails().find((t) => t.id === id)
    if (found) {
      setTrail(found)
      setNotes(found.notes || "")
    }
  }, [params.id])

  const handleUpdate = (updates: Partial<Trail>) => {
    if (!trail) return
    updateTrail(trail.id, updates)
    setTrail((prev) => (prev ? { ...prev, ...updates } : null))
  }

  if (!trail) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Trail not found</div>
      </div>
    )
  }

  const gpxPoints = trail.gpxData ? parseGpx(trail.gpxData) : []
  const naismithHours = trail.distanceKm / 5 + trail.elevationGainM / 600
  const hours = Math.floor(naismithHours)
  const minutes = Math.round((naismithHours - hours) * 60)

  return (
    <div className="max-w-6xl mx-auto">
      <button
        onClick={() => router.push("/")}
        className="text-gray-400 hover:text-white mb-6 flex items-center gap-2 text-sm"
      >
        ← Back to trails
      </button>

      <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">{trail.name}</h1>
          <p className="text-gray-400 mt-1">📍 {trail.locationName}, {trail.country}</p>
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
        {/* Left: map + elevation + weather */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-gray-800 rounded-xl overflow-hidden">
            <TrailMap
              latitude={trail.latitude}
              longitude={trail.longitude}
              gpxPoints={gpxPoints.length > 0 ? gpxPoints : undefined}
            />
          </div>

          {gpxPoints.length > 0 && (
            <ElevationProfile gpxPoints={gpxPoints} />
          )}

          <div className="bg-gray-800 rounded-xl p-5">
            <h2 className="text-lg font-semibold text-white mb-4">7-Day Weather Forecast</h2>
            <WeatherWidget latitude={trail.latitude} longitude={trail.longitude} />
          </div>

          <AvalancheWarning
            country={trail.country}
            region={trail.region}
            latitude={trail.latitude}
            longitude={trail.longitude}
          />
        </div>

        {/* Right: info panel */}
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-xl p-5">
            <h2 className="text-lg font-semibold text-white mb-4">Trail Info</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Distance</span>
                <span className="text-white font-medium">{trail.distanceKm} km</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Elevation Gain</span>
                <span className="text-white font-medium">{trail.elevationGainM} m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Est. Time</span>
                <span className="text-white font-medium">{hours}h {minutes}m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Best Season</span>
                <span className="text-white font-medium">{trail.bestSeason || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Country</span>
                <span className="text-white font-medium">{trail.country}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Region</span>
                <span className="text-white font-medium">{trail.region}</span>
              </div>
            </div>
            {trail.description && (
              <p className="text-gray-300 text-sm mt-4 leading-relaxed">{trail.description}</p>
            )}
          </div>

          <div className="bg-gray-800 rounded-xl p-5">
            <h2 className="text-lg font-semibold text-white mb-4">Status</h2>
            <select
              value={trail.status}
              onChange={(e) => handleUpdate({ status: e.target.value as Status })}
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 text-sm mb-3"
            >
              <option value="Want to Do">Want to Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Done">Done</option>
            </select>
            {trail.status === "Done" && (
              <div>
                <label className="text-xs text-gray-400 block mb-1">Date Completed</label>
                <input
                  type="date"
                  value={trail.dateCompleted || ""}
                  onChange={(e) => handleUpdate({ dateCompleted: e.target.value })}
                  className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 text-sm"
                />
              </div>
            )}
          </div>

          <div className="bg-gray-800 rounded-xl p-5">
            <h2 className="text-lg font-semibold text-white mb-3">Notes</h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={() => handleUpdate({ notes })}
              placeholder="Add planning notes, gear list, trip report..."
              className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 text-sm h-32 resize-none"
            />
          </div>

          {trail.sourceUrl && (
            <div className="bg-gray-800 rounded-xl p-5">
              <a
                href={trail.sourceUrl}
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
  )
}
