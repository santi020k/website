/**
 * Pre-build OG image generator.
 *
 * Generates all Open Graph images and writes them to `public/og/` so Astro can
 * serve them as static passthrough files (zero build-time cost).
 *
 * Run via: `pnpm run generate:og` or automatically as part of `prebuild`.
 *
 * Strategy:
 *  - Uses @santi020k/og's framework-neutral content and archive collectors
 *  - Keeps route metadata (title, description, alt) aligned with each page
 *  - Gives every card a short `display`: the page's own v6 stage label and poster title,
 *    never its description, so the image reads at a glance (`render-og-card.mjs`)
 *  - Renders with Satori in worker threads, with content-aware caching and tracked cleanup
 */

import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { createCards, defineConfig, pathnameOutput } from '@santi020k/og'
import {
  collectContentCards,
  getFrontmatterValue,
  groupArchive,
  paginateArchive,
  readContent,
  resolveContentAsset
} from '@santi020k/og/content'
import { definePageMetadata } from '@santi020k/og/metadata'
import { createSatoriWorkerRenderer } from '@santi020k/og/satori'

import { travelNotesSchema } from '../../src/data/travel-notes-schema.ts'
import { collectionTranslator, localizeCollectionSource } from '../../src/i18n/collection-copy.ts'
import { countryTranslator } from '../../src/i18n/country-copy.ts'
import { localizePageSource, pageTranslator } from '../../src/i18n/page-copy.ts'
import { sharedTranslator } from '../../src/i18n/shared-copy.ts'
import { getLocalizedTravelCountries } from '../../src/i18n/travel.ts'
import { isIndexedArchive, isIndexedTechnology } from '../../src/utils/archive-indexing.ts'
import { parseContentDate } from '../../src/utils/content-date.ts'
import { BLOG_ARCHIVE_PAGE_SIZE } from '../../src/utils/pagination.ts'
import { getProjectColorContrast, getProjectPosterInk, getReadableProjectColor } from '../../src/utils/project-brand.ts'

/**
 * @typedef {import('@santi020k/og/content').ContentEntry} ContentEntry
 * @typedef {import('./render-og-card.mjs').OgCardDisplay} OgCardDisplay
 * @typedef {'en' | 'es'} Locale
 * @typedef {{
 *   badge: string,
 *   description: string,
 *   display: OgCardDisplay,
 *   domain: string,
 *   title: string,
 *   coverImagePath?: string
 * }} SocialCardData
 * @typedef {import('@santi020k/og').OgCard<SocialCardData>} SocialCard
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..', '..')
const OUT_DIR = path.join(ROOT, 'public', 'og')
const CAREER_START_YEAR = 2014
const CURRENT_YEAR = new Date().getFullYear()
/** The home page portrait, for the cards that carry a person rather than a page. */
const PORTRAIT = 'src/assets/photos/home/santiago-with-son-calm.webp'

/**
 * Three of the graded travel photographs from the home hero wall, newest-looking in front. They
 * name no place, so they belong on the travel index only, never on a country's notebook.
 */
const TRAVEL_PHOTOS = [
  'src/assets/photos/travel/balloons-at-sunrise.webp',
  'src/assets/photos/travel/bay-at-night.webp',
  'src/assets/photos/travel/lake-and-islands.webp'
]

/** The whitesmoke stage behind the cards, `--surface` at 96%, for project color contrast. */
const STAGE_HEX = '#f5f5f5'
/** The logo's violet tile, which gives way to the light mark on posters it would sink into. */
const LOGO_TILE_HEX = '#5a0fdb'
const MINIMUM_MARK_CONTRAST = 3
// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
/** @param {string} filePath */
const projectAssetPath = filePath => path.relative(ROOT, filePath).split(path.sep).join('/')
/** @param {string} pathname */
const getSocialImageFileName = pathname => pathnameOutput(pathname)

// Matches MIN_TECHNOLOGY_PAGE_PROJECTS in src/data/project.ts.
const MIN_TECHNOLOGY_PAGE_PROJECTS = 2

/** @param {string} technology */
const getTechnologySlug = technology =>
  technology
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('&', ' and ')
    .replaceAll('+', ' plus ')
    .replaceAll('#', ' sharp ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const topicNames = new Map([
  ['ai', 'AI'],
  ['api', 'API'],
  ['css', 'CSS'],
  ['dx', 'DX'],
  ['eslint', 'ESLint'],
  ['git', 'Git'],
  ['graphql', 'GraphQL'],
  ['html', 'HTML'],
  ['ios', 'iOS'],
  ['javascript', 'JavaScript'],
  ['macos', 'macOS'],
  ['mongodb', 'MongoDB'],
  ['nextjs', 'Next.js'],
  ['nodejs', 'Node.js'],
  ['qa', 'QA'],
  ['react', 'React'],
  ['typescript', 'TypeScript'],
  ['ui', 'UI'],
  ['ux', 'UX'],
  ['vitest', 'Vitest'],
  ['vscode', 'VS Code']
])

/** @param {string} topic */
export const formatTopicName = topic => {
  const knownName = topicNames.get(topic.toLowerCase())

  if (knownName) return knownName

  return topic
    .split(/[ -]+/u)
    .map(
      (part, index) =>
        topicNames.get(part.toLowerCase()) ?? (index === 0 ? `${part.charAt(0).toUpperCase()}${part.slice(1)}` : part)
    )
    .join(' ')
}

// ---------------------------------------------------------------------------
// Collect image specs
// ---------------------------------------------------------------------------
/**
 * Metadata accepts absent text, but authored values must be strings before rendering.
 * @param {ContentEntry} entry
 * @param {string} field
 * @returns {string | undefined}
 */
