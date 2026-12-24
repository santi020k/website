import { lumenWorldMapCountries } from '@santi020k/lumen-core/world-map-data'

import { compactPath } from '@/utils/compact-path'

/**
 * A country's silhouette from the same Natural Earth geometry the atlas draws, cropped to its
 * main landmass: the largest outline plus any nearby ones (Hokkaido and Kyushu stay with Honshu,
 * Corsica with France), while distant territories such as Alaska, Hawaii, the Galápagos, or
 * French Guiana are left out so the shape fills its frame. No places or coordinates are inferred.
 */
export interface CountryShape {
  path: string
  viewBox: string
}

interface Box {
  x0: number
  x1: number
  y0: number
  y1: number
}

const boundsOf = (outline: string): Box | undefined => {
  const values = outline.match(/-?\d+(?:\.\d+)?/gu)?.map(Number) ?? []

  if (values.length < 2) return undefined

  const box: Box = {
    x0: Number.POSITIVE_INFINITY,
    x1: Number.NEGATIVE_INFINITY,
    y0: Number.POSITIVE_INFINITY,
    y1: Number.NEGATIVE_INFINITY
  }

  for (let index = 0; index + 1 < values.length; index += 2) {
    const x = values[index] ?? 0
    const y = values[index + 1] ?? 0

    box.x0 = Math.min(box.x0, x)

    box.x1 = Math.max(box.x1, x)

    box.y0 = Math.min(box.y0, y)

    box.y1 = Math.max(box.y1, y)
  }

  return box
}

const area = (box: Box) => (box.x1 - box.x0) * (box.y1 - box.y0)

// The distance between two boxes along each axis, zero when they overlap.
const gapBetween = (a: Box, b: Box) =>
  Math.max(Math.max(0, a.x0 - b.x1, b.x0 - a.x1), Math.max(0, a.y0 - b.y1, b.y0 - a.y1))

const cache = new Map<string, CountryShape | undefined>()

export const getCountryShape = (code: string): CountryShape | undefined => {
  if (cache.has(code)) return cache.get(code)

  const country = lumenWorldMapCountries.find(({ id }) => id === code)

  const outlines = (country?.path.split(/(?=M)/u) ?? [])
    .map(outline => ({ outline, box: boundsOf(outline) }))
    .filter((entry): entry is { outline: string; box: Box } => entry.box !== undefined)
    .sort((a, b) => area(b.box) - area(a.box))

  const main = outlines[0]

  if (!main) {
    cache.set(code, undefined)

    return undefined
  }

  const reach = Math.max(main.box.x1 - main.box.x0, main.box.y1 - main.box.y0) * 0.45
  const kept = outlines.filter(({ box }) => gapBetween(box, main.box) <= reach)

  const bounds = kept.reduce<Box>(
    (total, { box }) => ({
      x0: Math.min(total.x0, box.x0),
      x1: Math.max(total.x1, box.x1),
      y0: Math.min(total.y0, box.y0),
      y1: Math.max(total.y1, box.y1)
    }),
    { ...main.box }
  )

  const width = bounds.x1 - bounds.x0
  const height = bounds.y1 - bounds.y0
  const padding = Math.max(width, height) * 0.06
  const round = (value: number) => Math.round(value * 100) / 100

  const shape = {
    path: compactPath(kept.map(({ outline }) => outline.trim()).join('')),
    viewBox: [bounds.x0 - padding, bounds.y0 - padding, width + padding * 2, height + padding * 2].map(round).join(' ')
  }

  cache.set(code, shape)

  return shape
}
