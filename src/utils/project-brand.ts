export interface ProjectBrandPalette {
  primary: string
  secondary: string
  surface: string
}

interface HslColor {
  hue: number
  lightness: number
  saturation: number
}

interface RgbColor {
  blue: number
  green: number
  red: number
}

const HEX_COLOR_PATTERN = /^#[\da-f]{6}$/iu
const GRADIENT_CONTRAST_SAMPLES = 20

export const MINIMUM_PROJECT_TEXT_CONTRAST = 4.5
// Hex equivalents of Lumen's named santi020k canvas tokens for contrast calculations.
export const PROJECT_LIGHT_CANVAS = '#f8f7fd'
export const PROJECT_DARK_CANVAS = '#110c1d'
export const PROJECT_DARK_SURFACE = '#1c1528'

export const DEFAULT_PROJECT_BRAND = {
  primary: '#8747ff',
  secondary: '#b78cff',
  surface: PROJECT_DARK_CANVAS
} satisfies ProjectBrandPalette

const normalizeHex = (value: string) => {
  if (!HEX_COLOR_PATTERN.test(value)) throw new TypeError(`Invalid project brand color: ${value}`)

  return value.toLowerCase()
}

const hexToRgb = (value: string): RgbColor => {
  const normalized = normalizeHex(value)

  return {
    blue: Number.parseInt(normalized.slice(5, 7), 16),
    green: Number.parseInt(normalized.slice(3, 5), 16),
    red: Number.parseInt(normalized.slice(1, 3), 16)
  }
}

const rgbToHex = ({ blue, green, red }: RgbColor) =>
  `#${[red, green, blue].map(channel => Math.round(channel).toString(16).padStart(2, '0')).join('')}`

const rgbToHsl = ({ blue, green, red }: RgbColor): HslColor => {
  const r = red / 255
  const g = green / 255
  const b = blue / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const lightness = (max + min) / 2
  const delta = max - min

  if (delta === 0) return { hue: 0, lightness, saturation: 0 }

  const saturation = delta / (1 - Math.abs(2 * lightness - 1))
  let hue: number

  if (max === r) hue = ((g - b) / delta) % 6
  else if (max === g) hue = (b - r) / delta + 2
  else hue = (r - g) / delta + 4

  return {
    hue: (hue * 60 + 360) % 360,
    lightness,
    saturation
  }
}

const getRelativeLuminance = ({ blue, green, red }: RgbColor) => {
  const toLinearChannel = (channel: number) => {
    const normalized = channel / 255

    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
  }

  return 0.2126 * toLinearChannel(red) + 0.7152 * toLinearChannel(green) + 0.0722 * toLinearChannel(blue)
}

export const getProjectColorContrast = (first: string, second: string) => {
  const firstLuminance = getRelativeLuminance(hexToRgb(first))
  const secondLuminance = getRelativeLuminance(hexToRgb(second))
  const lighter = Math.max(firstLuminance, secondLuminance)
  const darker = Math.min(firstLuminance, secondLuminance)

  return (lighter + 0.05) / (darker + 0.05)
}

/** Night or white, whichever reads better over a field of the project's own color. */
export const getProjectPosterInk = (color: string) =>
  getProjectColorContrast(color, '#0a0a0a') >= getProjectColorContrast(color, '#ffffff') ? '#0a0a0a' : '#ffffff'

const mixRgb = (color: RgbColor, target: RgbColor, amount: number): RgbColor => ({
  blue: color.blue + (target.blue - color.blue) * amount,
  green: color.green + (target.green - color.green) * amount,
  red: color.red + (target.red - color.red) * amount
})

export const getReadableProjectColor = (color: string, background: string) => {
  const normalizedColor = normalizeHex(color)
  const normalizedBackground = normalizeHex(background)

  if (getProjectColorContrast(normalizedColor, normalizedBackground) >= MINIMUM_PROJECT_TEXT_CONTRAST)
    return normalizedColor

  const source = hexToRgb(normalizedColor)
  const backgroundLuminance = getRelativeLuminance(hexToRgb(normalizedBackground))
  const target = backgroundLuminance > 0.45 ? hexToRgb('#000000') : hexToRgb('#ffffff')

  for (let amount = 0.05; amount <= 1; amount += 0.05) {
    const candidate = rgbToHex(mixRgb(source, target, amount))

    if (getProjectColorContrast(candidate, normalizedBackground) >= MINIMUM_PROJECT_TEXT_CONTRAST) return candidate
  }

  return backgroundLuminance > 0.45 ? '#000000' : '#ffffff'
}

