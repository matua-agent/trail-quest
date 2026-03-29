"use client"

import { useRouter } from "next/navigation"
import { Trail, Difficulty, Status } from "@/lib/types"

const difficultyColors: Record<Difficulty, string> = {
  Easy: "bg-emerald-500 text-white",
  Moderate: "bg-yellow-500 text-gray-900",
  Hard: "bg-orange-500 text-white",
  Expert: "bg-red-500 text-white",
}

const statusColors: Record<Status, string> = {
  "Want to Do": "bg-blue-500 text-white",
  "In Progress": "bg-amber-500 text-gray-900",
  Done: "bg-emerald-600 text-white",
}

interface Props {
  trail: Trail
}

export default function TrailCard({ trail }: Props) {
  const router = useRouter()

  return (
    <div
      onClick={() => router.push(`/trail/${trail.id}`)}
      className="bg-gray-800 rounded-xl p-5 cursor-pointer hover:ring-1 hover:ring-emerald-500 transition-all"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="text-white font-semibold text-lg leading-tight">{trail.name}</h3>
        <span className={`text-xs px-2 py-1 rounded-full font-medium shrink-0 ${difficultyColors[trail.difficulty]}`}>
          {trail.difficulty}
        </span>
      </div>

      <p className="text-gray-400 text-sm mb-4">
        {trail.locationName}, {trail.country}
      </p>

      <div className="flex gap-4 text-sm text-gray-300 mb-4">
        <span>🏃 {trail.distanceKm} km</span>
        <span>⬆️ {trail.elevationGainM} m</span>
      </div>

      <div className="flex items-center justify-between">
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[trail.status]}`}>
          {trail.status}
        </span>
        <span className="text-gray-500 text-xs">{trail.dateAdded}</span>
      </div>
    </div>
  )
}
