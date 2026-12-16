import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

import { isFrontmatter, parseFrontmatter } from './utils/frontmatter.mjs'

const SCRIPT_PATH = fileURLToPath(import.meta.url)
const ROOT = path.resolve(path.dirname(SCRIPT_PATH), '..', '..')
const PROJECTS_ROOT = path.join(ROOT, 'src', 'content', 'project')
const FONT_PATH = path.join(ROOT, 'public', 'fonts', 'Montserrat-Bold.ttf')

/**
 * @typedef {{blue: number, green: number, red: number}} RgbColor
 * @typedef {{hue: number, lightness: number, saturation: number}} HslColor
 * @typedef {{fileName: string, height: number, kind: 'thumbnail' | 'hero' | 'portrait' | 'background', width: number}} ImageVariant
 * @typedef {Awaited<ReturnType<typeof discoverProjects>>[number]} Project
 * @typedef {Pick<Project, 'brand' | 'logoAspect' | 'logoSurface' | 'role' | 'technologies' | 'title' | 'type'> & Partial<Pick<Project, 'hasMark' | 'logoBounds' | 'logoCoverage' | 'logoScale'>>} ProjectArtwork
 * @typedef {ReturnType<typeof getLogoBox>} LogoBox
 */

/** @satisfies {readonly ImageVariant[]} */
export const IMAGE_VARIANTS = /** @type {const} */ ([
  { fileName: 'cover.webp', height: 1000, kind: 'thumbnail', width: 1600 },
  { fileName: 'cover-horizontal.webp', height: 1350, kind: 'hero', width: 2400 },
  { fileName: 'cover-vertical.webp', height: 1600, kind: 'portrait', width: 1200 },
  { fileName: 'cover-background.webp', height: 1350, kind: 'background', width: 2400 }
])

const FALLBACK_ACCENTS = /** @type {const} */ ([
  '#8b5cf6',
  '#a855f7',
  '#d946ef',
  '#ec4899',
  '#3b82f6',
  '#06b6d4',
  '#14b8a6',
  '#f59e0b'
])

const DEFAULT_BRAND = {
  secondary: '#b78cff',
  surface: '#10091c'
}

/** @param {string} value */
const escapeXml = value =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

const isRecord = isFrontmatter

/** @param {string} value */
const hashText = value => {
  let hash = 2166136261

  for (const character of value) {
    hash ^= character.codePointAt(0) ?? 0

    hash = Math.imul(hash, 16777619)
  }

  return hash >>> 0
}

/** @param {string} slug */
export const getFallbackAccent = slug => {
  const index = hashText(slug) % FALLBACK_ACCENTS.length

  return FALLBACK_ACCENTS[index] ?? FALLBACK_ACCENTS[0]
}

/** @param {RgbColor} color */
const rgbToHex = ({ blue, green, red }) =>
  `#${[red, green, blue].map(channel => channel.toString(16).padStart(2, '0')).join('')}`

/** @param {string} hex */
const hexToRgb = hex => {
  const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/iu.exec(hex)

  if (!match) throw new TypeError(`Invalid accent color: ${hex}`)

  return {
    blue: Number.parseInt(match[3] ?? '', 16),
    green: Number.parseInt(match[2] ?? '', 16),
    red: Number.parseInt(match[1] ?? '', 16)
  }
}

