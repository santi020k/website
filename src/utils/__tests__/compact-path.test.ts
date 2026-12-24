import { lumenWorldMapCountries } from '@santi020k/lumen-core/world-map-data'
import { describe, expect, test } from 'vitest'

import { compactPath } from '@/utils/compact-path'

const numbersIn = (text: string) => (text.match(/-?(?:\d+(?:\.\d+)?|\.\d+)/gu) ?? []).map(Number)

type Point = readonly [number, number]

const pairsIn = (values: readonly number[]) => {
  const points: Point[] = []

  for (let index = 0; index + 1 < values.length; index += 2) points.push([values[index] ?? 0, values[index + 1] ?? 0])

  return points
}

const boxOf = (points: readonly Point[]) => {
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const left = Math.min(...xs)
  const top = Math.min(...ys)

  return { height: Math.max(...ys) - top, left, top, width: Math.max(...xs) - left }
}

/** The absolute points a compact path draws, one list per outline. */
const pointsOf = (path: string) =>
  path
    .split('z')
    .filter(Boolean)
    .map(outline => {
      const [start = '', steps = ''] = outline.split('l')
      let [x = 0, y = 0] = numbersIn(start)
      const points: Point[] = [[x, y]]

      for (const [stepX, stepY] of pairsIn(numbersIn(steps))) {
        x += stepX
        y += stepY
        points.push([x, y])
      }

      return points
    })

describe('compactPath', () => {
  test('writes each outline as steps from its first point', () => {
    expect(compactPath('M10 10L12.5 10L12.5 9.25L10 10ZM0.5 0.25L1 1Z')).toBe('M10 10l2.5 0 0-.75-2.5.75zM.5.25l.5.75z')
  })

  test('keeps more decimals for a smaller shape', () => {
    expect(compactPath('M1.1234 1L9 9Z')).toBe('M1.12 1l7.88 8z')
    expect(compactPath('M1.1234 1L2 2Z')).toBe('M1.123 1l.877 1z')
    expect(compactPath('M1.1234 1L1.2 1.1Z')).toBe('M1.1234 1l.0766.1z')
  })

  test('drops points that repeat the one before them', () => {
    expect(compactPath('M1 1L1.001 1.001L9 9Z')).toBe('M1 1l8 8z')
  })

  test('draws every country of the atlas where it was, in about half the text', () => {
    let before = 0
    let after = 0

    for (const { id, path } of lumenWorldMapCountries) {
      const compact = compactPath(path)
      const original = path
        .split('Z')
        .filter(Boolean)
        .map(outline => boxOf(pairsIn(numbersIn(outline))))
      const outlines = pointsOf(compact).map(boxOf)
      const { height, width } = boxOf(pairsIn(numbersIn(path)))
      // A thousandth of the country's own size, plus floating-point noise.
      const tolerance = Math.max(width, height) / 1000 + 1e-6

      before += path.length
      after += compact.length

      expect(outlines, id).toHaveLength(original.length)

      for (const [index, box] of outlines.entries()) {
        for (const side of ['left', 'top', 'width', 'height'] as const) {
          expect(Math.abs(box[side] - (original[index]?.[side] ?? Number.NaN)), `${id} ${side}`).toBeLessThan(
            2 * tolerance
          )
        }
      }
    }

    expect(after).toBeLessThan(before * 0.65)
  })
})
