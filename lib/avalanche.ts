interface AvalancheInfo {
  authority: string
  url: string
  region: string
}

export function getAvalancheInfo(params: {
  country: string
  region: string
  latitude: number
  longitude: number
}): AvalancheInfo | null {
  const { country, region } = params
  const c = country.toLowerCase()
  const r = region.toLowerCase()

  if (c.includes("canada")) {
    return {
      authority: "Avalanche Canada",
      url: "https://www.avalanche.ca",
      region: region,
    }
  }

  if (c.includes("united states") || c.includes("usa") || c.includes("us")) {
    if (r.includes("cascades") || r.includes("rockies") || r.includes("sierra")) {
      return {
        authority: "Colorado Avalanche Information Center / NWAC",
        url: "https://avalanche.org",
        region: region,
      }
    }
  }

  if (c.includes("new zealand") || c.includes("nz")) {
    if (r.includes("southern alps") || r.includes("fiordland") || r.includes("canterbury")) {
      return {
        authority: "New Zealand Mountain Safety Council",
        url: "https://www.avalanche.net.nz",
        region: region,
      }
    }
  }

  if (
    c.includes("france") ||
    c.includes("switzerland") ||
    c.includes("austria") ||
    c.includes("italy") ||
    c.includes("germany")
  ) {
    if (r.includes("alps") || r.includes("alp")) {
      return {
        authority: "SLF — WSL Institute for Snow and Avalanche Research",
        url: "https://www.slf.ch/en/avalanche-bulletin.html",
        region: region,
      }
    }
  }

  return null
}
