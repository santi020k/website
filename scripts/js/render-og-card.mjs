/**
 * Open Graph cards in the v6 studio style.
 *
 * The cards borrow the studio stage rather than describing the page: the brand mark, a
 * parenthetical label, the row of column marks (the `_` of the `>_` mark, the last one in brand
 * violet), and a poster-scale Inter title whose final period takes the brand color. Covers and
 * portraits sit in square-cornered frames; the night contact card keeps the violet glow; a project
 * with a product capture gets a poster in its own color, like its card on /projects/. There is no
 * description text: the title carries the card, and the page metadata carries the rest.
 *
 * Satori turns the text into paths, so output never depends on the fonts installed on the
 * machine that renders it. Inter is pinned to static instances of the site's own variable
 * font (`opsz` 32 for display type, 14 for labels), and Montserrat covers anything outside
 * Inter's Latin subset.
 *
 * The default export is a Satori renderer option set, loaded once per worker by
 * `createSatoriWorkerRenderer` in `generate-og-images.js`.
 */

import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'
import subsetFont from 'subset-font'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')

export const WIDTH = 1200
export const HEIGHT = 630

// The site's neutral palette (Lumen's santi020k tokens with the ink of `partials/tokens.css`) and the
// night tokens. `inkSoft` is lighter than the page's, so a two-tone title still reads in a feed.
export const palette = {
  stage: 'hsl(0, 0%, 96%)',
  ink: 'hsl(0, 0%, 4%)',
  inkSoft: 'hsl(0, 0%, 36%)',
  brand: 'hsl(267, 77%, 42%)',
  brandSolid: 'hsl(267, 80%, 38%)',
  night: 'hsl(0, 0%, 4%)',
  nightInk: 'hsl(0, 0%, 96%)',
  nightSoft: 'hsl(0, 0%, 67%)',
  violet: 'hsl(262, 87%, 76%)'
}

// ---------------------------------------------------------------------------
// Fonts
// ---------------------------------------------------------------------------
const INTER = path.join(ROOT, 'src/assets/fonts/inter-variable-font-opsz-wght.latin.woff2')
const MONTSERRAT = path.join(ROOT, 'public/fonts/montserrat-variable-font-wght.ttf')
/** Every code point the variable source maps, so pinning axes never drops a glyph. */
const allCharacters = Array.from({ length: 0x2fff - 0x20 }, (_, index) => String.fromCodePoint(0x20 + index)).join('')
/**
 * @param {Buffer} source
 * @param {Record<string, number>} variationAxes
 */
const instance = (source, variationAxes) =>
  subsetFont(source, allCharacters, { targetFormat: 'truetype', variationAxes })
const [interSource, montserratSource] = await Promise.all([readFile(INTER), readFile(MONTSERRAT)])

const [interDisplay, interText, montserratDisplay, montserratText] = await Promise.all([
  instance(interSource, { opsz: 32, wght: 600 }),
  instance(interSource, { opsz: 14, wght: 500 }),
  instance(montserratSource, { wght: 600 }),
  instance(montserratSource, { wght: 500 })
])

/**
 * Advance widths from the static instance's `cmap` and `hmtx` tables. Kerning is ignored, so
 * a measurement is never narrower than the set line and fitted titles keep their margin.
 * @param {Buffer} font
 */