const metadataText = (entry, field) => {
  const value = getFrontmatterValue(entry, field)

  if (value === null || value === undefined) return

  if (typeof value !== 'string') throw new TypeError(`${entry.filePath}: ${field} must be a string`)

  return value
}

const yearsOfExperience = `${CURRENT_YEAR - CAREER_START_YEAR}+`

/** Static page definitions (mirrors `src/data/social-pages.ts`). */
const staticSocialPages = [
  {
    description:
      'A year of building developer tools, writing in two languages and making the web faster. See the numbers and my plans for 2027.',
    pathname: '/recap/2026/',
    title: '2026 in review',
    badge: '2026'
  },
  {
    description:
      'A living history of santi020k.com, with real desktop and mobile captures and usable preserved design eras.',
    pathname: '/history/',
    title: 'Website History',
    badge: 'History'
  },
  {
    description:
      'Explore the places I have visited across the Americas, Europe, and Asia, from my roots in Colombia to life abroad as a resident of Paraguay.',
    pathname: '/travel/',
    title: 'Travel & Life Abroad',
    badge: 'Travel'
  },
  {
    description:
      `Lead Product Engineer with ${yearsOfExperience} years of ` +
      'experience building full-stack web and mobile apps, APIs, and developer tools.',
    pathname: '/',
    title: 'Lead Product Engineer',
    badge: 'Homepage'
  },
  {
    description:
      `Santiago Molina is a lead product engineer in Medellín with ${yearsOfExperience} years ` +
      'building web and mobile products for commerce, gaming, and media.',
    pathname: '/about/',
    title: 'About Santiago Molina — Lead Product Engineer',
    badge: 'About'
  },
  {
    description: 'Notes on software, reading, gaming, and everyday discoveries by Santiago Molina.',
    pathname: '/blog/',
    title: 'Personal Blog - Santiago Molina',
    badge: 'Blog'
  },
  {
    description:
      'A practical guide to developer experience: measure delivery friction, encode useful standards, automate verification, and help teams ship confidently.',
    pathname: '/developer-experience/',
    title: 'Developer Experience & Engineering Quality',
    badge: 'Guide'
  },
  {
    description:
      "Browse Santiago Molina's blog series for connected reading tracks on Next.js delivery, ESLint tooling, testing, and software architecture.",
    pathname: '/blog/series/',
    title: 'Blog Series',
    badge: 'Blog'
  },
  {
    description:
      "A documented publishing rhythm for upcoming essays, evergreen refreshes, and writing series across Santiago Molina's engineering blog.",
    pathname: '/blog/content-calendar/',
    title: 'Content Calendar',
    badge: 'Blog'
  },
  {
    description: 'Browse posts about software, reading, gaming, and everyday discoveries by topic.',
    pathname: '/blog/tags/',
    title: 'Blog Topics',
    badge: 'Blog'
  },
  {
    description:
      'Selected client work, independent products, open-source tools, and community projects by Santiago Molina.',
    pathname: '/portfolio/',
    title: 'Engineering Portfolio - Santiago Molina',
    badge: 'Portfolio'
  },
  {
    description:
      'Client and product work across headless commerce, gaming, SaaS, real estate, and martech — architecture decisions, delivery systems, and hands-on technical leadership.',
    pathname: '/work/',
    title: 'Work Experience — Santiago Molina',
    badge: 'Work'
  },
  {
    description:
      'Open-source tools and self-directed experiments — the projects I build to learn, share, and sharpen how I engineer beyond client work.',
    pathname: '/projects/',
    title: 'Side Projects — Santiago Molina',
    badge: 'Projects'
  },
  {
    description:
      'Explore Santiago Molina’s work as a lead product engineer across web and mobile, from APIs and user interfaces to technical leadership.',
    pathname: '/resume/',
    title: 'Resume & Curriculum Vitae',
    badge: 'Resume'
  },
  {
    description:
      'Talks, workshops, and community work around developer experience, technical leadership, frontend architecture, and practical knowledge sharing.',
    pathname: '/speaking/',
    title: 'Speaking & Community',
    badge: 'Speaking'
  },
  {
    description:
      'Browse the technologies Santiago Molina uses across frontend architecture, product systems, testing, and delivery.',
    pathname: '/technologies/',
    title: 'Technology Index',
    badge: 'Technology'
  },
  {
    description:
      'Accessibility commitment for santi020k.com: WCAG 2.2 AA as the target, practical limits of a solo-maintained site, and how to report barriers.',
    pathname: '/accessibility/',
    title: 'Accessibility statement',
    badge: 'Accessibility'
  },
  {
    description:
      'What Santiago Molina is focused on now: current projects, recent writing, and the kinds of work he is open to.',
    pathname: '/now/',
    title: 'Now',
    badge: 'Now'
  },
  {
    description:
      'The hardware, editor, terminal, and self-built tools Santiago Molina uses every day, and the stack behind santi020k.com.',
    pathname: '/uses/',
    title: 'Uses',
    badge: 'Uses'
  },
  {
    description:
      'How santi020k.com handles data: no ad trackers, no profiling, just a static site with a theme preference.',
    pathname: '/privacy/',
    title: 'Privacy & analytics',
    badge: 'Legal'
  },
  {
    description:
      'Terms for using santi020k.com, including acceptable use, intellectual property, external links, and limitations.',
    pathname: '/terms/',
    title: 'Terms & Conditions',
    badge: 'Legal'
  },
  {
    description:
      'Talk to Santiago Molina about a lead or staff product engineering role, a web or mobile project, a workshop, or a speaking invitation.',
    pathname: '/work-with-me/',
    title: 'Work with me',
    badge: 'Contact'
  },
  {
    description: 'Write a message to Santiago Molina or choose another way to get in touch.',
    pathname: '/work-with-me/sent/',
    title: 'Start a conversation',
    badge: 'Status'
  },
  {
    description: 'Offline fallback page for the santi020k portfolio and blog.',
    pathname: '/offline/',
    title: 'Offline',
    badge: 'Status'
  },
  {
    description: 'The page you are looking for could not be found.',
    pathname: '/404/',
    title: 'Page not found',
    badge: 'Status'
  }
]

