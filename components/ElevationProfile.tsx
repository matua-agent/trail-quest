'use client';

interface Props {
  gpxData: string;
}

function parseElevations(gpxData: string): { distance: number; elevation: number }[] {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(gpxData, 'text/xml');
    const trkpts = doc.querySelectorAll('trkpt');
    const points: { distance: number; elevation: number }[] = [];
    let cumDistance = 0;
    let prevLat: number | null = null;
    let prevLon: number | null = null;

    trkpts.forEach((pt, i) => {
      const lat = parseFloat(pt.getAttribute('lat') || '0');
      const lon = parseFloat(pt.getAttribute('lon') || '0');
      const eleEl = pt.querySelector('ele');
      const ele = eleEl ? parseFloat(eleEl.textContent || '0') : 0;

      if (prevLat !== null && prevLon !== null) {
        const dlat = (lat - prevLat) * 111000;
        const dlon = (lon - prevLon) * 111000 * Math.cos(lat * Math.PI / 180);
        cumDistance += Math.sqrt(dlat * dlat + dlon * dlon) / 1000;
      }

      if (i % 5 === 0) {
        points.push({ distance: cumDistance, elevation: ele });
      }

      prevLat = lat;
      prevLon = lon;
    });

    return points;
  } catch {
    return [];
  }
}

export default function ElevationProfile({ gpxData }: Props) {
  const points = parseElevations(gpxData);

  if (points.length === 0) {
    return <div className="text-gray-400 text-sm">No elevation data available</div>;
  }

  const width = 600;
  const height = 150;
  const padding = { top: 10, right: 20, bottom: 30, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxDist = points[points.length - 1].distance;
  const minEle = Math.min(...points.map(p => p.elevation));
  const maxEle = Math.max(...points.map(p => p.elevation));
  const eleRange = maxEle - minEle || 1;

  const toX = (dist: number) => (dist / maxDist) * chartWidth;
  const toY = (ele: number) => chartHeight - ((ele - minEle) / eleRange) * chartHeight;

  const pathData = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.distance)} ${toY(p.elevation)}`)
    .join(' ');

  const areaData = `${pathData} L ${toX(maxDist)} ${chartHeight} L 0 ${chartHeight} Z`;

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        style={{ minWidth: '300px' }}
      >
        <g transform={`translate(${padding.left}, ${padding.top})`}>
          {/* Area fill */}
          <path d={areaData} fill="#10b981" fillOpacity="0.2" />
          {/* Line */}
          <path d={pathData} fill="none" stroke="#10b981" strokeWidth="2" />

          {/* Y axis labels */}
          {[0, 0.5, 1].map(frac => {
            const ele = minEle + frac * eleRange;
            const y = chartHeight - frac * chartHeight;
            return (
              <g key={frac}>
                <line x1="-5" y1={y} x2={chartWidth} y2={y} stroke="#374151" strokeWidth="1" strokeDasharray="4" />
                <text x="-8" y={y + 4} textAnchor="end" fill="#9ca3af" fontSize="10">
                  {Math.round(ele)}m
                </text>
              </g>
            );
          })}

          {/* X axis labels */}
          {[0, 0.25, 0.5, 0.75, 1].map(frac => {
            const dist = frac * maxDist;
            const x = toX(dist);
            return (
              <text key={frac} x={x} y={chartHeight + 20} textAnchor="middle" fill="#9ca3af" fontSize="10">
                {dist.toFixed(1)}km
              </text>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