export const getProjectGradientMinimumContrast = (first: string, second: string, background: string) => {
  const firstRgb = hexToRgb(first)
  const secondRgb = hexToRgb(second)
  const normalizedBackground = normalizeHex(background)

  return Math.min(
    ...Array.from({ length: GRADIENT_CONTRAST_SAMPLES + 1 }, (_, index) => {
      const amount = index / GRADIENT_CONTRAST_SAMPLES
      const sample = rgbToHex(mixRgb(firstRgb, secondRgb, amount))

      return getProjectColorContrast(sample, normalizedBackground)
    })
  )
}

export const getReadableProjectGradientColors = (
  first: string,
  second: string,
  background: string
): readonly [string, string] => {
  const normalizedBackground = normalizeHex(background)
  const readableFirst = getReadableProjectColor(first, normalizedBackground)
  const readableSecond = getReadableProjectColor(second, normalizedBackground)

  if (
    getProjectGradientMinimumContrast(readableFirst, readableSecond, normalizedBackground) >=
    MINIMUM_PROJECT_TEXT_CONTRAST
  )
    return [readableFirst, readableSecond]

  const backgroundLuminance = getRelativeLuminance(hexToRgb(normalizedBackground))
  const target = backgroundLuminance > 0.45 ? '#000000' : '#ffffff'
  const targetRgb = hexToRgb(target)
  const readableFirstRgb = hexToRgb(readableFirst)
  const readableSecondRgb = hexToRgb(readableSecond)

  for (let amount = 0.05; amount <= 1; amount += 0.05) {
    const candidateFirst = rgbToHex(mixRgb(readableFirstRgb, targetRgb, amount))
    const candidateSecond = rgbToHex(mixRgb(readableSecondRgb, targetRgb, amount))

    if (
      getProjectGradientMinimumContrast(candidateFirst, candidateSecond, normalizedBackground) >=
      MINIMUM_PROJECT_TEXT_CONTRAST
    )
      return [candidateFirst, candidateSecond]
  }

  return [target, target]
}

const toHslChannels = (value: string) => {
  const { hue, lightness, saturation } = rgbToHsl(hexToRgb(value))

  return `${Math.round(hue)} ${Math.round(saturation * 100)}% ${Math.round(lightness * 100)}%`
}

export const getProjectBrandStyle = (brand?: ProjectBrandPalette) => {
  const palette = brand ?? DEFAULT_PROJECT_BRAND
  const primary = normalizeHex(palette.primary)
  const secondary = normalizeHex(palette.secondary)
  const surface = normalizeHex(palette.surface)
  const primaryOnLight = getReadableProjectColor(primary, PROJECT_LIGHT_CANVAS)
  // Gallery labels sit on the elevated surface, which needs more contrast than the canvas.
  const primaryOnDark = getReadableProjectColor(primary, PROJECT_DARK_SURFACE)

  const [titlePrimaryOnLight, titleSecondaryOnLight] = getReadableProjectGradientColors(
    primary,
    secondary,
    PROJECT_LIGHT_CANVAS
  )

  const [titlePrimaryOnDark, titleSecondaryOnDark] = getReadableProjectGradientColors(
    primary,
    secondary,
    PROJECT_DARK_CANVAS
  )

  return [
    `--project-primary: ${toHslChannels(primary)}`,
    `--project-secondary: ${toHslChannels(secondary)}`,
    `--project-surface: ${toHslChannels(surface)}`,
    `--project-primary-readable: ${toHslChannels(primaryOnLight)}`,
    `--project-primary-readable-dark: ${toHslChannels(primaryOnDark)}`,
    `--project-title-primary-readable: ${titlePrimaryOnLight}`,
    `--project-title-secondary-readable: ${titleSecondaryOnLight}`,
    `--project-title-primary-readable-dark: ${titlePrimaryOnDark}`,
    `--project-title-secondary-readable-dark: ${titleSecondaryOnDark}`
  ].join('; ')
}
