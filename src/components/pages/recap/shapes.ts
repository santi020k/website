import { lumenWorldMapCountries } from '@santi020k/lumen-core/world-map-data'

// Cloudflare, July 2 – December 27. Keep only markets with positive estimated visits.
export const markets =
  'US CN CO SG IN BR AR ID PK BD ZA VN MX NG MY HK PH TH EC JP AE AU CA TW CL SA UA BO LB MA PE PY UZ TR CR IL IQ BY EG HN RU TT KW TG KE KG GT QA AL VE OM PA'.split(
    ' '
  )

// Sample Lumen's equirectangular paths at build time. Keep the atlas out of the client bundle.
export function sampleEarth() {
  const rows = 100
  const cols = 250
  const grid = Array.from({ length: rows }, () => Array<string>(cols).fill('0'))
  const pins: string[] = []
  for (const { id, path, labelX, labelY } of lumenWorldMapCountries) {
    const reached = markets.includes(id)
    if (reached) pins.push([id, labelX.toFixed(1), labelY.toFixed(1)].join(','))
    const cuts = Array.from({ length: rows }, () => [] as number[])
    for (const ring of path.split('Z')) {
      const points = ring.match(/[\d.-]+/g)?.map(Number) ?? []
      for (let i = 0; i < points.length; i += 2) {
        const x = points[i] ?? 0,
          y = points[i + 1] ?? 0,
          u = points[(i + 2) % points.length] ?? 0,
          v = points[(i + 3) % points.length] ?? 0
        for (let j = Math.ceil(Math.min(y, v) / 4 - 0.5); 4 * j + 2 < Math.max(y, v); j++) {
          cuts[j]?.push(x + ((4 * j + 2 - y) * (u - x)) / (v - y))
        }
      }
    }
    cuts.forEach((row, j) => {
      row.sort((a, b) => a - b)
      const line = grid[j]
      if (!line) return
      for (let i = 1; i < row.length; i += 2) {
        for (let k = Math.max(0, Math.ceil((row[i - 1] ?? 0) / 4 - 0.5)); k < cols && 4 * k + 2 < (row[i] ?? 0); k++)
          line[k] = reached ? '2' : '1'
      }
    })
  }
  return { land: grid.map(row => row.join('')).join(''), pins: pins.join(';') }
}
