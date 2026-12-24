/**
 * Data for the /work/ career replay (components/pages/work/WorkPlayback.astro): every role on
 * one time axis from the first start date to today, in the order the roles began, with the
 * colour each bar takes on the night board.
 */
import type { Locale } from '@/i18n/locale'
import { getMonthDifference } from '@/utils/project-meta'

const DAY = 86_400_000

/** The night board's surface (tokens.css `--color-mono-night`). */
const NIGHT = '#0a0a0a'

/** WCAG's minimum for graphics; a bar below it would sink into the board. */
const MIN_BAR_CONTRAST = 3

export interface CareerSpan {
  start: Date
  end?: Date | undefined
}

export interface CareerAxis {
  /** Milliseconds at the left edge: 1 January of the first year. */
  start: number
  /** Milliseconds at the right edge: today. */
  end: number
  /** The years that begin inside the axis, with their position from 0 to 1. */
  ticks: { at: number; year: number }[]
}

/** The axis runs from 1 January of the earliest start year to `now`. */
export const careerAxis = (spans: readonly CareerSpan[], now: Date): CareerAxis => {
  const firstYear = Math.min(...spans.map(span => span.start.getUTCFullYear()))
  const start = Date.UTC(firstYear, 0, 1)
  const end = Math.max(now.getTime(), start + DAY)
  const ticks: CareerAxis['ticks'] = []

  for (let year = firstYear; Date.UTC(year, 0, 1) <= end; year += 1) {
    ticks.push({ at: axisPosition(new Date(Date.UTC(year, 0, 1)), { end, start }), year })
  }

  return { end, start, ticks }
}

/** A date's place on the axis, from 0 (start) to 1 (today), rounded for CSS. */
export const axisPosition = (date: Date, axis: Pick<CareerAxis, 'end' | 'start'>): number => {
  const position = (date.getTime() - axis.start) / (axis.end - axis.start)

  return Math.round(Math.min(1, Math.max(0, position)) * 10_000) / 10_000
}

/**
 * A bar's name sits after the bar while there is room to its right, and before the bar
 * once the bar reaches the last third of the axis.
 */
export const labelSide = (to: number): 'after' | 'before' => (to <= 0.68 ? 'after' : 'before')

/** "3 years, 4 months" or "3 años y 4 meses", counted like the rest of the site. */
export const careerDuration = (start: Date, end: Date, locale: Locale): string => {
  const total = getMonthDifference(start, end)
  const years = Math.floor(total / 12)
  const months = total % 12
  const unit = (value: number, name: 'month' | 'year') =>
    new Intl.NumberFormat(locale, { style: 'unit', unit: name, unitDisplay: 'long' }).format(value)
  const parts = [...(years > 0 ? [unit(years, 'year')] : []), ...(months > 0 ? [unit(months, 'month')] : [])]

  return new Intl.ListFormat(locale, { style: 'long', type: 'unit' }).format(parts)
}

const channel = (value: number) => {
  const normalized = value / 255

  return normalized <= 0.039_28 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
}

const luminance = (hex: string) => {
  const value = Number.parseInt(hex.slice(1), 16)

  return 0.2126 * channel((value >> 16) & 255) + 0.7152 * channel((value >> 8) & 255) + 0.0722 * channel(value & 255)
}

export const contrastRatio = (first: string, second: string): number => {
  const a = luminance(first)
  const b = luminance(second)

  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

/**
 * The brand colour a bar takes on the night board: the primary when it reads against the
 * board, then the secondary, then the primary lifted toward white until it does.
 */
export const accentOnNight = (brand: { primary: string; secondary: string }): string => {
  for (const color of [brand.primary, brand.secondary]) {
    if (contrastRatio(color, NIGHT) >= MIN_BAR_CONTRAST) return color
  }

  const value = Number.parseInt(brand.primary.slice(1), 16)
  const rgb = [(value >> 16) & 255, (value >> 8) & 255, value & 255]

  for (let lift = 0.1; lift < 1; lift += 0.1) {
    const lifted = `#${rgb
      .map(part =>
        Math.round(part + (255 - part) * lift)
          .toString(16)
          .padStart(2, '0')
      )
      .join('')}`

    if (contrastRatio(lifted, NIGHT) >= MIN_BAR_CONTRAST) return lifted
  }

  return '#ffffff'
}

/** Roles in the order they began; ties keep the longer role first. */
export const byCareerStart = <T extends CareerSpan>(spans: readonly T[]): T[] =>
  [...spans].sort(
    (a, b) =>
      a.start.getTime() - b.start.getTime() ||
      (b.end?.getTime() ?? Number.POSITIVE_INFINITY) - (a.end?.getTime() ?? Number.POSITIVE_INFINITY)
  )