const includeDrafts = process.env.OG_INCLUDE_DRAFTS === '1'

/** @param {ContentEntry} entry */
export const isPublishedPost = entry => {
  if (includeDrafts) return true

  const value = getFrontmatterValue(entry, 'publishDate')

  if (!(value instanceof Date) && typeof value !== 'string') return false

  // Shares the schema's parser so calendar dates publish at UTC midnight in every timezone.
  const publishTime = parseContentDate(value).getTime()

  return Number.isFinite(publishTime) && publishTime <= Date.now()
}

// ---------------------------------------------------------------------------
// Card display: the stage each page opens with, in both locales
// ---------------------------------------------------------------------------
/**
 * Years as the studio labels print them, such as `14–26©`.
 * @param {number} start
 * @param {number} [end]
 */
const yearSpan = (start, end = CURRENT_YEAR) => {
  const from = String(start).slice(2)
  const to = String(end).slice(2)

  return from === to ? `${from}©` : `${from}–${to}©`
}

/**
 * Spanish for English source strings the catalogs already translate.
 * @param {Locale} locale
 * @param {string} text
 */
const translateSource = (locale, text) => {
  if (locale === 'en') return text

  const collection = localizeCollectionSource(locale, text)

  return collection === text ? localizePageSource(locale, text) : collection
}

/** Poster copy for pages that have no v6 stage yet; short, and closed with a period. */
const authoredCopy = {
  accessibility: { en: 'Accessibility.', es: 'Accesibilidad.' },
  calendarLabel: { en: 'Content calendar', es: 'Calendario de contenido' },
  calendarSubtitle: { en: 'on the blog.', es: 'en el blog.' },
  calendarTitle: { en: 'What comes next', es: 'Lo que viene' },
  fullStackArchitect: { en: 'Web and mobile.', es: 'Web y móvil.' },
  leader: { en: 'Lead Product Engineer.', es: 'Ingeniería de producto.' },
  notFound: { en: 'Page not found.', es: 'Página no encontrada.' },
  offline: { en: 'You’re offline.', es: 'Estás sin conexión.' },
  privacy: { en: 'Privacy.', es: 'Privacidad.' },
  speakingSubtitle: { en: 'and community.', es: 'y comunidad.' },
  speakingTitle: { en: 'Talks, workshops,', es: 'Charlas, talleres' },
  stackSubtitle: { en: 'behind the work.', es: 'detrás del trabajo.' },
  stackTitle: { en: 'The stack', es: 'El stack' },
  terms: { en: 'Terms.', es: 'Términos.' },
  topicsSubtitle: { en: 'in one place.', es: 'en un solo lugar.' },
  topicsTitle: { en: 'Every topic,', es: 'Todos los temas,' }
}

/**
 * @typedef {{
 *   firstPostYear: number,
 *   firstSideProjectYear: number,
 *   portfolioCount: number,
 *   postCount: number,
 *   postCovers: Array<string | undefined>,
 *   seriesCovers: Map<string, string>,
 *   seriesCount: number,
 *   travelCount: number,
 *   workCount: number
 * }} DisplayContext
 */

/**
 * The display for a static page, mirroring its v6 stage (or the shortest honest title).
 * @param {string} pathname the English pathname
 * @param {Locale} locale
 * @param {DisplayContext} context
 * @returns {OgCardDisplay}
 */
