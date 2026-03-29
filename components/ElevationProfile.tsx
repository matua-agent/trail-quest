"use client"

interface Point {
  lat: number
  lng: number
  ele: number
}

interface Props {
  gpxPoints: Point[]
}

export default function ElevationProfile({ gpxPoints }: Props) {
  if (!gpxPoints || gpxPoints.length < 2) return null

  const width = 800
  const height = 150
  const padL = 48
  const padR = 16
  const padT = 24
  const padB = 28

  const eles = gpxPoints.map((p) => p.ele)
  const minEle = Math.min(...eles)
  const maxEle = Math.max(...eles)
  const eleRange = maxEle - minEle || 1

  const plotW = width - padL - padR
  const plotH = height - padT - padB

  const toX = (i: number) => padL + (i / (gpxPoints.length - 1)) * plotW
  const toY = (ele: number) => padT + plotH - ((ele - minEle) / eleRange) * plotH

  const linePath = gpxPoints
    .map((p, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(p.ele).toFixed(1)}`)
    .join(" ")

  const fillPath =
    linePath +
    ` L ${toX(gpxPoints.length - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${padL} ${(padT + plotH).toFixed(1)} Z`

  const peakIdx = eles.indexOf(maxEle)
  const peakX = toX(peakIdx)
  const peakY = toY(maxEle)

  return (
    <div className="bg-gray-800 rounded-xl p-4">
      <h3 className="text-white font-medium mb-2 text-sm">Elevation Profile</h3>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height: 150 }}>
        <defs>
          <linearGradient id="eleGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((f) => {
          const y = padT + f * plotH
          const eleVal = maxEle - f * eleRange
          return (
            <g key={f}>
              <line x1={padL} y1={y} x2={padL + plotW} y2={y} stroke="#374151" strokeWidth="1" />
              <text x={padL - 4} y={y + 4} textAnchor="end" fill="#9ca3af" fontSize="10">
                {Math.round(eleVal)}m
              </text>
            </g>
          )
        })}

        <path d={fillPath} fill="url(#eleGrad)" />
        <path d={linePath} fill="none" stroke="#10b981" strokeWidth="2" />

        <circle cx={peakX} cy={peakY} r="4" fill="#10b981" />
        <text x={peakX} y={peakY - 8} textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="bold">
          {Math.round(maxEle)}m
        </text>

        <text x={padL} y={padT + plotH + 18} fill="#9ca3af" fontSize="10">
          {Math.round(eles[0])}m
        </text>
        <text x={padL + plotW} y={padT + plotH + 18} textAnchor="end" fill="#9ca3af" fontSize="10">
          {Math.round(eles[eles.length - 1])}m
        </text>
      </svg>
    </div>
  )
}