/** @param {RgbColor} color */
const getRelativeLuminance = color => {
  const channels = [color.red, color.green, color.blue].map(channel => {
    const normalized = channel / 255

    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
  })

  const [red = 0, green = 0, blue = 0] = channels

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/** @param {RgbColor} first @param {RgbColor} second */
const getContrastRatio = (first, second) => {
  const lighter = Math.max(getRelativeLuminance(first), getRelativeLuminance(second))
  const darker = Math.min(getRelativeLuminance(first), getRelativeLuminance(second))

  return (lighter + 0.05) / (darker + 0.05)
}

/** @param {RgbColor} color */
const rgbToHsl = ({ blue, green, red }) => {
  const r = red / 255
  const g = green / 255
  const b = blue / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const lightness = (max + min) / 2
  const delta = max - min

  if (delta === 0) return { hue: 0, lightness, saturation: 0 }

  const saturation = delta / (1 - Math.abs(2 * lightness - 1))
  let hue

  if (max === r) hue = ((g - b) / delta) % 6
  else if (max === g) hue = (b - r) / delta + 2
  else hue = (r - g) / delta + 4

  hue = (hue * 60 + 360) % 360

  return { hue, lightness, saturation }
}

/** @param {HslColor} color */
const hslToRgb = ({ hue, lightness, saturation }) => {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation
  const hueSegment = hue / 60
  const secondary = chroma * (1 - Math.abs((hueSegment % 2) - 1))

  const channels = [
    [chroma, secondary, 0],
    [secondary, chroma, 0],
    [0, chroma, secondary],
    [0, secondary, chroma],
    [secondary, 0, chroma],
    [chroma, 0, secondary]
  ][Math.floor(hueSegment) % 6] ?? [0, 0, 0]

  const match = lightness - chroma / 2
  const [red = 0, green = 0, blue = 0] = channels

  return {
    blue: Math.round((blue + match) * 255),
    green: Math.round((green + match) * 255),
    red: Math.round((red + match) * 255)
  }
}

/** @param {string} accent */
export const getReadableAccent = (accent, backgroundColor = '#10091c') => {
  const color = hexToRgb(accent)
  const background = hexToRgb(backgroundColor)

  if (getContrastRatio(color, background) >= 4.5) return accent.toLowerCase()

  const { hue, lightness, saturation } = rgbToHsl(color)
  const readableSaturation = Math.max(saturation, 0.52)

  for (let readableLightness = lightness; readableLightness <= 0.9; readableLightness += 0.02) {
    const mixed = hslToRgb({
      hue,
      lightness: readableLightness,
      saturation: readableSaturation
    })

    if (getContrastRatio(mixed, background) >= 4.5) return rgbToHex(mixed)
  }

  return '#fbf8ff'
}

/** @param {Uint8Array} pixels @param {string} fallback */
export const selectAccentFromPixels = (pixels, fallback) => {
  /** @type {Map<string, {color: RgbColor, count: number, score: number}>} */
  const buckets = new Map()

  for (let index = 0; index < pixels.length; index += 4) {
    const red = pixels[index] ?? 0
    const green = pixels[index + 1] ?? 0
    const blue = pixels[index + 2] ?? 0
    const alpha = pixels[index + 3] ?? 0

    if (alpha < 128) continue

    const color = { blue, green, red }
    const { lightness, saturation } = rgbToHsl(color)

    if (lightness < 0.16 || lightness > 0.86 || saturation < 0.28) continue

    const key = [red, green, blue].map(channel => Math.round(channel / 32) * 32).join('-')

    const existing = buckets.get(key) ?? { color, count: 0, score: 0 }
    const centeredLightness = 1 - Math.abs(lightness - 0.55)

    existing.count += 1

    existing.score += saturation * centeredLightness

    buckets.set(key, existing)
  }

  const selected = [...buckets.values()].filter(bucket => bucket.count >= 2).sort((a, b) => b.score - a.score)[0]

  return selected ? rgbToHex(selected.color) : fallback
}

/** @param {string} logoPath @param {string} fallback */
const getLogoAccent = async (logoPath, fallback) => {
  const { data } = await sharp(logoPath)
    .ensureAlpha()
    .resize(72, 72, { fit: 'inside' })
    .raw()
    .toBuffer({ resolveWithObject: true })

  return selectAccentFromPixels(data, fallback)
}

/** @param {string} source */
const readProjectFrontmatter = source => {
  const parsed = parseFrontmatter(source)

  if (!parsed) throw new Error('Missing YAML frontmatter')

  return parsed.frontmatter
}

/** @param {Record<string, unknown>} record @param {string} key */
const getString = (record, key) => {
  const value = record[key]

  return typeof value === 'string' ? value : undefined
}

/** @param {Record<string, unknown>} record @param {string} key @returns {string[]} */
const getStringArray = (record, key) => {
  const value = record[key]

  if (!Array.isArray(value)) return []

  return value.filter(item => typeof item === 'string')
}

/** @param {Record<string, unknown>} frontmatter @param {string} logoPath @param {string} slug */
const getBrandPalette = async (frontmatter, logoPath, slug) => {
  const configuredBrand = frontmatter.brand
  const extractedPrimary = await getLogoAccent(logoPath, getFallbackAccent(slug))

  if (!isRecord(configuredBrand)) {
    return {
      primary: extractedPrimary,
      secondary: DEFAULT_BRAND.secondary,
      surface: DEFAULT_BRAND.surface
    }
  }

  return {
    primary: getString(configuredBrand, 'primary') ?? extractedPrimary,
    secondary: getString(configuredBrand, 'secondary') ?? DEFAULT_BRAND.secondary,
    surface: getString(configuredBrand, 'surface') ?? DEFAULT_BRAND.surface
  }
}

/** @param {string} projectDirectory @param {Record<string, unknown>} coverImage */
const resolveLogoPath = (projectDirectory, coverImage) => {
  const configuredLogo = getString(coverImage, 'logo')

  if (!configuredLogo) throw new Error('coverImage.logo is required')

  return path.resolve(projectDirectory, configuredLogo)
}

// A single authored image can have a separate logo for the site's logo rows. A mark,
// scale or generated variant still requires the full artwork configuration.
/** @param {Record<string, unknown>} coverImage */
const getStandaloneCover = coverImage => {
  const fields = ['src', 'alt', 'ogImage']

  if ('logo' in coverImage) fields.push('logo', 'logoAspect', 'logoSurface')
  if (!Object.keys(coverImage).every(key => fields.includes(key))) return
  if (!getString(coverImage, 'alt')?.trim()) return

  return getString(coverImage, 'src')?.trim()
}

/**
 * Covers can draw a different file from `logo`: a brand's symbol instead of its full wordmark, or
 * a version drawn for dark grounds. `logo` and `logoSurface` stay as they are for the logo rows.
 * @param {string} projectDirectory @param {Record<string, unknown>} coverImage
 */
const resolveMarkPath = (projectDirectory, coverImage) => {
  const configuredMark = getString(coverImage, 'mark')

  return configuredMark ? path.resolve(projectDirectory, configuredMark) : undefined
}

/** @param {string} logoPath */
const openLogo = async logoPath => {
  const metadata = await sharp(logoPath).metadata()
  const longestSide = Math.max(metadata.width ?? 1, metadata.height ?? 1)
  const density = metadata.format === 'svg' ? Math.round(Math.min(2400, (72 * 1600) / longestSide)) : 72

  return sharp(logoPath, { density })
}

/** @param {string} logoPath */
export const getLogoBounds = async logoPath => {
  const logo = await openLogo(logoPath)

  const { data, info } = await logo.ensureAlpha().extractChannel('alpha').raw().toBuffer({ resolveWithObject: true })

  let left = info.width
  let top = info.height
  let right = -1
  let bottom = -1

  for (let index = 0; index < data.length; index += 1) {
    // Ignore nearly invisible fringe pixels when measuring the artwork.
    if ((data[index] ?? 0) <= 16) continue

    const x = index % info.width
    const y = Math.floor(index / info.width)

    left = Math.min(left, x)

    top = Math.min(top, y)

    right = Math.max(right, x)

    bottom = Math.max(bottom, y)
  }

  if (right < left || bottom < top) throw new Error(`Logo has no visible artwork: ${logoPath}`)

  return { height: bottom - top + 1, left, top, width: right - left + 1 }
}

/**
 * How much of its own box a logo fills with ink: about 1 for a solid app tile, well under 1 for a
 * bare symbol, an outline or a wordmark.
 * @param {string} logoPath @param {{height: number, width: number}} bounds
 */
export const getLogoCoverage = async (logoPath, bounds) => {
  const logo = await openLogo(logoPath)

  const data = await logo.ensureAlpha().extractChannel('alpha').raw().toBuffer()

  let mass = 0

  for (const alpha of data) {
    if (alpha > 16) mass += alpha / 255
  }

  return Math.min(1, mass / (bounds.width * bounds.height))
}

/** @param {string} [projectsRoot] @param {string[]} [slugs] */
export const discoverProjects = async (projectsRoot = PROJECTS_ROOT, slugs = []) => {
  const entries = await fs.readdir(projectsRoot, { withFileTypes: true })

  const directories = entries
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort()

  // A targeted render should not require logos for unrelated, hand-authored covers.
  const selected = slugs.length > 0 ? directories.filter(slug => slugs.includes(slug)) : directories

  const projects = await Promise.all(
    selected.map(async slug => {
      const directory = path.join(projectsRoot, slug)
      const files = await fs.readdir(directory)
      const entry = files.find(file => /^index\.mdx?$/u.test(file))

      if (!entry) throw new Error(`${slug}: index.md or index.mdx is required`)

      const source = await fs.readFile(path.join(directory, entry), 'utf8')
      const frontmatter = readProjectFrontmatter(source)
      const title = getString(frontmatter, 'title')
      const description = getString(frontmatter, 'description')
      const coverImage = frontmatter.coverImage

      if (!title || !description || !isRecord(coverImage)) {
        throw new Error(`${slug}: title, description, and coverImage are required`)
      }

      const standaloneCover = slugs.length === 0 && getStandaloneCover(coverImage)

      if (standaloneCover) {
        if ('logo' in coverImage) await sharp(resolveLogoPath(directory, coverImage)).metadata()
        await sharp(path.resolve(directory, standaloneCover)).metadata()

        return
      }

      const logoPath = resolveLogoPath(directory, coverImage)
      const logoScale = coverImage.logoScale ?? 1

      if (typeof logoScale !== 'number' || !Number.isFinite(logoScale) || logoScale < 0.75 || logoScale > 1.5) {
        throw new Error(`${slug}: coverImage.logoScale must be between 0.75 and 1.5`)
      }

      await fs.access(logoPath)

      const markPath = resolveMarkPath(directory, coverImage)

      if (markPath) await fs.access(markPath)

      const artworkPath = markPath ?? logoPath
      const logoBounds = await getLogoBounds(artworkPath)
      const brand = await getBrandPalette(frontmatter, logoPath, slug)

      return {
        accent: brand.primary,
        artworkPath,
        background: getString(coverImage, 'background'),
        brand,
        description,
        directory,
        hasMark: Boolean(markPath),
        logoAspect: getString(coverImage, 'logoAspect') ?? 'square',
        logoBounds,
        logoCoverage: await getLogoCoverage(artworkPath, logoBounds),
        logoPath,
        logoScale,
        logoSurface: getString(coverImage, 'logoSurface') ?? 'dark',
        role: getString(frontmatter, 'role') ?? 'Engineering project',
        slug,
        technologies: getStringArray(frontmatter, 'technologies').slice(0, 3),
        title,
        type: getString(frontmatter, 'kind') ?? 'project'
      }
    })
  )

  return projects.filter(project => project !== undefined)
}

/** @param {string} title @param {boolean} portrait */
export const splitTitle = (title, portrait) => {
  let limit = 20

  if (portrait) limit = 14
  else if (title.includes(' ')) limit = 18

  const words = title.split(/(?=[./@-])|\s+/u).filter(Boolean)
  const lines = []
  let current = ''

  for (const word of words) {
    const separator = current && !/^[./@-]/u.test(word) ? ' ' : ''
    const candidate = `${current}${separator}${word}`

    if (candidate.length > limit && current) {
      lines.push(current)

      current = word
    } else {
      current = candidate
    }
  }

  if (current) lines.push(current)

  return lines.slice(0, portrait ? 3 : 2)
}

/** @param {string} type */
const getTypeLabel = type => {
  if (type === 'work') return 'Selected work'

  if (type === 'community') return 'Community work'

  return 'Independent project'
}

// Every cover mark gets the same box area (a share of the centre square), whether it is an app
// tile, a bare symbol or a wordmark, so no cover reads louder than its neighbours. Sparse marks
// (outlines, thin symbols, two-line wordmarks) carry less ink in that box and grow a little.
// The whole mark stays inside the centre square that card crops keep.
const COVER_MARK_AREA = 0.27
const COVERAGE_WEIGHT = 0.1
const MAX_SPARSE_GROWTH = 1.15
const MAX_MARK_WIDTH = 0.84
const MAX_MARK_HEIGHT = 0.66

/** @param {number} value @param {number} min @param {number} max */
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

/** @param {ProjectArtwork} project @param {ImageVariant} variant */
const getLogoBox = (project, variant) => {
  if (variant.kind === 'hero' || variant.kind === 'portrait') {
    const size = Math.min(variant.width, variant.height)
    const bounds = project.logoBounds ?? { height: 1, width: 1 }
    const growth = clamp((project.logoCoverage ?? 1) ** -COVERAGE_WEIGHT, 1, MAX_SPARSE_GROWTH)
    const pixelScale =
      Math.sqrt(COVER_MARK_AREA / (bounds.width * bounds.height)) * size * growth * (project.logoScale ?? 1)
    const markWidth = bounds.width * pixelScale
    const markHeight = bounds.height * pixelScale
    // A plated logo leaves room for the plate around it inside the centre square.
    const room = needsLogoPlate(project) ? 0.78 : 1
    const fit = Math.min(1, (MAX_MARK_WIDTH * size) / markWidth, (MAX_MARK_HEIGHT * size) / markHeight) * room
    const width = Math.round(markWidth * fit)
    const height = Math.round(markHeight * fit)

    return {
      height,
      left: Math.round((variant.width - width) / 2),
      padding: 0,
      top: Math.round((variant.height - height) / 2),
      width
    }
  }

  const box = {
    height: Math.round(variant.height * 0.62),
    left: Math.round(variant.width * 0.61),
    top: Math.round(variant.height * 0.16),
    width: Math.round(variant.width * 0.31)
  }

  const paddingRatio = project.logoAspect === 'wide' ? 0.06 : 0.08

  return { ...box, padding: Math.round(Math.min(box.width, box.height) * paddingRatio) }
}

const LOGO_PLATE = '#f5f5f5'

// Covers are always dark. A logo drawn for light grounds, with no `mark` for dark ones, sits on a
// whitesmoke plate so it stays legible.
/** @param {ProjectArtwork} project */
const needsLogoPlate = project => project.logoSurface === 'light' && !project.hasMark

/** @param {string[]} technologies @param {number} x @param {number} y @param {number} fontSize @param {string} accent */
const buildTechnologyMarkup = (technologies, x, y, fontSize, accent) =>
  technologies
    .map((technology, index) => {
      const width = Math.max(150, technology.length * fontSize * 0.64 + 58)

      const offset = technologies
        .slice(0, index)
        .reduce((total, item) => total + Math.max(150, item.length * fontSize * 0.64 + 58) + 18, 0)

      return `
      <g transform="translate(${x + offset} ${y})">
        <rect width="${width}" height="${fontSize * 1.9}" rx="${fontSize}" fill="${accent}" fill-opacity="0.26" stroke="${accent}" stroke-opacity="0.72" />
        <text x="${width / 2}" y="${fontSize * 1.28}" text-anchor="middle" class="chip">${escapeXml(technology)}</text>
      </g>
    `
    })
    .join('')

// v6 (Monochrome), "Halo": one dark field in the brand's surface colour, lit like a studio set. The
// brand colour glows from behind the mark, a single thin ring (the site's one curve) circles it, and
// the corners fall off to shadow. Everything is centred, so every crop (16:10 frames, 3:4 chapter
// cards, square cards) and every overlay at a cover's edges (scrims, chips, a stacked card) keeps it.
/**
 * @param {ProjectArtwork} project @param {ImageVariant} variant @param {string} [foreground]
 * @param {{size: number, x: number, y: number}} [focus] Where the mark sits and how wide it is;
 * covers centre it, thumbnails light the logo at their right instead of the middle.
 */
const buildSceneSvg = (project, variant, foreground = '', focus) => {
  const { height, width } = variant
  const surface = project.brand.surface
  const light = getReadableAccent(project.brand.primary, surface)
  const {
    size: markSize,
    x: centerX,
    y: centerY
  } = focus ?? {
    size: Math.min(width, height) * 0.52,
    x: width / 2,
    y: height / 2
  }

  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="halo" gradientUnits="userSpaceOnUse" cx="${centerX}" cy="${centerY}" r="${markSize * 1.5}">
          <stop offset="0" stop-color="${light}" stop-opacity="0.55" />
          <stop offset="0.35" stop-color="${light}" stop-opacity="0.22" />
          <stop offset="0.7" stop-color="${light}" stop-opacity="0.05" />
          <stop offset="1" stop-color="${light}" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="ring" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${light}" stop-opacity="0.7" />
          <stop offset="0.55" stop-color="${light}" stop-opacity="0.08" />
          <stop offset="1" stop-color="${light}" stop-opacity="0" />
        </linearGradient>
        <radialGradient id="vignette" gradientUnits="userSpaceOnUse" cx="${width / 2}" cy="${height / 2}" r="${Math.hypot(width, height) * 0.55}">
          <stop offset="0.45" stop-color="#000000" stop-opacity="0" />
          <stop offset="1" stop-color="#000000" stop-opacity="0.45" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="${surface}" />
      <rect width="100%" height="100%" fill="url(#halo)" />
      <circle cx="${centerX}" cy="${centerY}" r="${markSize * 0.83}" fill="none" stroke="url(#ring)" stroke-width="${Math.max(2, Math.round(Math.min(width, height) / 500))}" />
      <rect width="100%" height="100%" fill="url(#vignette)" />
      ${foreground}
    </svg>
  `
}

/** @param {LogoBox} logoBox */
const buildLogoPlate = logoBox => {
  const inset = Math.round(Math.max(logoBox.width, logoBox.height) * 0.14)

  return `<rect x="${logoBox.left - inset}" y="${logoBox.top - inset}" width="${logoBox.width + inset * 2}" height="${logoBox.height + inset * 2}" rx="${Math.round(inset * 0.7)}" fill="${LOGO_PLATE}" />`
}

/** @param {ProjectArtwork} project @param {ImageVariant} variant @param {LogoBox} logoBox */
const buildThumbnailSvg = (project, variant, logoBox) => {
  const scale = variant.width / 1600
  const readableAccent = getReadableAccent(project.brand.primary, project.brand.surface)
  const readableFooterAccent = getReadableAccent(project.brand.primary, project.brand.surface)
  const titleX = Math.round(112 * scale)
  const titleY = Math.round(470 * scale)
  const titleSize = Math.round(92 * scale)
  const titleLines = splitTitle(project.title, false)
  const lineHeight = titleSize * 1.04

  const titleMarkup = titleLines
    .map(
      (line, index) => `
    <text x="${titleX}" y="${titleY + index * lineHeight}" class="title">${escapeXml(line)}</text>
  `
    )
    .join('')

  const eyebrowY = Math.round(365 * scale)
  const roleY = titleY + titleLines.length * lineHeight + 46 * scale
  const chipY = roleY + 72 * scale
  const chipSize = Math.round(25 * scale)
  const fontUrl = new URL(`file://${FONT_PATH}`).href

  return `
    <svg width="${variant.width}" height="${variant.height}" viewBox="0 0 ${variant.width} ${variant.height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <style>
          @font-face { font-family: 'Project Montserrat'; src: url('${fontUrl}'); font-weight: 700; }
          text { font-family: 'Project Montserrat', Montserrat, Arial, sans-serif; }
          .eyebrow { fill: ${project.brand.primary}; font-size: ${Math.round(25 * scale)}px; font-weight: 700; letter-spacing: 0.17em; }
          .title { fill: #fbf8ff; font-size: ${titleSize}px; font-weight: 700; letter-spacing: -0.045em; }
          .role { fill: #c9bfd8; font-size: ${Math.round(30 * scale)}px; font-weight: 700; }
          .chip { fill: #ece5f7; font-size: ${chipSize}px; font-weight: 700; }
          .project-label { fill: ${readableAccent}; }
          .footer-label { fill: ${readableFooterAccent}; paint-order: stroke; stroke: ${project.brand.surface}; stroke-opacity: 0.72; stroke-width: 2px; }
        </style>
      </defs>

      ${buildSceneSvg(project, variant, '', {
        size: Math.min(logoBox.width, logoBox.height) - logoBox.padding * 2,
        x: logoBox.left + logoBox.width / 2,
        y: logoBox.top + logoBox.height / 2
      })}
      ${
        needsLogoPlate(project)
          ? `
        <rect x="${logoBox.left}" y="${logoBox.top}" width="${logoBox.width}" height="${logoBox.height}" rx="${Math.round(24 * scale)}" fill="${LOGO_PLATE}" />
      `
          : ''
      }

      <text x="${titleX}" y="${eyebrowY}" class="eyebrow project-label">${escapeXml(getTypeLabel(project.type).toUpperCase())}</text>
      ${titleMarkup}
      <text x="${titleX}" y="${roleY}" class="role">${escapeXml(project.role)}</text>
      ${buildTechnologyMarkup(project.technologies, titleX, chipY, chipSize, readableAccent)}
      <text x="${variant.width - Math.round(86 * scale)}" y="${variant.height - Math.round(64 * scale)}" text-anchor="end" class="eyebrow footer-label">SANTI020K / PORTFOLIO</text>
    </svg>
  `
}

/** @param {ProjectArtwork} project @param {ImageVariant} variant */
export const buildProjectSvg = (project, variant) => {
  if (variant.kind === 'thumbnail') return buildThumbnailSvg(project, variant, getLogoBox(project, variant))

  const plate =
    variant.kind !== 'background' && needsLogoPlate(project) ? buildLogoPlate(getLogoBox(project, variant)) : ''

  return buildSceneSvg(project, variant, plate)
}

/** @param {Project} project @param {LogoBox} logoBox */
const buildLogoComposite = async (project, logoBox) => {
  const width = logoBox.width - logoBox.padding * 2
  const height = logoBox.height - logoBox.padding * 2
  const logo = await openLogo(project.artworkPath)

  const input = await logo
    .extract(project.logoBounds)
    .resize(width, height, {
      background: { alpha: 0, b: 0, g: 0, r: 0 },
      fit: 'contain',
      withoutEnlargement: false
    })
    .png()
    .toBuffer()

  return {
    input,
    left: logoBox.left + logoBox.padding,
    top: logoBox.top + logoBox.padding
  }
}

const GRAIN_TILE_SIZE = 256
const GRAIN_AMPLITUDE = 14

/** @type {Promise<Buffer> | undefined} */
let grainTile

/** A fixed-seed grain tile (mulberry32), so regenerated covers stay byte-identical. */
const getGrainTile = () => {
  grainTile ??= (() => {
    let seed = 0x5e_ed

    const random = () => {
      seed = (seed + 0x6d_2b_79_f5) | 0

      let value = Math.imul(seed ^ (seed >>> 15), 1 | seed)

      value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value

      return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296
    }

    const pixels = Buffer.alloc(GRAIN_TILE_SIZE * GRAIN_TILE_SIZE * 3)

    for (let index = 0; index < GRAIN_TILE_SIZE * GRAIN_TILE_SIZE; index += 1) {
      // Three uniform samples approximate a gaussian around mid-grey, which soft-light leaves alone.
      const value = Math.round(128 + (random() + random() + random() - 1.5) * GRAIN_AMPLITUDE)

      pixels.fill(value, index * 3, index * 3 + 3)
    }

    return sharp(pixels, { raw: { channels: 3, height: GRAIN_TILE_SIZE, width: GRAIN_TILE_SIZE } })
      .png()
      .toBuffer()
  })()

  return grainTile
}

/**
 * A soft drop shadow from the mark's own silhouette, so tiles, badges and round marks all cast
 * their real shape.
 * @param {{input: Buffer, left: number, top: number}} logo @param {ImageVariant} variant
 */
const buildLogoShadow = async (logo, variant) => {
  const { height = 1, width = 1 } = await sharp(logo.input).metadata()
  const blur = Math.round(Math.min(variant.width, variant.height) * 0.035)
  const pad = blur * 3
  const alpha = await sharp(logo.input).ensureAlpha().extractChannel('alpha').toBuffer()

  const silhouette = await sharp({ create: { background: { b: 0, g: 0, r: 0 }, channels: 3, height, width } })
    .joinChannel(alpha)
    .extend({ background: { alpha: 0, b: 0, g: 0, r: 0 }, bottom: pad, left: pad, right: pad, top: pad })
    .png()
    .toBuffer()

  const shadow = sharp(await sharp(silhouette).blur(blur).linear([1, 1, 1, 0.6], [0, 0, 0, 0]).png().toBuffer())
  const left = logo.left - pad
  const top = logo.top - pad + Math.round(blur * 0.9)
  // A wide mark's blur can reach past the canvas; composite only the part that lands on it.
  const visibleLeft = Math.max(0, left)
  const visibleTop = Math.max(0, top)
  const visibleWidth = Math.min(variant.width, left + width + pad * 2) - visibleLeft
  const visibleHeight = Math.min(variant.height, top + height + pad * 2) - visibleTop

  const input = await shadow
    .extract({ height: visibleHeight, left: visibleLeft - left, top: visibleTop - top, width: visibleWidth })
    .png()
    .toBuffer()

  return { input, left: visibleLeft, top: visibleTop }
}

/** @param {Project} project @param {ImageVariant} variant */
export const renderProjectImage = async (project, variant) => {
  const logoBox = getLogoBox(project, variant)
  const background = Buffer.from(buildProjectSvg(project, variant))
  const outputPath = path.join(project.directory, variant.fileName)

  // Grain breaks up banding in the dark gradients; the shadow lifts the mark off the set.
  /** @type {import('sharp').OverlayOptions[]} */
  const layers = [{ blend: 'soft-light', input: await getGrainTile(), tile: true }]

  if (variant.kind !== 'background') {
    const logo = await buildLogoComposite(project, logoBox)

    if (!needsLogoPlate(project)) layers.push(await buildLogoShadow(logo, variant))

    layers.push(logo)
  }

  const image = sharp(background).composite(layers)

  await image.webp({ effort: 6, quality: 90, smartSubsample: true }).toFile(outputPath)

  return outputPath
}

/** @param {Pick<Project, "background">} project */
export const getProjectImageVariants = project =>
  IMAGE_VARIANTS.filter(variant => variant.kind !== 'background' || project.background)

/**
 * @param {{ projectsRoot?: string, slugs?: string[] }} [options]
 */
export const generateProjectImages = async ({ projectsRoot = PROJECTS_ROOT, slugs = [] } = {}) => {
  const projects = await discoverProjects(projectsRoot, slugs)
  const unknownSlugs = slugs.filter(slug => !projects.some(project => project.slug === slug))

  if (unknownSlugs.length > 0) {
    throw new Error(`Unknown project slug(s): ${unknownSlugs.join(', ')}`)
  }

  const outputs = []

  for (const project of projects) {
    for (const variant of getProjectImageVariants(project)) {
      outputs.push(await renderProjectImage(project, variant))
    }
  }

  return outputs
}

const main = async () => {
  const slugs = process.argv.slice(2).filter(argument => argument !== '--')
  const outputs = await generateProjectImages({ slugs })

  for (const output of outputs) console.log(`generated ${path.relative(ROOT, output)}`)
}

if (process.argv[1] && path.resolve(process.argv[1]) === SCRIPT_PATH) await main()
