import { describe, expect, test } from 'vitest'

import {
  accentOnNight,
  axisPosition,
  byCareerStart,
  careerAxis,
  careerDuration,
  contrastRatio,
  labelSide
} from '../career-playback'

const utc = (year: number, month: number, day = 1) => new Date(Date.UTC(year, month - 1, day))

describe('career axis', () => {
  const now = utc(2026, 12, 16)
  const axis = careerAxis([{ start: utc(2017, 4) }, { start: utc(2014, 1), end: utc(2017, 4) }], now)

  test('runs from 1 January of the first year to today, with a tick per year', () => {
    expect(axis.start).toBe(Date.UTC(2014, 0, 1))
    expect(axis.end).toBe(now.getTime())
    expect(axis.ticks.map(tick => tick.year)).toEqual([
      2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026
    ])
    expect(axis.ticks[0]?.at).toBe(0)
    expect(axis.ticks.at(-1)?.at).toBeLessThan(1)
  })

  test('places dates between 0 and 1 and clamps the ones outside', () => {
    expect(axisPosition(utc(2014, 1), axis)).toBe(0)
    expect(axisPosition(now, axis)).toBe(1)
    expect(axisPosition(utc(2010, 1), axis)).toBe(0)
    expect(axisPosition(utc(2030, 1), axis)).toBe(1)
    expect(axisPosition(utc(2020, 6), axis)).toBeCloseTo(0.4955, 3)
  })
})

test('names sit after a bar while it ends in the first two thirds, and before it after that', () => {
  expect(labelSide(0.25)).toBe('after')
  expect(labelSide(0.68)).toBe('after')
  expect(labelSide(0.7)).toBe('before')
  expect(labelSide(1)).toBe('before')
})

test('orders roles by start date, the longer role first on a shared start', () => {
  const roles = [
    { id: 'x-games', start: utc(2025, 1), end: utc(2025, 7) },
    { id: 'contract', start: utc(2019, 1), end: utc(2019, 6) },
    { id: 'current', start: utc(2019, 1) },
    { id: 'first', start: utc(2014, 1), end: utc(2017, 4) }
  ]

  expect(byCareerStart(roles).map(role => role.id)).toEqual(['first', 'current', 'contract', 'x-games'])
  expect(roles[0]?.id).toBe('x-games')
})

describe('career duration', () => {
  test('counts months like the case studies, in each language', () => {
    expect(careerDuration(utc(2014, 1), utc(2017, 4), 'en')).toBe('3 years, 4 months')
    expect(careerDuration(utc(2014, 1), utc(2017, 4), 'es')).toBe('3 años y 4 meses')
  })

  test('counts the start month, and drops an empty part', () => {
    expect(careerDuration(utc(2025, 1), utc(2025, 6, 15), 'en')).toBe('6 months')
    expect(careerDuration(utc(2020, 1, 15), utc(2020, 6), 'en')).toBe('5 months')
    expect(careerDuration(utc(2018, 12), utc(2019, 11, 15), 'es')).toBe('1 año')
    expect(careerDuration(utc(2020, 1), utc(2021, 1), 'en')).toBe('1 year, 1 month')
  })
})

describe('bar colours on the night board', () => {
  test('keeps a primary that reads against the board', () => {
    expect(accentOnNight({ primary: '#ff5c00', secondary: '#f8f7f3' })).toBe('#ff5c00')
  })

  test('falls back to the secondary, then to a lifted primary', () => {
    expect(accentOnNight({ primary: '#0d4060', secondary: '#0090a8' })).toBe('#0090a8')

    const lifted = accentOnNight({ primary: '#0d4060', secondary: '#101010' })

    expect(lifted).not.toBe('#0d4060')
    expect(contrastRatio(lifted, '#0a0a0a')).toBeGreaterThanOrEqual(3)
  })

  test('measures contrast the WCAG way', () => {
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 5)
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
  })
})