export const createMeasure = font => {
  const tables = new Map()
  const count = font.readUInt16BE(4)

  for (let index = 0; index < count; index++) {
    const record = 12 + index * 16

    tables.set(font.toString('latin1', record, record + 4), font.readUInt32BE(record + 8))
  }

  const head = tables.get('head')
  const hhea = tables.get('hhea')
  const hmtx = tables.get('hmtx')
  const cmap = tables.get('cmap')

  if ([head, hhea, hmtx, cmap].some(offset => offset === undefined)) throw new Error('Incomplete font instance')

  const unitsPerEm = font.readUInt16BE(head + 18)
  const metrics = font.readUInt16BE(hhea + 34)
  const advance = (/** @type {number} */ glyph) => font.readUInt16BE(hmtx + Math.min(glyph, metrics - 1) * 4)
  /** @type {Map<number, number>} */
  const glyphs = new Map()
  const subtables = font.readUInt16BE(cmap + 2)

  for (let index = 0; index < subtables; index++) {
    const platform = font.readUInt16BE(cmap + 4 + index * 8)
    const encoding = font.readUInt16BE(cmap + 6 + index * 8)
    const table = cmap + font.readUInt32BE(cmap + 8 + index * 8)

    if (platform !== 3 || (encoding !== 1 && encoding !== 10) || font.readUInt16BE(table) !== 4) continue

    const segments = font.readUInt16BE(table + 6) / 2
    const ends = table + 14
    const starts = ends + segments * 2 + 2
    const deltas = starts + segments * 2
    const ranges = deltas + segments * 2

    for (let segment = 0; segment < segments; segment++) {
      const end = font.readUInt16BE(ends + segment * 2)
      const start = font.readUInt16BE(starts + segment * 2)
      const delta = font.readInt16BE(deltas + segment * 2)
      const rangeOffset = font.readUInt16BE(ranges + segment * 2)

      for (let code = start; code <= end && code !== 0xffff; code++) {
        const address = ranges + segment * 2 + rangeOffset + (code - start) * 2
        const indexed = rangeOffset === 0 ? code : font.readUInt16BE(address)
        const glyph = rangeOffset !== 0 && indexed === 0 ? 0 : (indexed + delta) & 0xffff

        if (glyph !== 0) glyphs.set(code, glyph)
      }
    }
  }

  const missing = advance(0)

  /**
   * @param {string} value
   * @param {number} size
   * @param {number} [tracking] letter spacing in em
   */
  const measure = (value, size, tracking = 0) => {
    let units = 0
    let characters = 0

    for (const character of value) {
      const glyph = glyphs.get(character.codePointAt(0) ?? 0)

      units += glyph === undefined ? missing : advance(glyph)

      characters++
    }

    return (units / unitsPerEm) * size + Math.max(characters - 1, 0) * tracking * size
  }

  return { has: (/** @type {string} */ character) => glyphs.has(character.codePointAt(0) ?? 0), measure }
}

const displayMeasure = createMeasure(interDisplay)
const textMeasure = createMeasure(interText)

// ---------------------------------------------------------------------------
// Satori elements
// ---------------------------------------------------------------------------
/**
 * @param {string} type
 * @param {Record<string, unknown>} [props]
 * @param {...unknown} children
 */
const h = (type, props = {}, ...children) => {
  const flat = children
    .flat(Number.POSITIVE_INFINITY)
    .filter(child => child !== null && child !== undefined && child !== false && child !== '')

  return { type, props: { ...props, children: flat.length === 1 ? flat[0] : flat } }
}

/**
 * A flex container, the only kind of block Satori lays out.
 * @param {Record<string, unknown>} style
 * @param {...unknown} children
 */
const box = (style, ...children) => h('div', { style: { display: 'flex', ...style } }, ...children)
const TRACK_DISPLAY = -0.05
// Satori sets display lines slightly wider than the summed advances; keep a small margin.
const FIT_SAFETY = 1.03
const TRACK_LABEL = -0.005
/** How far a wrapped title may shrink for more even lines, and how much evenness counts. */
const EVEN_FLOOR = 0.8
const EVEN_WEIGHT = 0.7
const PAD = 64
/** The bar's type: large enough to read when a feed shows the card at half size or less. */
const LABEL_SIZE = 27
const BRAND = { gap: 14, mark: 50, size: 33, tracking: -0.04 }
const SIDE_FRAME = { width: 300, height: 380 }
/** Post, series, and case-study covers are 16:9; the frame keeps that ratio at about half the card. */
const COVER_FRAME = { width: 520, height: 293 }
/** A project's 16:10 capture under its window bar, running off the right and bottom of its poster. */
const POSTER_FRAME = { width: 660, height: 412, left: WIDTH - 612, top: HEIGHT - 388 }
const POSTER_BAR = 26
/** Three 16:9 frames stepping down and to the left, the newest in front. */
const STACK = { width: 420, height: 236, stepX: 40, stepY: 84, right: PAD, top: 128 }
const PORTRAIT_FRAME = { width: 340, height: HEIGHT - 56, left: WIDTH - 368, top: 28 }
/**
 * Split a title's final period from its body so the stop can take the brand color.
 * @param {string} value
 */
const stop = value => (value.endsWith('.') ? [value.slice(0, -1), '.'] : [value, ''])

/** Short words that read better opening a line than closing one, in English and Spanish. */
const OPENING_WORDS = /(?:^|\s)(?:an?|and|de|del|el|en|for|from|in|la|las|los|of|on|or|para|the|to|una?|with|y)$/iu

/**
 * @param {string} text
 * @param {number} size
 */
const displayWidth = (text, size) => displayMeasure.measure(text, size, TRACK_DISPLAY) * FIT_SAFETY