export const pageDisplay = (pathname, locale, context) => {
  const page = pageTranslator(locale)
  const collection = collectionTranslator(locale)
  const shared = sharedTranslator(locale)
  /** @param {keyof typeof authoredCopy} key */
  const say = key => authoredCopy[key][locale]

  switch (pathname) {
    case '/':
      return {
        image: PORTRAIT,
        label: page('page.engineeringLeaderFullStackArchitect'),
        layout: 'home',
        subtitle: 'Molina.',
        theme: 'night',
        title: 'Santiago'
      }

    case '/about/':
      return {
        image: PORTRAIT,
        label: shared('nav.about'),
        layout: 'portrait',
        subtitle: page('about.hero.curiosity'),
        title: page('about.hero.craft')
      }

    case '/work/':
      return {
        count: context.workCount,
        label: `${page('work.mono.label')} ${yearSpan(CAREER_START_YEAR)}`,
        layout: 'stage',
        title: page('work.mono.title')
      }

    case '/portfolio/':
      return {
        count: context.portfolioCount,
        label: `${collection('collection.portfolio')} ${yearSpan(CAREER_START_YEAR)}`,
        layout: 'stage',
        subtitle: collection('collection.builtToHoldUp'),
        title: collection('collection.workThatShipped')
      }

    case '/projects/':
      return {
        label: `${shared('nav.projects')} ${yearSpan(context.firstSideProjectYear)}`,
        layout: 'stage',
        subtitle: collection('collection.loveOfIt'),
        title: collection('collection.builtForThe')
      }

    case '/blog/':
      return {
        count: context.postCount,
        images: context.postCovers.flatMap(cover => cover ?? []).slice(0, 3),
        label: `${page('v6.blog.label')} ${yearSpan(context.firstPostYear)}`,
        layout: 'stack',
        subtitle: collection('collection.enjoyAndLearn'),
        title: collection('collection.thingsIBuild')
      }

    case '/blog/series/':
      return {
        count: context.seriesCount,
        label: collection('collection.blogSeries'),
        layout: 'stage',
        subtitle: collection('series.followThread'),
        title: `${collection('collection.blogSeries')}.`
      }

    case '/blog/tags/':
      return {
        label: translateSource(locale, 'Blog Topics'),
        layout: 'stage',
        subtitle: say('topicsSubtitle'),
        title: say('topicsTitle')
      }

    case '/blog/content-calendar/':
      return {
        label: say('calendarLabel'),
        layout: 'stage',
        subtitle: say('calendarSubtitle'),
        title: say('calendarTitle')
      }

    case '/recap/2026/':
      return { label: shared('shared.recap'), layout: 'stage', title: '2026.' }

    case '/history/':
      return {
        label: page('page.aDigitalTimeCapsuleEst2026'),
        layout: 'stage',
        subtitle: page('page.overTime'),
        title: page('page.aWebsite')
      }

    case '/travel/':
      return {
        count: context.travelCount,
        images: TRAVEL_PHOTOS,
        label: page('page.travelAndLifeAbroad7'),
        layout: 'stack',
        subtitle: page('page.moreThanOnePlace'),
        title: page('page.aLifeIn')
      }

    case '/developer-experience/':
      return {
        label: page('page.developerExperience'),
        layout: 'stage',
        subtitle: page('page.improvesDelivery'),
        title: page('page.buildASystemThat')
      }

    case '/now/':
      return {
        label: page('now.hero.eyebrow'),
        layout: 'stage',
        subtitle: `${page('now.hero.emphasis')}.`,
        title: page('now.hero.title')
      }

    case '/uses/':
      return {
        label: page('uses.hero.eyebrow'),
        layout: 'stage',
        subtitle: `${page('uses.hero.emphasis')}.`,
        title: page('uses.hero.title')
      }

    case '/resume/':
      return {
        label: translateSource(locale, 'Resume'),
        layout: 'stage',
        subtitle: say('fullStackArchitect'),
        title: say('leader')
      }

    case '/speaking/':
      return {
        label: page('page.speakingAndCommunity'),
        layout: 'stage',
        subtitle: say('speakingSubtitle'),
        title: say('speakingTitle')
      }

    case '/technologies/':
      return {
        label: collection('collection.technologies'),
        layout: 'stage',
        subtitle: say('stackSubtitle'),
        title: say('stackTitle')
      }

    case '/work-with-me/':
      return {
        image: PORTRAIT,
        label: shared('shared.workWithMe'),
        layout: 'night',
        title: page('page.letSTalk')
      }

    case '/work-with-me/sent/':
      return {
        label: page('page.startAConversation'),
        layout: 'stage',
        subtitle: page('page.letSTalk'),
        title: page('page.haveSomethingInMind')
      }

    case '/accessibility/':
      return { label: page('page.accessibilityStatement'), layout: 'stage', title: say('accessibility') }

    case '/privacy/':
      return { label: page('page.privacyAndAnalytics'), layout: 'stage', title: say('privacy') }

    case '/terms/':
      return { label: page('page.termsAndConditions'), layout: 'stage', title: say('terms') }

    case '/offline/':
      return { label: page('page.offline'), layout: 'stage', title: say('offline') }

    case '/404/':
      return { label: '404', layout: 'stage', title: say('notFound') }

    default:
      throw new Error(`No OG display for ${pathname}`)
  }
}

/**
 * A topic or technology archive: the name as a poster, with its count.
 * @param {{ label: string, name: string, count?: number, page?: number }} options
 * @param {Locale} locale
 * @returns {OgCardDisplay}
 */
const archiveDisplay = ({ count, label, name, page }, locale) => ({
  ...(count === undefined || (page !== undefined && page > 1) ? {} : { count }),
  label: translateSource(locale, label),
  layout: 'stage',
  ...(page !== undefined && page > 1
    ? { subtitle: collectionTranslator(locale)('pagination.pageHeading', { page }) }
    : {}),
  title: `${name}.`
})

/**
 * @param {{ postType: string, title: string, image?: string }} options
 * @param {Locale} locale
 * @returns {OgCardDisplay}
 */
const postDisplay = ({ image, postType, title }, locale) => {
  const article = collectionTranslator(locale)('collection.article')
  const type = translateSource(locale, postType)

  return {
    ...(image ? { image } : {}),
    label: type === article ? article : `${article} · ${type}`,
    layout: image ? 'cover' : 'stage',
    size: 'display',
    title
  }
}

/**
 * A case study: its type and years, and its name with a stop. A project with a product capture is a
 * poster in its own color, as on /projects/; the others set their landscape cover on the stage, with
 * the stop in the project's color. Like the case-study stage (`layouts/Projects.astro`), every name ends with the
 * stop, so project titles stay natural names ("ESLint Config Basic", not the package name).
 * @param {{
 *   typeLabel: string,
 *   span: string,
 *   title: string,
 *   image?: string,
 *   accent?: string,
 *   poster?: Pick<OgCardDisplay, 'background' | 'image' | 'ink' | 'mark' | 'surface'>
 * }} options
 * @param {Locale} locale
 * @returns {OgCardDisplay}
 */
const projectDisplay = ({ accent, image, poster, span, title, typeLabel }, locale) => {
  const copy = {
    label: `${translateSource(locale, typeLabel)} ${span}`,
    size: /** @type {const} */ ('display'),
    title: withStop(title)
  }

  if (poster) return { ...copy, ...poster, layout: 'poster' }

  return { ...copy, ...(accent ? { accent } : {}), ...(image ? { image } : {}), layout: image ? 'cover' : 'stage' }
}

