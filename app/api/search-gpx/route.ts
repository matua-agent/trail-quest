import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const name = searchParams.get("name")

  if (!name) {
    return NextResponse.json({ gpxData: null })
  }

  try {
    const searchRes = await fetch(
      `https://hiking.waymarkedtrails.org/api/v1/search?query=${encodeURIComponent(name)}&limit=5`,
      { headers: { Accept: "application/json" } }
    )

    if (!searchRes.ok) {
      return NextResponse.json({ gpxData: null })
    }

    const searchData = await searchRes.json()
    const results = searchData.results || searchData

    if (!Array.isArray(results) || results.length === 0) {
      return NextResponse.json({ gpxData: null })
    }

    const firstId = results[0].id
    const gpxRes = await fetch(
      `https://hiking.waymarkedtrails.org/api/v1/details/relation/${firstId}/gpx`
    )

    if (!gpxRes.ok) {
      return NextResponse.json({ gpxData: null })
    }

    const gpxData = await gpxRes.text()
    return NextResponse.json({ gpxData })
  } catch (error) {
    console.error("GPX search error:", error)
    return NextResponse.json({ gpxData: null })
  }
}
