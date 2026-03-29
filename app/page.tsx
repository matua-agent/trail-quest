"use client"

import { useState, useEffect } from "react"
import { Trail, Status, Difficulty } from "@/lib/types"
import { getTrails } from "@/lib/storage"
import TrailCard from "@/components/TrailCard"
import AddTrailModal from "@/components/AddTrailModal"

const STATUS_OPTIONS: Status[] = ["Want to Do", "In Progress", "Done"]
const DIFFICULTY_OPTIONS: Difficulty[] = ["Easy", "Moderate", "Hard", "Expert"]

export default function HomePage() {
  const [trails, setTrails] = useState<Trail[]>([])
  const [loaded, setLoaded] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterDifficulty, setFilterDifficulty] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("dateAdded")

  const loadTrails = () => {
    setTrails(getTrails())
    setLoaded(true)
  }

  useEffect(() => {
    loadTrails()
  }, [])

  let filtered = trails
  if (filterStatus !== "all") filtered = filtered.filter((t) => t.status === filterStatus)
  if (filterDifficulty !== "all") filtered = filtered.filter((t) => t.difficulty === filterDifficulty)

  filtered = [...filtered].sort((a, b) => {
    if (sortBy === "distanceKm") return b.distanceKm - a.distanceKm
    if (sortBy === "elevationGainM") return b.elevationGainM - a.elevationGainM
    return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime()
  })

  if (!loaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading trails...</div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Trail Quest 🥾</h1>
          <p className="text-gray-400 mt-1">Your global hiking bucket list — {trails.length} trails</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          + Add Trail
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6 bg-gray-800 p-4 rounded-xl">
        <div>
          <label className="text-xs text-gray-400 block mb-1">Status</label>
          <div className="flex gap-2">
            <button
              onClick={() => setFilterStatus("all")}
              className={`text-xs px-3 py-1 rounded-full transition-colors ${filterStatus === "all" ? "bg-emerald-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`}
            >
              All
            </button>
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`text-xs px-3 py-1 rounded-full transition-colors ${filterStatus === s ? "bg-emerald-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-400 block mb-1">Difficulty</label>
          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="bg-gray-700 text-white text-sm rounded-lg px-3 py-1 border border-gray-600"
          >
            <option value="all">All</option>
            {DIFFICULTY_OPTIONS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-400 block mb-1">Sort By</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-gray-700 text-white text-sm rounded-lg px-3 py-1 border border-gray-600"
          >
            <option value="dateAdded">Date Added</option>
            <option value="distanceKm">Distance</option>
            <option value="elevationGainM">Elevation</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">🏔️</p>
          <p className="text-xl">No trails yet. Add your first adventure!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((trail) => (
            <TrailCard key={trail.id} trail={trail} />
          ))}
        </div>
      )}

      {showModal && (
        <AddTrailModal
          onClose={() => setShowModal(false)}
          onSaved={loadTrails}
        />
      )}
    </div>
  )
}
