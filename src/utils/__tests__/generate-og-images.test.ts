import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  collectCards,
  collectCountryCards,
  collectSpecs,
  formatTopicName,
  isPublishedPost,
  pageDisplay
} from '../../../scripts/js/generate-og-images.js'
import { staticSocialPages } from '../../data/social-pages'
import { BLOG_ARCHIVE_PAGE_SIZE } from '../pagination'

interface SocialImageProps {
  coverImagePath?: string
  pathLabel?: string
  title?: string
}

interface CardDisplay {
  accent?: string
  count?: number
  image?: string
  images?: string[]
  label: string
  layout: string
  subtitle?: string
  title: string
}

describe('collectCountryCards', () => {
  let fixtureRoot = ''

  beforeEach(async () => {
    const cacheRoot = path.join(process.cwd(), '.cache')

    await mkdir(cacheRoot, { recursive: true })
    fixtureRoot = await mkdtemp(path.join(cacheRoot, 'country-og-'))
    const directory = path.join(fixtureRoot, 'src/content/country')

    await mkdir(directory, { recursive: true })
    await Promise.all([
      writeFile(
        path.join(directory, 'colombia.md'),
        ['---', 'code: CO', 'score: 10', 'summary: A personal memory of home.', 'language: en', '---'].join('\n')
      ),
      writeFile(
        path.join(directory, 'japan.md'),
        ['---', 'code: JP', 'score: 8.5', 'summary: Un recuerdo personal de Japón.', 'language: es', '---'].join('\n')
      ),
      writeFile(path.join(directory, 'united-states.md'), ['---', 'code: US', 'summary: "   "', '---'].join('\n'))
    ])
  })

  afterEach(async () => {
    if (fixtureRoot) await rm(fixtureRoot, { recursive: true, force: true })
  })

  test('includes only authored-language routes with a completed summary', async () => {
    const cards = await collectCountryCards(fixtureRoot)

    expect(cards.map(card => card.route?.pathname).sort()).toEqual(['/es/travel/japan/', '/travel/colombia/'])
  })

  test.each([
    {
      slug: 'colombia',
      pathname: '/travel/colombia/',
      title: 'Colombia — Travel notebook',
      description: 'A personal memory of home.',
      output: 'pages/travel--colombia.webp'
    },
    {
      slug: 'japan',
      pathname: '/es/travel/japan/',
      title: 'Japón — Cuaderno de viajes',
      description: 'Un recuerdo personal de Japón.',
      output: 'pages/es--travel--japan.webp'
    }
  ])(
    'keeps $pathname card metadata and cache sources aligned with its page',
    async ({ slug, pathname, title, description, output }) => {
      const cards = await collectCountryCards(fixtureRoot)
      const card = cards.find(candidate => candidate.route?.pathname === pathname)

      expect(card).toBeDefined()
      expect(card?.route).toMatchObject({
        pathname,
        title,
        description,
        alt: `${title} — Santiago Molina`
      })
      expect(card?.data).toMatchObject({ title, description, domain: pathname })
      expect(card?.data.display).toMatchObject({ layout: 'stage', title: `${title.replace(/ — .*/u, '')}.` })
      expect(card?.output).toBe(output)
      expect(card?.sources).toContain(path.join(fixtureRoot, 'src/content/country', `${slug}.md`))
    }
  )

  test.each([
    { name: 'unknown country without a summary', fields: 'code: XX' },
    { name: 'out-of-range personal score', fields: 'code: CO\nscore: 11\nsummary: A personal memory.' },
    { name: 'unsupported authored language', fields: 'code: CO\nlanguage: fr\nsummary: A personal memory.' }
  ])('rejects invalid frontmatter: $name', async ({ fields }) => {
    await writeFile(path.join(fixtureRoot, 'src/content/country/invalid.md'), `---\n${fields}\n---\n`)

    await expect(collectCountryCards(fixtureRoot)).rejects.toThrow()
  })
})