/**
 * Close a poster title with the brand stop unless it already ends with its own punctuation, as the
 * series and case-study stages do. Article titles keep their own punctuation, like the article stage.
 * @param {string} title
 */
const withStop = title => (/[.!?…]$/u.test(title) ? title : `${title}.`)

/**
 * The poster of a project whose website was captured for its /projects/ card
 * (`src/assets/screens/README.md`): the capture, the project's color, and what reads on it.
 * @param {ContentEntry} entry
 */
const projectPoster = entry => {
  const background = getFrontmatterValue(entry, 'brand.primary')
  const surface = getFrontmatterValue(entry, 'brand.surface')
  const image = `src/assets/screens/${entry.slug}-home.webp`

  if (typeof background !== 'string' || !existsSync(path.join(ROOT, image))) return

  return {
    background,
    image,
    ...(typeof surface === 'string' ? { surface } : {}),
    ink: getProjectPosterInk(background),
    mark: /** @type {'brand' | 'light'} */ (
      getProjectColorContrast(background, LOGO_TILE_HEX) < MINIMUM_MARK_CONTRAST ? 'light' : 'brand'
    )
  }
}

/**
 * The project's primary brand color, darkened until it reads on the whitesmoke stage (4.5:1).
 * @param {ContentEntry} entry
 */
const projectAccent = entry => {
  const primary = getFrontmatterValue(entry, 'brand.primary')

  return typeof primary === 'string' ? getReadableProjectColor(primary, STAGE_HEX) : undefined
}

const PROJECT_TYPE_LABELS = {
  community: 'Community work',
  project: 'Personal project',
  work: 'Professional work'
}

/**
 * Builds each card's display again for its Spanish twin, keyed by the English output.
 * @type {Map<string, (locale: Locale, translation?: ContentEntry) => OgCardDisplay>}
 */
const displayBuilders = new Map()

/**
 * @param {ContentEntry} entry
 * @param {string} field
 */
const yearOf = (entry, field) => {
  const value = getFrontmatterValue(entry, field)

  if (!(value instanceof Date) && typeof value !== 'string') return

  const year = parseContentDate(value).getUTCFullYear()

  return Number.isFinite(year) ? year : undefined
}

/**
 * Every image a card draws is one of its cache sources, so a replaced cover or photo
 * regenerates the cards that show it.
 * @param {SocialCard} card
 * @returns {SocialCard}
 */
const withDisplaySources = card => {
  const { display } = card.data
  const images = [...(display.image ? [display.image] : []), ...(display.images ?? [])]

  if (images.length === 0) return card

  const original = card.sources

  const sources =
    typeof original === 'function'
      ? async () => [...new Set([...(await original()), ...images])]
      : [...new Set([...(original ?? []), ...images])]

  return { ...card, sources }
}

/** Counts and spans the stages print, gathered once from content. */
const collectDisplayContext = async () => {
  const exclude = ['AGENTS.md', '**/index.es.md', '**/index.es.mdx']

  const [posts, projects, series] = await Promise.all([
    readContent({ directory: 'src/content/post', exclude, root: ROOT }),
    readContent({ directory: 'src/content/project', exclude, root: ROOT }),
    readContent({ directory: 'src/content/series', root: ROOT })
  ])

  const publishTime = (/** @type {ContentEntry} */ entry) =>
    parseContentDate(/** @type {string | Date} */ (getFrontmatterValue(entry, 'publishDate'))).getTime()

  // The blog lists published, non-draft posts from newest to oldest (`getCachedPosts`).
  const published = posts
    .filter(entry => isPublishedPost(entry) && (includeDrafts || entry.frontmatter.draft !== true))
    .sort((first, second) => publishTime(second) - publishTime(first))

  const covers = new Map(
    await Promise.all(
      published.map(
        async entry =>
          /** @type {const} */ ([entry, await resolveContentAsset(entry, getFrontmatterValue(entry, 'coverImage.src'))])
      )
    )
  )

  const coverOf = (/** @type {ContentEntry} */ entry) => {
    const cover = covers.get(entry)

    return cover ? projectAssetPath(cover) : undefined
  }

  const orderOf = (/** @type {ContentEntry} */ entry) =>
    Number(entry.frontmatter.seriesOrder ?? Number.MAX_SAFE_INTEGER)

  /** Each series opens on its first article: lowest `seriesOrder`, then the earliest date. */
  const seriesCovers = new Map(
    series.flatMap(item => {
      const first = published
        .filter(entry => entry.frontmatter.seriesId === item.slug)
        .sort((a, b) => orderOf(a) - orderOf(b) || publishTime(a) - publishTime(b))
        .at(0)

      const cover = first && coverOf(first)

      return cover ? [[item.slug, cover]] : []
    })
  )

  const listed = projects.filter(entry => includeDrafts || entry.frontmatter.draft !== true)
  const ofType = (/** @type {string} */ type) => listed.filter(entry => entry.frontmatter.kind === type)
  const activeProjects = ofType('project').filter(entry => entry.frontmatter.status !== 'archived')
  const seriesWithPosts = new Set(published.map(entry => entry.frontmatter.seriesId).filter(Boolean))
  /**
   * @param {ContentEntry[]} entries
   * @param {string} field
   */
  const years = (entries, field) => entries.flatMap(entry => yearOf(entry, field) ?? [])

  return {
    firstPostYear: Math.min(...years(published, 'publishDate'), CURRENT_YEAR),
    firstSideProjectYear: Math.min(...years(activeProjects, 'startingDate'), CURRENT_YEAR),
    portfolioCount: ofType('work').length + activeProjects.length + ofType('community').length,
    postCount: published.length,
    // Aligned with the blog's order, so a page's slice is that page's posts.
    postCovers: published.map(coverOf),
    seriesCovers,
    seriesCount: series.filter(entry => entry.frontmatter.status === 'active' && seriesWithPosts.has(entry.slug))
      .length,
    travelCount: getLocalizedTravelCountries('en').length,
    workCount: ofType('work').length
  }
}

