import { NextRequest, NextResponse } from "next/server"
import Anthropic from "@anthropic-ai/sdk"

const client = new Anthropic()

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()

    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      system:
        "You are a trail data extractor. Given a URL or description of a hiking trail, extract and return ONLY valid JSON (no markdown) with fields: name, location_name, latitude, longitude, distance_km, elevation_gain_m, difficulty (Easy/Moderate/Hard/Expert), description (1 sentence), country, region, best_season. Estimate missing values from context.",
      messages: [
        {
          role: "user",
          content: `Extract trail info from this URL: ${url}`,
        },
      ],
    })

    const content = message.content[0]
    if (content.type !== "text") {
      throw new Error("Unexpected response type")
    }

    const trailData = JSON.parse(content.text)
    return NextResponse.json(trailData)
  } catch (error) {
    console.error("Parse trail error:", error)
    return NextResponse.json({ error: "Failed to parse trail information" }, { status: 500 })
  }
}
