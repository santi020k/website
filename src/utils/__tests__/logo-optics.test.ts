import { describe, expect, test } from 'vitest'
import { getLogoInk, getLogoOpticalSize, getLogoOpticalStyle } from '@/utils/logo-optics'

interface PixelBox {
  bottom: number
  left: number
  right: number
  top: number
}

const toNumber = (value: string) => Number.parseFloat(value)

/** Draw opaque rectangles into a transparent RGBA canvas. */
const createCanvas = (width: number, height: number, ...boxes: PixelBox[]) => {
  const pixels = new Uint8Array(width * height * 4)

  for (const box of boxes) {
    for (let y = box.top; y < box.bottom; y++) {
      for (let x = box.left; x < box.right; x++) pixels[(y * width + x) * 4 + 3] = 255
    }
  }

  return pixels
}

const solid = { bottom: 1, density: 1, left: 0, right: 1, spreadHeight: 1, spreadWidth: 1, top: 0 }

describe('logo optics', () => {
  test('measures the visible mark and its ink spread as shares of the canvas', () => {
    const ink = getLogoInk(createCanvas(100, 50, { bottom: 40, left: 30, right: 90, top: 10 }), 100, 50, 4)

    expect(ink).toMatchObject({ bottom: 0.8, left: 0.3, right: 0.9, top: 0.2 })
    // A solid rectangle spreads like a uniform box of its own size.
    expect(ink?.spreadWidth).toBeCloseTo(0.6, 2)
    expect(ink?.spreadHeight).toBeCloseTo(0.6, 2)
    expect(ink?.density).toBeCloseTo(1, 2)
    expect(getLogoInk(new Uint8Array(16), 2, 2, 4)).toBeUndefined()
  })

  test('counts sparse ascenders and descenders for less than the letters between them', () => {
    const allCaps = getLogoInk(createCanvas(100, 40, { bottom: 40, left: 0, right: 100, top: 0 }), 100, 40, 4)
    const lowercase = getLogoInk(
      createCanvas(
        100,
        40,
        { bottom: 30, left: 0, right: 100, top: 10 },
        { bottom: 10, left: 10, right: 14, top: 0 },
        { bottom: 40, left: 60, right: 64, top: 30 }
      ),
      100,
      40,
      4
    )

    expect(lowercase?.spreadHeight).toBeLessThan(allCaps?.spreadHeight ?? 0)
  })

  test('gives marks of different shapes the same visible area', () => {
    const wide = getLogoOpticalSize({ height: 100, width: 500 })
    const square = getLogoOpticalSize({ height: 100, width: 100 })
    const area = (size: ReturnType<typeof getLogoOpticalSize>, aspect: number) => toNumber(size.width) ** 2 / aspect

    expect(toNumber(wide.width)).toBeGreaterThan(toNumber(square.width))
    expect(area(wide, 5) / area(square, 1)).toBeCloseTo(1, 4)
  })

  test('shrinks heavy marks, applies optical overrides, and recenters padded files', () => {
    const heavy = getLogoOpticalSize({ height: 100, width: 300 }, { ...solid, density: 0.9 })
    const light = getLogoOpticalSize({ height: 100, width: 300 }, { ...solid, density: 0.3 })
    const tuned = getLogoOpticalSize({ height: 100, width: 300 }, { ...solid, density: 0.3 }, { scale: 0.9 })
    const padded = getLogoOpticalSize(
      { height: 100, width: 100 },
      { bottom: 0.9, density: 0.5, left: 0.3, right: 0.9, spreadHeight: 0.8, spreadWidth: 0.6, top: 0.1 }
    )

    expect(toNumber(heavy.width)).toBeLessThan(toNumber(light.width))
    expect(toNumber(tuned.width)).toBeCloseTo(toNumber(light.width) * 0.9, 2)
    expect(padded.shift).toBe('-10% 0%')
    expect(getLogoOpticalStyle(padded)).toContain('--logo-shift: -10% 0%')
  })

  test('caps tall marks by height', () => {
    const tall = getLogoOpticalSize({ height: 400, width: 100 }, undefined, { maxMarkHeightRem: 2 })

    expect(tall.maxWidth).toBe('0.5rem')
  })
})