/**
 * The pieces a line can break between. A word wider than the measure, such as a scoped package
 * name, may also break after a slash, then after a hyphen.
 * @param {string} value
 * @param {number} size
 * @param {number} width
 */
const breakable = (value, size, width) =>
  value
    .trim()
    .split(/\s+/u)
    .flatMap(word => {
      const pieces = [/(?<=\/)/u, /(?<=-)/u].reduce(
        (parts, boundary) => parts.flatMap(part => (displayWidth(part, size) > width ? part.split(boundary) : [part])),
        [word]
      )

      return pieces.map((text, index) => ({ glue: index === 0 ? ' ' : '', text }))
    })

/**
 * Break text into the fewest lines no wider than `width`, as even as they can be, or `undefined`
 * when a piece overflows or the text needs more than `limit` lines.
 * @param {string} value
 * @param {number} size
 * @param {number} width
 * @param {number} limit
 * @returns {string[] | undefined}
 */
const wrap = (value, size, width, limit) => {
  const pieces = breakable(value, size, width)

  const join = (/** @type {number} */ start, /** @type {number} */ end) =>
    pieces
      .slice(start, end)
      .map(({ glue, text }, index) => (index === 0 ? text : `${glue}${text}`))
      .join('')

  const ideal = displayWidth(join(0, pieces.length), size)
  /** @type {Map<number, { cost: number, lines: string[] }>} the best setting of the first n pieces */
  let settings = new Map([[0, { cost: 0, lines: [] }]])
  /** @type {string[] | undefined} */
  let lines

  for (let count = 1; count <= limit && !lines; count++) {
    /** @type {typeof settings} */
    const next = new Map()

    for (const [start, setting] of settings) {
      for (let end = start + 1; end <= pieces.length; end++) {
        const line = join(start, end)
        const measured = displayWidth(line, size)

        if (measured > width) break

        const dangling = end < pieces.length && OPENING_WORDS.test(line) ? (width * 0.15) ** 2 : 0
        const cost = setting.cost + (measured - ideal / Math.ceil(ideal / width)) ** 2 + dangling

        if (cost < (next.get(end)?.cost ?? Number.POSITIVE_INFINITY))
          next.set(end, { cost, lines: [...setting.lines, line] })
      }
    }

    lines = next.get(pieces.length)?.lines
    settings = next
  }

  return lines
}

/**
 * How even a wrapped title is: its shortest line against its longest, for its least even paragraph.
 * @param {string[][]} lines
 * @param {number} size
 */
const evenness = (lines, size) =>
  Math.min(
    ...lines.map(paragraph => {
      const widths = paragraph.map(line => displayWidth(line, size))

      return Math.min(...widths) / Math.max(...widths)
    })
  )

/**
 * The display size, from `max` down to `min`, at which the text fits `lines` lines. A wrapped title
 * gives up some of the largest size when that sets it in more even lines.
 * @param {string[]} paragraphs each paragraph starts a new line
 * @param {{ max: number, min: number, width: number, lines: number, height?: number, leading?: number }} limits
 */