const nonIndexableStaticPathnames = new Set(['/404/', '/blog/content-calendar/', '/offline/', '/work-with-me/sent/'])

/**
 * @param {string} pathname
 * @param {string} title
 * @param {string} description
 * @param {string} badge
 * @param {OgCardDisplay} display
 * @returns {SocialCard}
 */
const archiveCard = (pathname, title, description, badge, display) => ({
  data: { badge, description, display, domain: pathname, title },
  output: `pages/${getSocialImageFileName(pathname)}`,
  route: { description, pathname, title }
})

/** Country notes get one card in their authored language once their summary is written. */
export const collectCountryCards = (root = ROOT) =>
  collectContentCards({
    directory: 'src/content/country',
    map: /** @returns {SocialCardData | null} */ entry => {
      const notes = travelNotesSchema.parse(entry.frontmatter)

      if (!notes.summary) return null

      const country = getLocalizedTravelCountries(notes.language).find(item => item.code === notes.code)

      if (!country) throw new Error(`Unknown country notebook: ${notes.code}`)

      const t = countryTranslator(notes.language)

      return {
        badge: t('notebook'),
        description: notes.summary,
        display: { label: t('notebook'), layout: 'stage', title: `${country.name}.` },
        domain: `${notes.language === 'es' ? '/es' : ''}/travel/${entry.slug}/`,
        title: t('title', { country: country.name })
      }
    },
    output: (_entry, data) => `pages/${getSocialImageFileName(data.domain)}`,
    root,
    route: (_entry, data) => ({
      alt: `${data.title} — Santiago Molina`,
      description: data.description,
      pathname: data.domain,
      title: data.title
    })
  })

