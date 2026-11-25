import type { ImageMetadata } from 'astro'

import sharp from 'sharp'

/** Where a logo's ink sits inside its file, as shares of the canvas. */
export interface LogoInk {
  bottom: number
  /** Ink mass per unit of the spread box: how heavy the mark reads. */
  density: number
  left: number
  right: number
  /** Height of a uniform box with the same vertical ink spread (√12 · standard deviation). */
  spreadHeight: number
  /** Width of a uniform box with the same horizontal ink spread (√12 · standard deviation). */
  spreadWidth: number
  top: number
}

export interface LogoOpticalOptions {
  /** Tallest the visible mark may render, so very tall marks stay inside the tile. */
  maxMarkHeightRem?: number
  /** Hand-tuned optical correction applied after measuring, for marks the model misjudges. */
  scale?: number | undefined
}

export interface LogoOpticalSize {
  /** Image width cap that keeps the visible mark within the tallest allowed height. */
  maxWidth: string
  /** `translate` value that centers the visible mark instead of the file's canvas. */
  shift: string
  /** Image width as a share of the tile's content box. */
  width: string
}

type LogoDimensions = Pick<ImageMetadata, 'height' | 'width'>

// Marks share one visible area, measured where the ink actually sits: a lowercase wordmark's
// ascenders and descenders count for less than all-caps letters that fill the whole box.
const TILE_AREA_RATIO = 0.11
// Ink per unit of spread area for a regular-weight wordmark. Heavier marks shrink towards it.
const REFERENCE_DENSITY = 0.5
const DENSITY_WEIGHT = 0.5
const MIN_WEIGHT = 0.85
const MAX_WEIGHT = 1.4
const MAX_MARK_WIDTH = 0.96
const DEFAULT_MAX_MARK_HEIGHT_REM = 2.4
const VISIBLE_ALPHA = 8

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const round = (value: number) => Number(value.toFixed(3))

/** Measure the visible bounds and ink spread of raw interleaved pixels whose last channel is alpha. */
export const getLogoInk = (
  pixels: Uint8Array,
  width: number,
  height: number,
  channels: number
): LogoInk | undefined => {
  let left = width
  let top = height
  let right = -1
  let bottom = -1
  let mass = 0
  let sumX = 0
  let sumY = 0
  let sumXX = 0
  let sumYY = 0

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = pixels[(y * width + x) * channels + channels - 1] ?? 0

      if (alpha <= VISIBLE_ALPHA) continue

      const weight = alpha / 255

      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
      mass += weight
      sumX += weight * x
      sumY += weight * y
      sumXX += weight * x * x
      sumYY += weight * y * y
    }
  }

  if (right < 0) return undefined

  const meanX = sumX / mass
  const meanY = sumY / mass
  // A one-pixel mark has no variance; keep at least a pixel of spread.
  const spreadWidth = Math.max(1, Math.sqrt(12 * Math.max(0, sumXX / mass - meanX ** 2)))
  const spreadHeight = Math.max(1, Math.sqrt(12 * Math.max(0, sumYY / mass - meanY ** 2)))

  return {
    bottom: (bottom + 1) / height,
    density: mass / (spreadWidth * spreadHeight),
    left: left / width,
    right: (right + 1) / width,
    spreadHeight: spreadHeight / height,
    spreadWidth: spreadWidth / width,
    top: top / height
  }
}

const measurements = new Map<string, Promise<LogoInk | undefined>>()

/**
 * Measure a logo's ink at build time. Astro keeps the source path on imported images as a
 * non-enumerable `fsPath`; without it (or on any decoding error) the full canvas is used instead.
 */
export const measureLogoInk = (logo: ImageMetadata) => {
  const { fsPath } = logo as ImageMetadata & { fsPath?: string }

  if (!fsPath) return Promise.resolve(undefined)

  let measurement = measurements.get(fsPath)

  if (!measurement) {
    measurement = sharp(fsPath)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
      .then(({ data, info }) => getLogoInk(data, info.width, info.height, info.channels))
      .catch(() => undefined)

    measurements.set(fsPath, measurement)
  }

  return measurement
}

/**
 * Size a logo so every mark in a row carries the same optical weight: equal inked area, lighter for
 * heavy strokes, capped in height, and centered on the mark rather than on the file's padding.
 */
export const getLogoOpticalSize = (
  logo: LogoDimensions,
  ink?: LogoInk,
  { maxMarkHeightRem = DEFAULT_MAX_MARK_HEIGHT_REM, scale = 1 }: LogoOpticalOptions = {}
): LogoOpticalSize => {
  const { height, width } = logo
  const measured = ink ?? {
    bottom: 1,
    density: REFERENCE_DENSITY,
    left: 0,
    right: 1,
    spreadHeight: 1,
    spreadWidth: 1,
    top: 0
  }

  const boxWidth = measured.right - measured.left
  const markHeight = (measured.bottom - measured.top) * height
  const spreadAspect = (measured.spreadWidth * width) / (measured.spreadHeight * height)
  const weight = clamp((measured.density / REFERENCE_DENSITY) ** -DENSITY_WEIGHT, MIN_WEIGHT, MAX_WEIGHT)
  const spreadShare = Math.sqrt(TILE_AREA_RATIO * spreadAspect) * weight * scale
  const markShare = Math.min(MAX_MARK_WIDTH, (spreadShare * boxWidth) / measured.spreadWidth)
  const imageShare = markShare / boxWidth
  const maxImageWidth = (maxMarkHeightRem * width) / markHeight
  const shiftX = (0.5 - (measured.left + measured.right) / 2) * 100
  const shiftY = (0.5 - (measured.top + measured.bottom) / 2) * 100

  return {
    maxWidth: `${round(maxImageWidth)}rem`,
    shift: `${round(shiftX)}% ${round(shiftY)}%`,
    width: `${round(imageShare * 100)}%`
  }
}

export const getLogoOpticalStyle = ({ maxWidth, shift, width }: LogoOpticalSize) =>
  `--logo-width: ${width}; --logo-max-width: ${maxWidth}; --logo-shift: ${shift}`