describe('collectSpecs', { timeout: 15_000 }, () => {
  // The first collection normalizes artwork for every post and project before caching it.
  test('includes generated images for the current static page routes', async () => {
    const specs = await collectSpecs()
    const outFiles = new Set(specs.map(spec => spec.outFile))

    for (const fileName of [
      'index.webp',
      'developer-experience.webp',
      'work.webp',
      'projects.webp',
      'resume.webp',
      'privacy.webp',
      'accessibility.webp',
      'terms.webp',
      'blog--tags.webp'
    ]) {
      expect(outFiles.has(path.join(process.cwd(), 'public', 'og', 'pages', fileName))).toBe(true)
    }
  }, 60_000)

  test('includes generated images for blog topic archive routes', async () => {
    const specs = await collectSpecs()
    const topicSpec = specs.find(
      spec => spec.outFile === path.join(process.cwd(), 'public', 'og', 'pages', 'blog--tags--typescript.webp')
    )
    const topicProps = topicSpec?.props as SocialImageProps | undefined

    expect(topicProps?.title).toBe('TypeScript posts')
    expect(topicProps?.pathLabel).toBe('/blog/tags/typescript/')
  })

  test('omits cards for thin taxonomy archives, which share their index card', async () => {
    const cards = await collectCards()
    const pathnames = new Set(cards.map(card => card.route?.pathname))
    const outputs = new Set(cards.map(card => card.output))

    const thinArchives = [
      '/blog/tags/alpine/',
      '/technologies/actionlint/',
      '/technologies/homebrew/',
      '/es/blog/tags/alpine/',
      '/es/technologies/actionlint/',
      '/es/technologies/homebrew/'
    ]

    expect(thinArchives.filter(thin => pathnames.has(thin))).toEqual([])

    expect(outputs.has('pages/blog--tags--alpine.webp')).toBe(false)
    expect(pathnames.has('/blog/tags/typescript/')).toBe(true)
    expect(pathnames.has('/technologies/typescript/')).toBe(true)
    expect(pathnames.has('/es/technologies/typescript/')).toBe(true)
  })

  test('generates separate cards for translated articles and case studies', async () => {
    const cards = await collectCards()
    const pathnames = new Set(cards.map(card => card.route?.pathname))

    expect(pathnames.has('/blog/playwright-accessibility-checks-that-teams-keep-running/')).toBe(true)
    expect(pathnames.has('/es/blog/playwright-accessibility-checks-that-teams-keep-running/')).toBe(true)
    expect(pathnames.has('/portfolio/lumen-ui/')).toBe(true)
    expect(pathnames.has('/es/portfolio/lumen-ui/')).toBe(true)
    expect(pathnames.has('/es/blog/')).toBe(true)
  })

  test('matches the blog topic archive pagination size', async () => {
    const pathnames = new Set((await collectCards()).map(card => card.route?.pathname))

    expect(pathnames.has('/blog/tags/react/2/')).toBe(false)
    expect(pathnames.has('/blog/tags/typescript/2/')).toBe(true)
    expect(pathnames.has('/blog/tags/typescript/3/')).toBe(false)
  })

  test('matches the blog index pagination size', async () => {
    const cards = await collectCards()
    const pathnames = new Set(cards.map(card => card.route?.pathname))

    const postCount = cards.filter(card => card.output.startsWith('blog/')).length
    const lastPage = Math.ceil(postCount / BLOG_ARCHIVE_PAGE_SIZE)

    expect(lastPage).toBeGreaterThan(1)
    for (const prefix of ['', '/es']) {
      expect(pathnames.has(`${prefix}/blog/${lastPage}/`)).toBe(true)
      expect(pathnames.has(`${prefix}/blog/${lastPage + 1}/`)).toBe(false)
    }
  })

  test('keeps refreshed social cards aligned with page metadata', async () => {
    const cards = await collectCards()

    for (const pathname of ['/projects/', '/resume/', '/speaking/']) {
      const page = staticSocialPages.find(candidate => candidate.pathname === pathname)
      const card = cards.find(candidate => candidate.route?.pathname === pathname)

      expect(page, `${pathname} is missing canonical social metadata`).toBeDefined()
      expect(card?.data).toMatchObject({
        description: page?.description,
        title: page?.title
      })
    }
  })

  test('frames cover art beside the title and keeps complete route metadata', async () => {
    const cards = await collectCards()
    const postCard = cards.find(
      card => card.output === 'blog/deterministic-open-graph-images-without-design-lock-in.webp'
    )
    const display = postCard?.data.display as CardDisplay | undefined

    expect(display).toMatchObject({
      layout: 'cover',
      title: 'Deterministic Open Graph images without design lock-in'
    })
    expect(display?.image).toMatch(/^src\/content\/post\/.+\/cover\.webp$/u)
    expect(postCard?.route).toMatchObject({
      alt: 'Deterministic Open Graph images without design lock-in — Santiago Molina',
      pathname: '/blog/deterministic-open-graph-images-without-design-lock-in/',
      title: 'Deterministic Open Graph images without design lock-in'
    })
  })

  test('keeps card asset references independent of the checkout directory', async () => {
    const cards = await collectCards()
    let localAssets = 0

    for (const card of cards) {
      const { data } = card
      const sources = [
        'coverImagePath' in data ? data.coverImagePath : undefined,
        (data.display as CardDisplay).image,
        ...((data.display as CardDisplay).images ?? [])
      ]

      for (const source of sources) {
        if (typeof source !== 'string') continue

        expect(path.isAbsolute(source)).toBe(false)
        expect(source).toMatch(/^src\/(?:content|assets)\//u)
        expect(source).not.toContain('\\')
        localAssets++
      }
    }

    expect(localAssets).toBeGreaterThan(0)
  })

  test('uses editorial covers for posts and landscape covers for projects', async () => {
    const cards = await collectCards()
    const postCard = cards.find(
      card => card.route?.pathname === '/blog/deterministic-open-graph-images-without-design-lock-in/'
    )
    // Datagran has no product capture, so its card keeps the landscape cover.
    const projectCard = cards.find(card => card.route?.pathname === '/portfolio/datagran/')
    const communityCard = cards.find(card => card.route?.pathname === '/portfolio/react-js-colombia/')
    const projectAliases = projectCard && 'aliases' in projectCard ? projectCard.aliases : undefined
    const imageFreeLayouts = cards
      .filter(card => !(card.data.display as CardDisplay).image && !(card.data.display as CardDisplay).images?.length)
      .map(card => (card.data.display as CardDisplay).layout)

    expect(postCard?.data.coverImagePath).toMatch(/cover\.webp$/u)
    expect(projectCard?.data.coverImagePath).toMatch(/cover-horizontal\.webp$/u)
    expect(projectCard?.data.display).toMatchObject({ layout: 'cover' })
    expect((communityCard?.data.display as CardDisplay | undefined)?.label).toMatch(
      /^Community work \d{2}(?:–\d{2})?©$/u
    )
    expect(projectCard?.output).toBe('portfolio/datagran-logo.webp')
    expect(projectAliases).toContain('portfolio/datagran.webp')
    expect(new Set(imageFreeLayouts)).toEqual(new Set(['stage']))
  })

  test('keeps every card to a label and a short title, without descriptions', async () => {
    const cards = await collectCards()

    for (const card of cards) {
      const display = card.data.display as CardDisplay

      expect(display.label).not.toBe('')
      expect(display.title).not.toBe('')
      expect(display.title).not.toBe(card.data.description)
    }
  })

  test('gives projects with a product capture a poster in their own color', async () => {
    const cards = await collectCards()
    const display = (pathname: string) => cards.find(card => card.route?.pathname === pathname)?.data.display

    // Vdiff's purple would swallow the violet tile, so its poster takes the light mark.
    expect(display('/portfolio/vdiff/')).toMatchObject({
      background: '#6d28d9',
      image: 'src/assets/screens/vdiff-home.webp',
      ink: '#ffffff',
      layout: 'poster',
      mark: 'light',
      title: 'Vdiff.'
    })
    expect(display('/es/portfolio/vdiff/')).toMatchObject({ layout: 'poster', mark: 'light' })
    expect(display('/portfolio/lumen-ui/')).toMatchObject({ ink: '#0a0a0a', layout: 'poster', mark: 'brand' })
    // Smith Commerce appears only as its cover, by request (src/assets/screens/README.md).
    expect(display('/portfolio/smith-commerce/')).toMatchObject({ layout: 'cover' })
  })

  test('puts the home portrait on the home card, on the night panel', async () => {
    const cards = await collectCards()
    const home = cards.find(card => card.route?.pathname === '/')?.data.display as
      | (CardDisplay & { theme?: string })
      | undefined

    expect(home).toMatchObject({ layout: 'home', subtitle: 'Molina.', theme: 'night', title: 'Santiago' })
    expect(home?.image).toBe('src/assets/photos/home/santiago-with-son-calm.webp')
  })

  test('stacks the newest covers on the blog index and each archive page', async () => {
    const cards = await collectCards()
    const display = (pathname: string) =>
      cards.find(card => card.route?.pathname === pathname)?.data.display as CardDisplay | undefined
    const index = display('/blog/')
    const second = display('/blog/2/')

    expect(index?.layout).toBe('stack')
    expect(index?.images).toHaveLength(3)
    expect(second?.layout).toBe('stack')
    expect(second?.images?.some(image => index?.images?.includes(image))).toBe(false)
    expect(display('/es/blog/')?.images).toEqual(index?.images)
  })

  test('opens each series on its first article and keeps travel photos off the notebooks', async () => {
    const cards = await collectCards()
    const display = (pathname: string) =>
      cards.find(card => card.route?.pathname === pathname)?.data.display as CardDisplay | undefined

    expect(display('/blog/series/eslint-in-practice/')).toMatchObject({ layout: 'cover' })
    expect(display('/blog/series/eslint-in-practice/')?.image).toMatch(/^src\/content\/post\/.+\/cover\.webp$/u)
    expect(display('/travel/')?.layout).toBe('stack')
    expect(display('/travel/')?.images?.every(image => image.startsWith('src/assets/photos/travel/'))).toBe(true)
    expect(display('/travel/colombia/')?.images).toBeUndefined()
  })

  test('closes case-study and series titles with the stop, like their pages', async () => {
    const cards = await collectCards()
    const display = (pathname: string) =>
      cards.find(card => card.route?.pathname === pathname)?.data.display as CardDisplay | undefined

    expect(display('/portfolio/astro-doctor/')?.title).toBe('Astro Doctor.')
    expect(display('/portfolio/eslint-config-santi020k/')?.accent).toMatch(/^#[\da-f]{6}$/u)
    expect(display('/portfolio/eslint-config-basic/')?.title).toBe('ESLint Config Basic.')
    expect(display('/es/portfolio/eslint-config-basic/')?.title).toBe('ESLint Config Basic.')
    expect(display('/blog/series/eslint-in-practice/')?.title).toBe('ESLint in Practice.')
  })

  test('keeps every case-study name natural rather than a package or domain name', async () => {
    const cards = await collectCards()
    const names = cards
      .filter(card => card.output.startsWith('portfolio/'))
      .map(card => (card.data.display as CardDisplay).title)

    for (const name of names) expect(name).not.toMatch(/^[@a-z]|[/-]\w|\.(?:site|com)\.$/u)
  })

  test('lists every drawn image among the card sources', async () => {
    const cards = await collectCards()
    const blog = cards.find(card => card.route?.pathname === '/blog/')
    const images = (blog?.data.display as CardDisplay | undefined)?.images ?? []

    expect(images.length).toBeGreaterThan(0)
    expect(Array.isArray(blog?.sources) ? blog.sources : []).toEqual(expect.arrayContaining(images))
  })

  test('localizes the display of Spanish cards', async () => {
    const cards = await collectCards()
    const display = (pathname: string) =>
      cards.find(card => card.route?.pathname === pathname)?.data.display as CardDisplay | undefined

    expect(display('/es/about/')).toMatchObject({ label: 'Sobre mí', title: 'Desarrollador. Creador.' })
    expect(display('/es/blog/tags/typescript/')).toMatchObject({ label: 'Tema', title: 'TypeScript.' })
    expect(display('/es/blog/playwright-accessibility-checks-that-teams-keep-running/')?.label).toMatch(/^Artículo/u)
    expect(display('/es/blog/playwright-accessibility-checks-that-teams-keep-running/')?.title).not.toBe(
      display('/blog/playwright-accessibility-checks-that-teams-keep-running/')?.title
    )
  })

  test.each(['en', 'es'] as const)('has a display for every static page in %s', locale => {
    const context = {
      firstPostYear: 2024,
      firstSideProjectYear: 2023,
      portfolioCount: 1,
      postCount: 1,
      postCovers: [],
      seriesCovers: new Map<string, string>(),
      seriesCount: 1,
      travelCount: 1,
      workCount: 1
    }

    const pathnames = [
      ...staticSocialPages.map(item => item.pathname),
      '/',
      '/blog/content-calendar/',
      '/offline/',
      '/404/',
      '/work-with-me/sent/'
    ]

    for (const pathname of pathnames) expect(() => pageDisplay(pathname, locale, context)).not.toThrow()
  })

  test.each([
    ['configuration', 'Configuration'],
    ['developer-experience', 'Developer experience'],
    ['typescript', 'TypeScript'],
    ['ui-engineering', 'UI engineering'],
    ['vscode', 'VS Code']
  ])('formats the topic label %s as %s', (topic, expected) => {
    expect(formatTopicName(topic)).toBe(expected)
  })

  test('excludes scheduled posts until their publish date', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-09-01T00:00:00.000Z'))

    try {
      const specs = await collectSpecs()
      const scheduledPost = specs.find(spec =>
        spec.outFile.endsWith('what-changed-when-i-started-writing-architecture-notes-every-month.webp')
      )

      expect(scheduledPost).toBeUndefined()
    } finally {
      vi.useRealTimers()
    }
  })

  test('includes project entries stored in nested index.md files', async () => {
    const specs = await collectSpecs()
    const xgamesSpec = specs.find(
      spec => spec.outFile === path.join(process.cwd(), 'public', 'og', 'portfolio', 'xgames-logo.webp')
    )
    const xgamesProps = xgamesSpec?.props as SocialImageProps | undefined

    expect(xgamesProps?.title).toBe('X Games')
    expect(xgamesProps?.pathLabel).toBe('/portfolio/xgames/')
  })

  test('labels community case-study cards as community work', async () => {
    const cards = await collectCards()

    for (const slug of ['el-culto', 'react-js-colombia']) {
      const card = cards.find(item => item.route?.pathname === `/portfolio/${slug}/`)

      expect(card?.data.badge).toBe('Community work')
      expect(cards.some(item => item.route?.pathname === `/es/portfolio/${slug}/`)).toBe(true)
    }
  })

  test('resolves cover art for blog posts and landscape covers for projects', async () => {
    const specs = await collectSpecs()
    const postSpec = specs.find(
      spec =>
        spec.outFile ===
        path.join(
          process.cwd(),
          'public',
          'og',
          'blog',
          'ai-coding-is-probabilistic-your-delivery-process-should-not-be.webp'
        )
    )
    const projectSpec = specs.find(
      spec => spec.outFile === path.join(process.cwd(), 'public', 'og', 'portfolio', 'eslint-config-basic-logo.webp')
    )
    const postProps = postSpec?.props as SocialImageProps | undefined
    const projectProps = projectSpec?.props as SocialImageProps | undefined

    expect(postProps?.coverImagePath).toBe(
      path.join(
        process.cwd(),
        'src',
        'content',
        'post',
        '2026',
        'ai-coding-is-probabilistic-your-delivery-process-should-not-be',
        'cover.webp'
      )
    )
    expect(projectProps?.coverImagePath).toBe(
      path.join(process.cwd(), 'src', 'content', 'project', 'eslint-config-basic', 'cover-horizontal.webp')
    )
  })

  test('keeps existing technology image filenames while using canonical path labels', async () => {
    const tailwindSpec = (await collectSpecs()).find(spec => spec.outFile.endsWith('technologies--Tailwind~20CSS.webp'))
    const tailwindProps = tailwindSpec?.props as SocialImageProps | undefined

    expect(tailwindProps?.pathLabel).toBe('/technologies/tailwind-css/')
  })
})

describe('isPublishedPost', () => {
  const postEntry = (publishDate: unknown) => ({
    body: '',
    filePath: 'src/content/post/example.md',
    frontmatter: { publishDate },
    id: 'example',
    slug: 'example'
  })

  test.each([
    { publishDate: '4 Sep 2026', now: '2026-09-03T23:59:59.999Z', expected: false },
    { publishDate: '4 Sep 2026', now: '2026-09-04T00:00:00.000Z', expected: true },
    { publishDate: '2026-09-04', now: '2026-09-03T23:59:59.999Z', expected: false },
    { publishDate: '2026-09-04', now: '2026-09-04T00:00:00.000Z', expected: true },
    { publishDate: '2026-09-04T23:30:00-05:00', now: '2026-09-05T04:29:59.999Z', expected: false },
    { publishDate: '2026-09-04T23:30:00-05:00', now: '2026-09-05T04:30:00.000Z', expected: true },
    { publishDate: new Date('2026-09-04T00:00:00.000Z'), now: '2026-09-04T00:00:00.000Z', expected: true },
    { publishDate: '2026-02-30', now: '2027-01-01T00:00:00.000Z', expected: false },
    { publishDate: undefined, now: '2027-01-01T00:00:00.000Z', expected: false }
  ])('publishes $publishDate at $now: $expected', ({ publishDate, now, expected }) => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(now))

    try {
      expect(isPublishedPost(postEntry(publishDate))).toBe(expected)
    } finally {
      vi.useRealTimers()
    }
  })
})
