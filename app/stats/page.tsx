"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Trail } from "@/lib/types"
import { getTrails } from "@/lib/storage"
import StatsCharts from "@/components/StatsCharts"

export default function StatsPage() {
  const [trails, setTrails] = useState<Trail[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setTrails(getTrails())
    setLoaded(true)
  }, [])

  if (!loaded) return <div className="text-gray-400">Loading...</div>

  const totalKm = trails.reduce((sum, t) => sum + t.distanceKm, 0)
  const totalElevation = trails.reduce((sum, t) => sum + t.elevationGainM, 0)
  const done = trails.filter((t) => t.status === "Done").length
  const completionRate = trails.length > 0 ? Math.round((done / trails.length) * 100) : 0
  const nextAdventure = trails.find((t) => t.status === "Want to Do")

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-8">Stats</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-gray-800 rounded-xl p-5 text-center">
          <div className="text-4xl font-bold text-emerald-400">{trails.length}</div>
          <div className="text-gray-400 mt-1 text-sm">Total Trails</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-5 text-center">
          <div className="text-4xl font-bold text-emerald-400">{totalKm.toLocaleString()}</div>
          <div className="text-gray-400 mt-1 text-sm">Total km</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-5 text-center">
          <div className="text-4xl font-bold text-emerald-400">{totalElevation.toLocaleString()}m</div>
          <div className="text-gray-400 mt-1 text-sm">Total Elevation</div>
        </div>
        <div className="bg-gray-800 rounded-xl p-5 text-center">
          <div className="text-4xl font-bold text-emerald-400">{completionRate}%</div>
          <div className="text-gray-400 mt-1 text-sm">Completion Rate</div>
        </div>
      </div>

      <div className="mb-8">
        <StatsCharts trails={trails} />
      </div>

      {nextAdventure && (
        <div className="bg-gray-800 rounded-xl border border-emerald-700 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">🎯 Next Adventure</h2>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="text-lg font-medium text-emerald-400">{nextAdventure.name}</h3>
              <p className="text-gray-400 text-sm">📍 {nextAdventure.locationName}</p>
              <p className="text-gray-400 text-sm mt-1">
                {nextAdventure.distanceKm} km · {nextAdventure.elevationGainM} m · {nextAdventure.difficulty}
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
  )
}