export const fitDisplay = (paragraphs, { height, leading = 0.92, lines, max, min, width }) => {
  // A poster reads best with one line per paragraph, so give up a little size to keep it.
  const floor = Math.max(min, max * (paragraphs.length > 1 ? 0.72 : 0.8))

  for (let size = max; paragraphs.length <= lines && size >= floor; size -= 2) {
    if (paragraphs.every(paragraph => displayMeasure.measure(paragraph, size, TRACK_DISPLAY) * FIT_SAFETY <= width)) {
      return { lines: paragraphs.map(paragraph => [paragraph]), size }
    }
  }

  /** @type {{ lines: string[][], score: number, size: number } | undefined} */
  let best
  let smallest = min

  for (let size = max; size >= smallest; size -= 2) {
    /** @type {string[][]} */
    const result = []

    for (const paragraph of paragraphs) {
      const wrapped = wrap(paragraph, size, width, lines - result.flat().length)

      if (!wrapped) break

      result.push(wrapped)
    }

    if (result.length < paragraphs.length) continue

    if (height && result.flat().length * size * leading > height) continue

    if (!best) smallest = Math.max(min, size * EVEN_FLOOR)

    const score = size * (1 - EVEN_WEIGHT * (1 - evenness(result, size)))

    if (!best || score > best.score) best = { lines: result, score, size }
  }

  if (best) return { lines: best.lines, size: best.size }

  // Last resort: the minimum size, truncated with an ellipsis on the final allowed line.
  const words = paragraphs.join(' ').split(/\s+/u)
  const result = []
  let current = ''

  for (const word of words) {
    const next = current ? `${current} ${word}` : word

    if (current && displayMeasure.measure(next, min, TRACK_DISPLAY) * FIT_SAFETY > width) {
      result.push(current)

      current = word

      if (result.length === lines) break
    } else {
      current = next
    }
  }

  if (result.length < lines && current) result.push(current)

  const last = result.length - 1
  let tail = result[last] ?? ''

  while (tail && displayMeasure.measure(`${tail}…`, min, TRACK_DISPLAY) * FIT_SAFETY > width)
    tail = tail.split(' ').slice(0, -1).join(' ')

  result[last] = `${tail.replace(/[,.;:]$/u, '')}…`

  return { lines: [result], size: min }
}

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------
// Each worker loads the same vector as the header once for all its social cards.
const logoSvg = await readFile(new URL(import.meta.resolve('@santi020k/theme/assets/logos/logo-square.svg')), 'utf8')
const logoViolet = '#5A0FDB'
const logoPaper = '#FFFFFF'
const svgSource = (/** @type {string} */ svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`

if (!logoSvg.includes(logoViolet) || !logoSvg.includes(logoPaper))
  throw new Error('The logo no longer uses its two brand colors')

const logoSources = {
  brand: svgSource(logoSvg),
  // The same mark with its two brand colors exchanged, for posters the violet tile would sink into.
  light: svgSource(logoSvg.replace(/#5A0FDB|#FFFFFF/gu, color => (color === logoViolet ? logoPaper : logoViolet)))
}

const logoMark = (/** @type {'brand' | 'light'} */ mark) =>
  h('img', { src: logoSources[mark], width: BRAND.mark, height: BRAND.mark })

/**
 * (Label), with the drawn parentheses in brand violet.
 * @param {string} label
 * @param {{ ink: string, accent: string }} tone
 * @param {number} [size]
 */
const kicker = (label, tone, size = LABEL_SIZE) =>
  box(
    {
      color: tone.ink,
      fontFamily: 'Inter Text',
      fontSize: size,
      letterSpacing: size * TRACK_LABEL,
      lineHeight: 1.2
    },
    h('span', { style: { color: tone.accent } }, '('),
    h('span', {}, label),
    h('span', { style: { color: tone.accent } }, ')')
  )

/**
 * The header lockup: the `>_` mark beside "santi020k." with the brand stop.
 * @param {{ ink: string, stop: string, mark?: 'brand' | 'light' }} tone
 */
const brand = tone =>
  box(
    { alignItems: 'center', gap: BRAND.gap },
    logoMark(tone.mark ?? 'brand'),
    box(
      {
        color: tone.ink,
        fontFamily: 'Inter Display',
        fontSize: BRAND.size,
        letterSpacing: BRAND.size * BRAND.tracking
      },
      h('span', {}, 'santi020k'),
      h('span', { style: { color: tone.stop } }, '.')
    )
  )

/**
 * The bar across the top: the wordmark at left, the label at right.
 * @param {{ label?: string, tone: { ink: string, accent: string, stop: string, mark?: 'brand' | 'light' } }} options
 */
const topBar = ({ label, tone }) =>
  box(
    {
      position: 'absolute',
      top: 48,
      left: PAD,
      right: PAD,
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    brand(tone),
    label ? kicker(label, tone) : null
  )

/**
 * Whether a label clears the wordmark on the bar, so the two never meet.
 * @param {string} label
 */
export const fitsTopBar = label => {
  const wordmark = BRAND.mark + BRAND.gap + displayMeasure.measure('santi020k.', BRAND.size, BRAND.tracking)

  return wordmark + 40 + textMeasure.measure(`(${label})`, LABEL_SIZE, TRACK_LABEL) <= WIDTH - PAD * 2
}

/**
 * The row of column marks on the four-column grid; the last mark is the brand caret.
 * @param {{ top: number, ink: string, accent: string, columns?: number }} options
 */
const columnMarks = ({ accent, columns = 4, ink, top }) => {
  const gutter = 24
  const column = (WIDTH - PAD * 2 - gutter * (columns - 1)) / columns

  return box(
    { position: 'absolute', top, left: PAD, width: WIDTH - PAD * 2, height: 5 },
    ...Array.from({ length: columns }, (_, index) =>
      box({
        position: 'absolute',
        left: index * (column + gutter),
        width: 22,
        height: 5,
        borderRadius: 1.5,
        backgroundColor: index === columns - 1 ? accent : ink
      })
    )
  )
}

/**
 * A poster title: each paragraph on its own line(s), the second in soft ink, a brand stop.
 * @param {{
 *   lines: string[][],
 *   size: number,
 *   tones: string[],
 *   accent: string,
 *   count?: number | undefined,
 *   leading?: number,
 *   align?: 'left' | 'center'
 * }} options
 */
const posterTitle = ({ accent, align = 'left', count, leading = 0.92, lines, size, tones }) => {
  const rows = lines.flatMap((paragraph, paragraphIndex) =>
    paragraph.map((line, lineIndex) => ({
      isLast: paragraphIndex === lines.length - 1 && lineIndex === paragraph.length - 1,
      line,
      tone: tones[Math.min(paragraphIndex, tones.length - 1)]
    }))
  )

  // The count rides on the widest line, so it never sits in the descenders of a longer line above.
  const widths = rows.map(({ line }) => displayMeasure.measure(line, size, TRACK_DISPLAY))
  const countRow = widths.indexOf(Math.max(...widths))

  return box(
    {
      flexDirection: 'column',
      alignItems: align === 'center' ? 'center' : 'flex-start',
      fontFamily: 'Inter Display',
      fontSize: size,
      letterSpacing: size * TRACK_DISPLAY,
      lineHeight: leading
    },
    ...rows.map(({ isLast, line, tone }, index) => {
      const [body, period] = isLast ? stop(line) : [line, '']

      return box(
        // The lines are already broken to fit; a second wrap here would draw one over the next.
        { alignItems: 'flex-start', color: tone, height: size * leading, whiteSpace: 'nowrap' },
        h('span', {}, body),
        period ? h('span', { style: { color: accent } }, period) : null,
        index === countRow && count !== undefined
          ? h(
              'span',
              {
                style: {
                  marginLeft: size * 0.06,
                  marginTop: size * 0.04,
                  color: accent,
                  fontFamily: 'Inter Text',
                  fontSize: Math.max(22, Math.round(size * 0.2)),
                  letterSpacing: 0,
                  lineHeight: 1
                }
              },
              `(${count})`
            )
          : null
      )
    })
  )
}

// ---------------------------------------------------------------------------
// Images
// ---------------------------------------------------------------------------
/**
 * Crop local artwork to the frame and embed it as a data URL (Resvg reads PNG and JPEG).
 * @param {string} file project-relative or absolute path
 * @param {number} width
 * @param {number} height
 * @param {{ position?: string | undefined }} [options]
 */
const embed = async (file, width, height, options = {}) => {
  const buffer = await sharp(path.resolve(ROOT, file))
    .resize(Math.round(width * 2), Math.round(height * 2), { fit: 'cover', position: options.position ?? 'centre' })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer()

  return `data:image/jpeg;base64,${buffer.toString('base64')}`
}

/**
 * A square-cornered media frame with the studio radius.
 * @param {{ file: string, height: number, left: number, top: number, width: number, position?: string | undefined, radius?: number }} options
 */
const frame = async ({ file, height, left, position, radius = 12, top, width }) =>
  box(
    {
      position: 'absolute',
      left,
      top,
      width,
      height,
      overflow: 'hidden',
      borderRadius: radius
    },
    h('img', { src: await embed(file, width, height, { position }), width, height, style: { width, height } })
  )

// ---------------------------------------------------------------------------
// Layouts
// ---------------------------------------------------------------------------
const light = { ink: palette.ink, accent: palette.brand, stop: palette.brandSolid }
const dark = { ink: palette.nightInk, accent: palette.violet, stop: palette.violet }
/**
 * The title, then the soft second line when there is one.
 * @param {OgCardDisplay} display
 * @returns {string[]}
 */
const paragraphsOf = display => (display.subtitle ? [display.title, display.subtitle] : [display.title])
/** Where the front frame of a stack starts, after the frames behind it step away to the right. */
const stackLeft = (/** @type {number} */ frames) =>
  WIDTH - STACK.right - STACK.width - STACK.stepX * (Math.min(frames, 3) - 1)

/** Layouts built around artwork fall back to the plain stage without it. */
const layoutOf = (/** @type {OgCardDisplay} */ { image, images, layout }) => {
  if (layout === 'stack') return images?.length ? layout : 'stage'

  if (layout === 'cover' || layout === 'portrait' || layout === 'poster') return image ? layout : 'stage'

  return layout
}

/**
 * The room each layout gives its title.
 * @param {OgCardDisplay} display
 */
const titleLimits = display => {
  const { count, image, images = [], size, subtitle } = display

  switch (layoutOf(display)) {
    case 'cover':
      return { height: 400, leading: 0.98, lines: 6, max: 92, min: 44, width: WIDTH - PAD * 2 - COVER_FRAME.width - 48 }

    case 'poster':
      return { height: 360, leading: 0.94, lines: 3, max: 112, min: 48, width: POSTER_FRAME.left - PAD - 40 }

    case 'stack':
      return {
        height: 330,
        lines: 4,
        max: 104,
        min: 44,
        width: stackLeft(images.length) - PAD - 40 - (count === undefined ? 0 : 72)
      }

    case 'portrait':
      return { height: 330, lines: 3, max: 108, min: 56, width: PORTRAIT_FRAME.left - PAD - 40 }

    case 'night':
      return { height: 380, lines: 3, max: 168, min: 64, width: WIDTH - PAD * 2 - (image ? SIDE_FRAME.width + 40 : 0) }

    // The name stays on two lines, "Santiago" over "Molina.", as large as the longer one allows.
    case 'home':
      return { leading: 0.8, lines: 2, max: 204, min: 96, width: WIDTH - PAD * 2 - (image ? SIDE_FRAME.width + 40 : 0) }

    default: {
      // A single short word can stand far larger than a two-line poster.
      const poster = subtitle ? 128 : 176

      return {
        height: 380,
        lines: 3,
        max: size === 'display' ? 112 : poster,
        min: 56,
        width: WIDTH - PAD * 2 - (count === undefined ? 0 : 90)
      }
    }
  }
}

/**
 * The title as its card draws it: its lines, their size, and the room they were given.
 * @param {OgCardDisplay} display
 */
export const fitCardTitle = display => {
  const limits = titleLimits(display)
  const fitted = fitDisplay(paragraphsOf(display), limits)

  return { ...fitted, height: fitted.lines.flat().length * fitted.size * (limits.leading ?? 0.92), width: limits.width }
}

/**
 * The studio stage: brand bar, label, column marks, and a poster title along the bottom.
 * @param {OgCardDisplay} display
 */
const stageCard = display => {
  const fitted = fitCardTitle(display)
  const titleTop = HEIGHT - 58 - fitted.height

  return box(
    { width: WIDTH, height: HEIGHT, backgroundColor: palette.stage, position: 'relative' },
    topBar({ label: display.label, tone: light }),
    columnMarks({ top: titleTop - 52, ink: palette.ink, accent: palette.brand }),
    box(
      { position: 'absolute', left: PAD - fitted.size * 0.04, top: titleTop },
      posterTitle({
        accent: palette.brandSolid,
        count: display.count,
        lines: fitted.lines,
        size: fitted.size,
        tones: [palette.ink, palette.inkSoft]
      })
    )
  )
}

/**
 * Cover art: the label in the bar like every stage, the title at display size at lower left, and
 * the 16:9 cover in a frame at lower right, both resting on the same bottom margin.
 * @param {OgCardDisplay} display
 */
const coverCard = async display => {
  if (!display.image) return stageCard(display)

  const fitted = fitCardTitle(display)
  const titleTop = HEIGHT - 58 - fitted.height
  // A case study takes its project's readable brand color for the parentheses and the stop.
  const tone = display.accent ? { ...light, accent: display.accent } : light

  return box(
    { width: WIDTH, height: HEIGHT, backgroundColor: palette.stage, position: 'relative' },
    await frame({
      file: display.image,
      height: COVER_FRAME.height,
      left: WIDTH - PAD - COVER_FRAME.width,
      position: display.imagePosition,
      top: HEIGHT - 64 - COVER_FRAME.height,
      width: COVER_FRAME.width
    }),
    topBar({ label: display.label, tone }),
    box(
      { position: 'absolute', left: PAD - fitted.size * 0.03, top: titleTop, width: fitted.width },
      posterTitle({
        accent: display.accent ?? palette.brandSolid,
        leading: 0.98,
        lines: fitted.lines,
        size: fitted.size,
        tones: [palette.ink]
      })
    )
  )
}

/**
 * A project poster, after its card on /projects/: the project's own color, its name in night or
 * white, and its real product running off the lower right corner.
 * @param {OgCardDisplay} display
 */
const posterCard = async display => {
  const { background, image, ink = palette.ink, mark, surface = palette.night } = display

  if (!image || !background) return coverCard(display)

  const fitted = fitCardTitle(display)

  return box(
    { width: WIDTH, height: HEIGHT, backgroundColor: background, position: 'relative', overflow: 'hidden' },
    // The bar gives the window an edge even when the site shares the poster's own color.
    box(
      {
        position: 'absolute',
        left: POSTER_FRAME.left,
        top: POSTER_FRAME.top - POSTER_BAR,
        width: POSTER_FRAME.width,
        height: POSTER_FRAME.height + POSTER_BAR,
        overflow: 'hidden',
        borderRadius: 14,
        backgroundColor: surface
      },
      ...[0, 1, 2].map(index =>
        box({
          position: 'absolute',
          left: 16 + index * 15,
          top: POSTER_BAR / 2 - 4,
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: 'rgba(255, 255, 255, 0.4)'
        })
      ),
      await frame({
        file: image,
        height: POSTER_FRAME.height,
        left: 0,
        position: display.imagePosition ?? 'top',
        radius: 0,
        top: POSTER_BAR,
        width: POSTER_FRAME.width
      })
    ),
    topBar({ label: display.label, tone: { accent: ink, ink, stop: ink, ...(mark ? { mark } : {}) } }),
    box(
      {
        position: 'absolute',
        left: PAD - fitted.size * 0.03,
        top: HEIGHT - 58 - fitted.height,
        width: fitted.width
      },
      posterTitle({ accent: ink, leading: 0.94, lines: fitted.lines, size: fitted.size, tones: [ink] })
    )
  )
}

/**
 * An index with its latest artwork: the stage title at left, up to three covers stacked at
 * right like prints on a table. Each frame keeps a stage-colored edge so the overlaps read.
 * @param {OgCardDisplay} display
 */
const stackCard = async display => {
  const images = (display.images ?? []).slice(0, 3)

  if (images.length === 0) return stageCard(display)

  const frontLeft = stackLeft(images.length)
  const fitted = fitCardTitle(display)
  const titleTop = HEIGHT - 58 - fitted.height

  // The newest cover is in front; the frames are drawn back to front so it sits on top.
  const frames = await Promise.all(
    images.map(async (file, index) => {
      const depth = index
      const edge = 6

      return box(
        {
          position: 'absolute',
          left: frontLeft + STACK.stepX * depth - edge,
          top: STACK.top + STACK.stepY * (images.length - 1 - depth) - edge,
          padding: edge,
          borderRadius: 12 + edge,
          backgroundColor: palette.stage
        },
        box(
          { width: STACK.width, height: STACK.height, overflow: 'hidden', borderRadius: 12 },
          h('img', {
            src: await embed(file, STACK.width, STACK.height),
            width: STACK.width,
            height: STACK.height,
            style: { width: STACK.width, height: STACK.height }
          })
        )
      )
    })
  )

  return box(
    { width: WIDTH, height: HEIGHT, backgroundColor: palette.stage, position: 'relative' },
    ...frames.reverse(),
    topBar({ label: display.label, tone: light }),
    box(
      { position: 'absolute', left: PAD - fitted.size * 0.04, top: titleTop },
      posterTitle({
        accent: palette.brandSolid,
        count: display.count,
        lines: fitted.lines,
        size: fitted.size,
        tones: [palette.ink, palette.inkSoft]
      })
    )
  )
}

/** The contact panel's slow violet glow, rising from the lower right. */
const nightGlow = () =>
  h(
    'svg',
    {
      width: WIDTH,
      height: HEIGHT,
      viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
      style: { position: 'absolute', left: 0, top: 0 }
    },
    h(
      'defs',
      {},
      h(
        'radialGradient',
        { id: 'glow', cx: '50%', cy: '50%', r: '50%' },
        h('stop', { offset: '0%', 'stop-color': 'hsl(262, 87%, 66%)', 'stop-opacity': 0.42 }),
        h('stop', { offset: '55%', 'stop-color': 'hsl(262, 87%, 56%)', 'stop-opacity': 0.12 }),
        h('stop', { offset: '100%', 'stop-color': 'hsl(262, 87%, 56%)', 'stop-opacity': 0 })
      )
    ),
    h('ellipse', { cx: 860, cy: 640, rx: 620, ry: 420, fill: 'url(#glow)' })
  )

/**
 * The portrait frame at the lower right of the night panel and the home card.
 * @param {OgCardDisplay} display
 */
const sideFrame = display =>
  display.image
    ? frame({
        file: display.image,
        height: SIDE_FRAME.height,
        left: WIDTH - SIDE_FRAME.width - PAD,
        position: display.imagePosition,
        top: HEIGHT - 64 - SIDE_FRAME.height,
        width: SIDE_FRAME.width
      })
    : null

/**
 * Home: the name at poster scale, as on the home page. With a photo, the portrait sits in the
 * contact panel's frame at the right; `theme: 'night'` sets it on the night panel with the glow.
 * @param {OgCardDisplay} display
 */
const homeCard = async display => {
  const night = display.theme === 'night'
  const tone = night ? dark : light
  const { height, lines, size } = fitCardTitle(display)
  const nameTop = HEIGHT - 50 - height

  return box(
    {
      width: WIDTH,
      height: HEIGHT,
      backgroundColor: night ? palette.night : palette.stage,
      position: 'relative',
      overflow: 'hidden'
    },
    night ? nightGlow() : null,
    await sideFrame(display),
    topBar({ label: display.label, tone }),
    // The column marks span the four-column grid, so they give way to the portrait frame.
    display.image ? null : columnMarks({ top: nameTop - 44, ink: tone.ink, accent: tone.accent }),
    box(
      { position: 'absolute', left: PAD - size * 0.05, top: nameTop },
      posterTitle({
        accent: tone.stop,
        leading: 0.8,
        lines,
        size,
        tones: [tone.ink]
      })
    )
  )
}

/**
 * About: the poster title on the stage beside a portrait frame.
 * @param {OgCardDisplay} display
 */
const portraitCard = async display => {
  if (!display.image) return stageCard(display)

  const fitted = fitCardTitle(display)
  const titleTop = HEIGHT - 58 - fitted.height

  return box(
    { width: WIDTH, height: HEIGHT, backgroundColor: palette.stage, position: 'relative' },
    await frame({ ...PORTRAIT_FRAME, file: display.image, position: display.imagePosition }),
    box({ position: 'absolute', top: 48, left: PAD }, brand(light)),
    box({ position: 'absolute', top: titleTop - 64, left: PAD }, kicker(display.label, light)),
    box(
      { position: 'absolute', left: PAD - fitted.size * 0.04, top: titleTop },
      posterTitle({
        accent: palette.brandSolid,
        lines: fitted.lines,
        size: fitted.size,
        tones: [palette.ink, palette.inkSoft]
      })
    )
  )
}

/**
 * Contact: the night panel with the violet glow, "Let's talk." at poster scale, and a portrait.
 * @param {OgCardDisplay} display
 */
const nightCard = async display => {
  const fitted = fitCardTitle(display)
  const titleTop = HEIGHT - 58 - fitted.height

  return box(
    { width: WIDTH, height: HEIGHT, backgroundColor: palette.night, position: 'relative', overflow: 'hidden' },
    nightGlow(),
    await sideFrame(display),
    topBar({ label: display.label, tone: dark }),
    box(
      { position: 'absolute', left: PAD - fitted.size * 0.04, top: titleTop },
      posterTitle({
        accent: palette.violet,
        lines: fitted.lines,
        size: fitted.size,
        tones: [palette.nightInk, palette.nightSoft]
      })
    )
  )
}

/**
 * @typedef {{
 *   layout: 'stage' | 'cover' | 'poster' | 'home' | 'portrait' | 'night' | 'stack',
 *   label: string,
 *   title: string,
 *   subtitle?: string,
 *   count?: number,
 *   size?: 'poster' | 'display',
 *   image?: string,
 *   imagePosition?: string,
 *   images?: string[],
 *   accent?: string,
 *   background?: string,
 *   ink?: string,
 *   mark?: 'brand' | 'light',
 *   surface?: string,
 *   theme?: 'stage' | 'night'
 * }} OgCardDisplay
 */

/** @param {{ display: OgCardDisplay }} data */
export const template = async ({ display }) => {
  switch (display.layout) {
    case 'cover':
      return coverCard(display)

    case 'poster':
      return posterCard(display)

    case 'home':
      return homeCard(display)

    case 'portrait':
      return portraitCard(display)

    case 'night':
      return nightCard(display)

    case 'stack':
      return stackCard(display)

    default:
      return stageCard(display)
  }
}

/** @type {import('@santi020k/og/satori').SatoriRendererOptions<{ display: OgCardDisplay }>} */
export default {
  satori: {
    fonts: [
      { data: interDisplay, name: 'Inter Display', weight: 600, style: 'normal' },
      { data: interText, name: 'Inter Text', weight: 500, style: 'normal' },
      { data: montserratDisplay, name: 'Inter Display', weight: 600, style: 'normal' },
      { data: montserratText, name: 'Inter Text', weight: 500, style: 'normal' }
    ]
  },
  sharp: { webp: { effort: 6, quality: 90, smartSubsample: true } },
  template
}

export { displayMeasure, textMeasure }