/** @returns {Promise<SocialCard[]>} */
export const collectCards = async () => {
  const context = await collectDisplayContext()

  const staticPages = staticSocialPages.map(page =>
    definePageMetadata({
      badge: page.badge,
      description: page.description,
      image: {
        alt: `${page.title} — Santiago Molina`,
        output: `pages/${getSocialImageFileName(page.pathname)}`
      },
      pathname: page.pathname,
      title: page.title,
      type: page.pathname === '/about/' ? 'profile' : 'website'
    })
  )

  const staticCards = createCards(
    staticPages,
    /** @returns {SocialCardData} */ page => {
      displayBuilders.set(page.image.output, locale => pageDisplay(page.pathname, locale, context))

      return {
        badge: page.badge,
        description: page.description,
        display: pageDisplay(page.pathname, 'en', context),
        domain: page.pathname,
        title: page.title
      }
    },
    {
      output: page => page.image.output,
      route: page => {
        if (nonIndexableStaticPathnames.has(page.pathname)) return

        return {
          alt: page.image.alt,
          description: page.description,
          pathname: page.pathname,
          title: page.title
        }
      }
    }
  )

  // Thin archives are not indexed and share their parent index card, so they get no card of their own.
  /** @type {Set<string>} */
  const thinArchivePathnames = new Set()

  const postCards = await collectContentCards({
    archives: [
      paginateArchive({
        basePath: '/blog/',
        data: /** @returns {SocialCardData} */ archive => {
          const first = (archive.pageNumber - 1) * BLOG_ARCHIVE_PAGE_SIZE

          const pageCovers = context.postCovers
            .slice(first, first + BLOG_ARCHIVE_PAGE_SIZE)
            .flatMap(cover => cover ?? [])

          /** @param {Locale} locale */
          const display = locale => ({
            images: pageCovers.slice(0, 3),
            label: translateSource(locale, 'Blog archive'),
            layout: /** @type {const} */ ('stack'),
            subtitle: collectionTranslator(locale)('pagination.pageHeading', { page: archive.pageNumber }),
            title: collectionTranslator(locale)('collection.writingArchive')
          })

          displayBuilders.set(`pages/${getSocialImageFileName(archive.pathname)}`, display)

          return {
            badge: 'Blog',
            description: 'Notes on software, reading, gaming, and everyday discoveries by Santiago Molina.',
            display: display('en'),
            domain: archive.pathname,
            title: `Blog · Page ${archive.pageNumber}`
          }
        },
        includeFirst: false,
        output: context => `pages/${getSocialImageFileName(context.pathname)}`,
        pageSize: BLOG_ARCHIVE_PAGE_SIZE
      }),
      groupArchive({
        basePath: '/blog/tags/',
        data: /** @returns {SocialCardData} */ archive => {
          const topic = formatTopicName(archive.group)
          /** @param {Locale} locale */
          const display = locale =>
            archiveDisplay({ count: archive.totalItems, label: 'Topic', name: topic, page: archive.pageNumber }, locale)

          if (!isIndexedArchive(archive.totalItems)) thinArchivePathnames.add(archive.pathname)

          displayBuilders.set(`pages/${getSocialImageFileName(archive.pathname)}`, display)

          return {
            badge: 'Topic',
            description: `Explore articles, guides, and personal notes about ${topic}.`,
            display: display('en'),
            domain: archive.pathname,
            title: archive.pageNumber === 1 ? `${topic} posts` : `${topic} posts · Page ${archive.pageNumber}`
          }
        },
        field: 'tags',
        output: context => `pages/${getSocialImageFileName(context.pathname)}`,
        pageSize: BLOG_ARCHIVE_PAGE_SIZE,
        slug: group => encodeURIComponent(group)
      })
    ],
    basePath: 'blog',
    directory: 'src/content/post',
    exclude: ['**/index.es.md', '**/index.es.mdx'],
    filter: isPublishedPost,
    includeDrafts,
    map: /** @returns {Promise<SocialCardData>} */ async entry => {
      const id = entry.slug.split('/').at(-1) ?? entry.slug
      const resolvedCover = await resolveContentAsset(entry, getFrontmatterValue(entry, 'coverImage.src'))
      const coverImagePath = resolvedCover ? projectAssetPath(resolvedCover) : undefined
      const postType = metadataText(entry, 'postType') ?? 'Article'
      const title = metadataText(entry, 'title') ?? id

      /** @type {(locale: Locale, translation?: ContentEntry) => OgCardDisplay} */
      const display = (locale, translation) =>
        postDisplay(
          {
            ...(coverImagePath ? { image: coverImagePath } : {}),
            postType,
            title: (translation && metadataText(translation, 'title')) ?? title
          },
          locale
        )

      displayBuilders.set(`blog/${id}.webp`, display)

      return {
        badge: 'Blog Post',
        ...(coverImagePath ? { coverImagePath } : {}),
        description: metadataText(entry, 'description') ?? '',
        display: display('en'),
        domain: `/blog/${id}/`,
        title
      }
    },
    output: entry => `blog/${entry.slug.split('/').at(-1)}.webp`,
    route: entry => `/blog/${entry.slug.split('/').at(-1)}/`,
    root: ROOT,
    sources: (entry, data) => (data.coverImagePath ? [entry.filePath, data.coverImagePath] : [entry.filePath])
  })

  /** @type {Map<string, string>} */
  const technologies = new Map()
  /** @type {Map<string, Set<string>>} */
  const technologyProjects = new Map()

  const projectCards = await collectContentCards({
    aggregate: entries => {
      for (const entry of entries) {
        if (!includeDrafts && entry.frontmatter.draft === true) continue

        const values = entry.frontmatter.technologies

        if (!Array.isArray(values)) continue

        for (const tech of values) {
          if (typeof tech !== 'string') continue

          const slug = getTechnologySlug(tech)

          technologyProjects.set(slug, new Set([...(technologyProjects.get(slug) ?? []), entry.slug]))

          if (slug === 'ci-cd') technologies.set(slug, 'CI/CD')
          else if (slug === 'npm') technologies.set(slug, 'NPM')
          else if (!technologies.has(slug)) technologies.set(slug, tech)
        }
      }

      return []
    },
    directory: 'src/content/project',
    exclude: ['**/index.es.md', '**/index.es.mdx'],
    basePath: 'portfolio',
    includeDrafts,
    map: /** @returns {Promise<SocialCardData>} */ async entry => {
      // The landscape cover already frames the logo on the brand surface, like the About chapters.
      const resolvedCover = await resolveContentAsset(
        entry,
        getFrontmatterValue(entry, 'coverImage.horizontal') ?? getFrontmatterValue(entry, 'coverImage.src')
      )

      const coverImagePath = resolvedCover ? projectAssetPath(resolvedCover) : undefined
      const startYear = yearOf(entry, 'startingDate') ?? CURRENT_YEAR
      const endYear = yearOf(entry, 'endingDate') ?? CURRENT_YEAR
      const title = metadataText(entry, 'title') ?? entry.slug
      const kind = /** @type {keyof typeof PROJECT_TYPE_LABELS} */ (entry.frontmatter.kind ?? 'work')
      const accent = projectAccent(entry)
      const poster = projectPoster(entry)

      /** @type {(locale: Locale, translation?: ContentEntry) => OgCardDisplay} */
      const display = (locale, translation) =>
        projectDisplay(
          {
            ...(accent ? { accent } : {}),
            ...(coverImagePath ? { image: coverImagePath } : {}),
            ...(poster ? { poster } : {}),
            span: yearSpan(startYear, endYear),
            title: (translation && metadataText(translation, 'title')) ?? title,
            typeLabel: PROJECT_TYPE_LABELS[kind] ?? PROJECT_TYPE_LABELS.work
          },
          locale
        )

      displayBuilders.set(`portfolio/${entry.slug}-logo.webp`, display)

      return {
        badge: entry.frontmatter.kind === 'community' ? 'Community work' : 'Project',
        ...(coverImagePath ? { coverImagePath } : {}),
        description: metadataText(entry, 'seoDescription') ?? metadataText(entry, 'description') ?? '',
        display: display('en'),
        domain: `/portfolio/${entry.slug}/`,
        title
      }
    },
    output: entry => `portfolio/${entry.slug}-logo.webp`,
    root: ROOT,
    sources: (entry, data) => [entry.filePath, ...(data.coverImagePath ? [data.coverImagePath] : [])]
  })

  const portfolioCards = projectCards.map(card => ({
    ...card,
    aliases: [card.output.replace(/-logo\.webp$/u, '.webp')]
  }))

  const seriesCards = await collectContentCards({
    basePath: 'blog/series',
    directory: 'src/content/series',
    map: /** @returns {SocialCardData} */ entry => {
      const name = metadataText(entry, 'title') ?? entry.slug
      const cover = context.seriesCovers.get(entry.slug)

      /**
       * @param {Locale} locale
       * @returns {OgCardDisplay}
       */
      const display = locale => ({
        ...(cover ? { image: cover } : {}),
        label: collectionTranslator(locale)('collection.blogSeries'),
        layout: cover ? 'cover' : 'stage',
        size: /** @type {const} */ ('display'),
        title: withStop(translateSource(locale, name))
      })

      displayBuilders.set(`pages/${getSocialImageFileName(`/blog/series/${entry.slug}/`)}`, display)

      return {
        badge: 'Blog Series',
        description: metadataText(entry, 'seoDescription') ?? metadataText(entry, 'description') ?? '',
        display: display('en'),
        domain: `/blog/series/${entry.slug}/`,
        title: metadataText(entry, 'seoTitle') ?? name
      }
    },
    output: entry => `pages/${getSocialImageFileName(`/blog/series/${entry.slug}/`)}`,
    root: ROOT
  })

  // Only technologies used by two or more projects have a page (src/data/project.ts); the rest redirect.
  const technologyCards = [...technologies]
    .filter(([slug]) => (technologyProjects.get(slug)?.size ?? 0) >= MIN_TECHNOLOGY_PAGE_PROJECTS)
    .map(([slug, technology]) => {
      const pathname = `/technologies/${slug}/`
      const count = technologyProjects.get(slug)?.size ?? 0
      const output = `pages/technologies--${encodeURIComponent(technology).replaceAll('%', '~')}.webp`
      /** @param {Locale} locale */
      const display = locale => archiveDisplay({ count, label: 'Technology', name: technology }, locale)

      if (!isIndexedTechnology(count)) thinArchivePathnames.add(pathname)

      displayBuilders.set(output, display)

      const card = archiveCard(
        `/technologies/${encodeURIComponent(technology)}/`,
        `${technology} · Technology`,
        `Projects and case studies where ${technology} shaped the architecture, delivery workflow, or product experience.`,
        'Technology',
        display('en')
      )

      return {
        ...card,
        data: { ...card.data, domain: pathname },
        output,
        route: { ...card.route, pathname }
      }
    })

  const englishCards = [...staticCards, ...postCards, ...portfolioCards, ...seriesCards, ...technologyCards]
    .filter(card => !card.route || !thinArchivePathnames.has(card.route.pathname))
    .map(card =>
      card.route
        ? {
            ...card,
            route: {
              alt: `${card.data.title} — Santiago Molina`,
              description: card.data.description,
              title: card.data.title,
              ...card.route
            }
          }
        : card
    )
    .map(withDisplaySources)

  /** @type {Map<string, ContentEntry>} */
  const translations = new Map()

  for (const [collection, basePath] of [
    ['post', '/blog/'],
    ['project', '/portfolio/']
  ]) {
    const entries = await readContent({
      directory: `src/content/${collection}`,
      include: ['**/index.es.md', '**/index.es.mdx'],
      root: ROOT
    })

    for (const entry of entries) {
      const id = entry.id.replace(/\/index\.es\.mdx?$/u, '')
      const slug = collection === 'post' ? id.split('/').at(-1) : id

      translations.set(`${basePath}${slug}/`, entry)
    }
  }

  const localizedCards = englishCards.flatMap(card => {
    if (!card.route) return []

    const translation = translations.get(card.route.pathname)
    const isArticle = card.output.startsWith('blog/') || card.output.startsWith('portfolio/')

    if (isArticle && !translation) return []

    const pathname = `/es${card.route.pathname}`
    const title = `${(translation && metadataText(translation, 'title')) ?? localizeCollectionSource('es', localizePageSource('es', card.data.title))} · Español`
    const description =
      (translation && (metadataText(translation, 'seoDescription') ?? metadataText(translation, 'description'))) ??
      localizeCollectionSource('es', localizePageSource('es', card.data.description))
    const badge = card.output.startsWith('blog/') ? 'Artículo' : localizeCollectionSource('es', card.data.badge ?? '')
    const originalSources = card.sources
    const translationSources = translation ? [translation.filePath] : []

    const sources =
      typeof originalSources === 'function'
        ? async () => [...(await originalSources()), ...translationSources]
        : [...(originalSources ?? []), ...translationSources]

    const buildDisplay = displayBuilders.get(card.output)

    if (!buildDisplay) throw new Error(`No OG display builder for ${card.output}`)

    return [
      {
        ...card,
        aliases: [],
        sources,
        data: { ...card.data, title, description, badge, display: buildDisplay('es', translation), domain: pathname },
        output: `pages/${getSocialImageFileName(pathname)}`,
        route: { ...card.route, pathname, title, description, alt: `${title} — Santiago Molina` }
      }
    ]
  })

  return [...englishCards, ...localizedCards, ...(await collectCountryCards())]
}

export const collectSpecs = async () =>
  (await collectCards()).map(card => ({
    outFile: path.join(OUT_DIR, card.output),
    props: {
      ...(card.data.coverImagePath ? { coverImagePath: path.resolve(ROOT, card.data.coverImagePath) } : {}),
      description: card.data.description,
      pathLabel: card.data.domain,
      title: card.data.title,
      type: card.data.badge
    }
  }))

export default defineConfig({
  cache: {
    key: 'santi020k-studio-cards-v6',
    // The renderer module is traced automatically; the logo, fonts and portraits are declared here.
    sources: [
      'scripts/js/render-og-card.mjs',
      'node_modules/@santi020k/theme/assets/logos/logo-square.svg',
      'src/assets/fonts/inter-variable-font-opsz-wght.latin.woff2',
      'public/fonts/montserrat-variable-font-wght.ttf',
      PORTRAIT
    ]
  },
  cards: collectCards,
  clean: true,
  concurrency: 'auto',
  outputDirectory: 'public/og',
  renderer: createSatoriWorkerRenderer({ module: path.join(__dirname, 'render-og-card.mjs') }),
  routeManifest: { cacheBust: true, file: 'public/og/manifest.json', publicPath: '/og' },
  root: ROOT
})
