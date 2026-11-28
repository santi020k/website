// @vitest-environment node
// Font instancing runs WebAssembly that needs Node's own typed arrays.
import { createSatoriRenderer } from '@santi020k/og/satori'
import { describe, expect, test } from 'vitest'

import options, {
  displayMeasure,
  fitDisplay,
  HEIGHT,
  type OgCardDisplay,
  WIDTH
} from '../../../scripts/js/render-og-card.mjs'

describe('fitDisplay', () => {
  test('keeps one line per paragraph when a poster title allows it', () => {
    const fitted = fitDisplay(['Work that shipped.', 'Built to hold up.'], { lines: 3, max: 128, min: 56, width: 980 })

    expect(fitted.lines).toEqual([['Work that shipped.'], ['Built to hold up.']])
    expect(fitted.size).toBeGreaterThanOrEqual(92)
  })

  test('wraps long titles within the measure and the line limit', () => {
    const title = 'Configuring MongoDB with Homebrew on macOS: Converting a Standalone Instance to a Replica Set'
    const fitted = fitDisplay([title], { lines: 4, max: 96, min: 40, width: 560 })
    const lines = fitted.lines.flat()

    expect(lines.length).toBeLessThanOrEqual(4)
    expect(lines.join(' ')).toBe(title)

    for (const line of lines) expect(displayMeasure.measure(line, fitted.size, -0.05)).toBeLessThanOrEqual(560)
  })

  test('truncates with an ellipsis only when the minimum size still overflows', () => {
    const fitted = fitDisplay(['word '.repeat(80).trim()], { lines: 2, max: 60, min: 40, width: 400 })

    expect(fitted.size).toBe(40)
    expect(fitted.lines.flat()).toHaveLength(2)
    expect(fitted.lines.flat().at(-1)).toMatch(/…$/u)
  })
})

describe('studio OG card', () => {
  const renderer = createSatoriRenderer(options)

  test.each<OgCardDisplay>([
    {
      label: 'Portfolio 14–26©',
      layout: 'stage',
      subtitle: 'Built to hold up.',
      title: 'Work that shipped.',
      count: 24
    },
    {
      label: 'Engineering leader · full-stack architect',
      layout: 'home',
      subtitle: 'Molina.',
      theme: 'night',
      title: 'Santiago'
    },
    {
      images: ['src/assets/photos/travel/balloons-at-sunrise.webp', 'src/assets/photos/travel/bay-at-night.webp'],
      label: 'Travel & life abroad',
      layout: 'stack',
      subtitle: 'more than one place.',
      title: 'A life in'
    },
    {
      accent: '#a44d10',
      image: 'src/content/project/astro-doctor/cover-horizontal.webp',
      label: 'Personal project 26©',
      layout: 'cover',
      size: 'display',
      title: 'Astro Doctor.'
    }
  ])('draws $layout text as paths, independent of installed fonts', async display => {
    const svg = await renderer(
      { display },
      { format: 'svg', height: HEIGHT, outputPath: 'studio-card.svg', root: process.cwd(), width: WIDTH }
    )

    expect(typeof svg).toBe('string')
    expect(svg).toContain(`viewBox="0 0 ${WIDTH} ${HEIGHT}"`)
    expect(svg).not.toContain('<text')
    expect(svg).toContain('<path')
  })
})
