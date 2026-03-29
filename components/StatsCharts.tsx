"use client"

import { Trail, Status } from "@/lib/types"

interface Props {
  trails: Trail[]
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  if (endAngle - startAngle >= 360) endAngle = startAngle + 359.99
  const start = polarToCartesian(cx, cy, r, startAngle)
  const end = polarToCartesian(cx, cy, r, endAngle)
  const largeArc = endAngle - startAngle > 180 ? 1 : 0
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`
}

export default function StatsCharts({ trails }: Props) {
  // Country bar chart
  const countryCounts: Record<string, number> = {}
  trails.forEach((t) => {
    countryCounts[t.country] = (countryCounts[t.country] || 0) + 1
  })
  const sortedCountries = Object.entries(countryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
  const maxCount = Math.max(...sortedCountries.map((e) => e[1]), 1)

  // Donut chart
  const statusData: { label: Status; color: string; count: number }[] = [
    { label: "Want to Do", color: "#3b82f6", count: trails.filter((t) => t.status === "Want to Do").length },
    { label: "In Progress", color: "#f59e0b", count: trails.filter((t) => t.status === "In Progress").length },
    { label: "Done", color: "#10b981", count: trails.filter((t) => t.status === "Done").length },
  ]
  const total = trails.length || 1
  let cumAngle = 0
  const donutSegments = statusData.map((d) => {
    const angle = (d.count / total) * 360
    const start = cumAngle
    cumAngle += angle
    return { ...d, startAngle: start, endAngle: cumAngle }
  })

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Horizontal bar chart */}
      <div className="bg-gray-800 rounded-xl p-6">
        <h2 className="text-white font-semibold text-lg mb-4">Trails by Country</h2>
        {sortedCountries.length === 0 ? (
          <p className="text-gray-400 text-sm">No data yet</p>
        ) : (
          <div className="space-y-3">
            {sortedCountries.map(([country, count]) => (
              <div key={country}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{country}</span>
                  <span className="text-white font-medium">{count}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-emerald-500 h-3 rounded-full transition-all"
                    style={{ width: `${(count / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Donut chart */}
      <div className="bg-gray-800 rounded-xl p-6">
        <h2 className="text-white font-semibold text-lg mb-4">Completion Status</h2>
        <div className="flex items-center gap-8">
          <svg viewBox="0 0 120 120" width={150} height={150}>
            {donutSegments.map((seg, i) => {
              if (seg.count === 0) return null
              return (
                <path
                  key={i}
                  d={describeArc(60, 60, 45, seg.startAngle, seg.endAngle)}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="20"
                />
              )
            })}
            <circle cx="60" cy="60" r="25" fill="#1f2937" />
            <text x="60" y="55" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">
              {trails.length}
            </text>
            <text x="60" y="70" textAnchor="middle" fill="#9ca3af" fontSize="9">
              trails
            </text>
          </svg>
          <div className="space-y-3">
            {statusData.map((d) => (
              <div key={d.label} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                <span className="text-gray-300 text-sm">{d.label}</span>
                <span className="text-white font-medium text-sm ml-2">{d.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
