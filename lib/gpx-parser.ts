export function parseGpx(gpxString: string): { lat: number; lng: number; ele: number }[] {
  const parser = new DOMParser()
  const doc = parser.parseFromString(gpxString, "application/xml")
  const trkpts = doc.querySelectorAll("trkpt")
  const points: { lat: number; lng: number; ele: number }[] = []

  trkpts.forEach((pt) => {
    const lat = parseFloat(pt.getAttribute("lat") || "0")
    const lng = parseFloat(pt.getAttribute("lon") || "0")
    const eleEl = pt.querySelector("ele")
    const ele = eleEl ? parseFloat(eleEl.textContent || "0") : 0
    points.push({ lat, lng, ele })
  })

  return points
}
