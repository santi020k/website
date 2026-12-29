import { expect, it as test } from 'vitest'
import { finaleProgress } from '../finale'
import { streamPoint } from '../mobile'
import { pairDots, tween } from '../motion'

const grid = (size: number) =>
  Array.from({ length: size }, (_, i) => ({ x: (i % 7) * 60, y: Math.floor(i / 7) * 8, r: 3, color: '#111', alpha: 1 }))

test('a morph splits or combines points without duplicating either chart at rest', () => {
  for (const [before, after] of [
    [41, 477],
    [477, 41],
    [7, 7]
  ] as const) {
    const left = grid(before),
      right = grid(after)
    const motion = pairDots(left, right)
    expect(motion).toHaveLength(Math.max(before, after))
    expect(new Set(motion.map(({ a }) => a).filter(dot => dot.r > 0))).toEqual(new Set(left))
    expect(new Set(motion.map(({ b }) => b).filter(dot => dot.r > 0))).toEqual(new Set(right))
  }
})
test('scrubbing back returns to the same coordinates', () => {
  const [pair] = pairDots(grid(2), grid(1)).slice(1)
  if (!pair) throw new Error('Expected a second point')
  const { a, b } = pair
  const sample = (p: number) => tween(a, b, p)
  expect(sample(0)).toMatchObject({ x: a.x, y: a.y, r: a.r })
  const middle = sample(0.5)
  expect(middle.x).toBeGreaterThan(b.x)
  expect(middle.x).toBeLessThan(a.x)
  expect(sample(1)).toMatchObject({ x: b.x, y: b.y, r: b.r })
  expect(sample(0.5)).toEqual(middle)
})

test('the closing morph stays reversible and settles even on tall screens', () => {
  expect(finaleProgress(950, 1000, 1200)).toBe(0)
  expect(finaleProgress(570, 1000, 800)).toBeCloseTo(0.5)
  expect(finaleProgress(220, 1000, 450)).toBe(1)
  expect(finaleProgress(1080, 1500, 300)).toBeCloseTo(0.5)
  expect(finaleProgress(780, 1500, 0)).toBe(1)
  expect(finaleProgress(1080, 1500, 300)).toBeCloseTo(0.5)
})

test('mobile dots stay outside the text between charts in either scroll direction', () => {
  const from = new DOMRect(45, -120, 300, 250)
  const to = new DOMRect(15, 720, 360, 300)
  for (const x of [90, 510]) {
    const dot = { x, y: 250, r: 3, color: '#111', alpha: 1 }
    const point = (p: number) => streamPoint(dot, dot, from, to, 12, p, 0.42)
    expect(point(0)).toMatchObject({ x: 45 + x / 2, y: 5 })
    expect(point(1)).toMatchObject({ x: 15 + x * 0.6, y: 870 })
    const middle = point(0.5)
    for (let i = 100; i >= 0; i--) {
      const sample = point(i / 100)
      if (sample.y > from.bottom && sample.y < to.top) {
        expect(Math.min(sample.x, 390 - sample.x) + sample.r).toBeLessThan(15)
      }
    }
    expect(point(0.5)).toEqual(middle)
  }
})
