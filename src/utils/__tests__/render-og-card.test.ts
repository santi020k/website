// @vitest-environment node
// Font instancing runs WebAssembly that needs Node's own typed arrays.
import { createSatoriRenderer } from '@santi020k/og/satori'
import { describe, expect, test } from 'vitest'

import { collectCards } from '../../../scripts/js/generate-og-images.js'
import options, {
  displayMeasure,
  fitCardTitle,
  fitDisplay,
  fitsTopBar,
  HEIGHT,
  type OgCardDisplay,
  WIDTH
} from '../../../scripts/js/render-og-card.mjs'

// Read once while the file loads, so no single test pays for reading every post and project.
const cards = await collectCards()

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

  test('breaks a scoped package name after its slash instead of cutting the title', () => {
    const title = 'What Is New in @santi020k/eslint-config-basic v2.0'
    const fitted = fitDisplay([title], { lines: 6, max: 92, min: 44, width: 504 })
    const lines = fitted.lines.flat()

    expect(lines.join('').replaceAll(' ', '')).toBe(title.replaceAll(' ', ''))
    expect(lines.some(line => line.endsWith('@santi020k/'))).toBe(true)
  })

  test('gives up a little size to keep a short word off its own line', () => {
    const fitted = fitDisplay(['Reading a heat spike with Coolstead 2'], { lines: 6, max: 92, min: 44, width: 504 })
    const widths = fitted.lines.flat().map(line => displayMeasure.measure(line, fitted.size, -0.05))

    expect(Math.min(...widths) / Math.max(...widths)).toBeGreaterThan(0.6)
    expect(fitted.size).toBeGreaterThanOrEqual(92 * 0.8)
  })

  test('truncates with an ellipsis only when the minimum size still overflows', () => {
    const fitted = fitDisplay(['word '.repeat(80).trim()], { lines: 2, max: 60, min: 40, width: 400 })

    expect(fitted.size).toBe(40)
    expect(fitted.lines.flat()).toHaveLength(2)
    expect(fitted.lines.flat().at(-1)).toMatch(/…$/u)
  })
})

describe('every published card', () => {
  // `check:og` only compares hashes, so a title cut short or drawn over itself would pass it.
  test('sets every title whole and inside its room, with a label that clears the wordmark', () => {
    const compact = (value: string) => value.replace(/\s+/gu, '')
    const broken = cards.flatMap(card => {
      const display = card.data.display as OgCardDisplay
      const { lines, size, width } = fitCardTitle(display)
      const drawn = lines.flat()
      const whole = compact(drawn.join('')) === compact(`${display.title}${display.subtitle ?? ''}`)
      const inside = drawn.every(line => displayMeasure.measure(line, size, -0.05) <= width)

      return whole && inside && fitsTopBar(display.label) ? [] : [`${card.output}: ${drawn.join(' / ')}`]
    })

    expect(cards.length).toBeGreaterThan(0)
    expect(broken).toEqual([])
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
      label: 'Lead Product Engineer · Full-stack web and mobile',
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
      image: 'src/content/project/react-js-colombia/cover-horizontal.webp',
      label: 'Personal project 26©',
      layout: 'cover',
      size: 'display',
      title: 'ReactJS Colombia.'
    },
    {
      background: '#6d28d9',
      image: 'src/assets/screens/vdiff-home.webp',
      ink: '#ffffff',
      label: 'Personal project 26©',
      layout: 'poster',
      mark: 'light',
      size: 'display',
      title: 'Vdiff.'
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
