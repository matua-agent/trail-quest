import { getAvalancheInfo } from "@/lib/avalanche"

interface Props {
  country: string
  region: string
  latitude: number
  longitude: number
}

export default function AvalancheWarning({ country, region, latitude, longitude }: Props) {
  const info = getAvalancheInfo({ country, region, latitude, longitude })

  if (!info) return null

  return (
    <div className="bg-yellow-900/40 border border-yellow-600 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <span className="text-2xl">⚠️</span>
        <div>
          <p className="text-yellow-300 font-semibold">Alpine Terrain — Check Avalanche Forecast</p>
          <p className="text-yellow-200/80 text-sm mt-1">{info.authority}</p>
          <a
            href={info.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-yellow-400 hover:text-yellow-300 text-sm underline mt-1 inline-block"
          >
            View forecast →
          </a>
        </div>
      </div>
    </div>
  )
}
