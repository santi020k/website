import { expect, type Page, test } from '@playwright/test'

// Page openings run in CSS (src/styles/partials/openings.css). On phones the largest text rises
// whole from a faint start, so Chrome counts it as painted with the first frame; on desktop
// stage titles rise letter by letter through Lumen's SplitText.
const openingState = (page: Page, selector: string) =>
  page.evaluate(target => {
    const element = document.querySelector(target)

    const style = getComputedStyle(element ?? document.body)

    // The declared animation, which outlives the finished animation itself on a slow runner.
    return { animation: style.animationName, opacity: Number(style.opacity) }
  }, selector)

test.describe('largest text paints with the first frame', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
  })

  for (const { route, selector } of [
    { route: '/blog/', selector: '[data-mono-stage-title]' },
    { route: '/projects/', selector: '[data-mono-stage-copy] > p' },
    { route: '/blog/playwright-accessibility-checks-that-teams-keep-running/', selector: '[data-mono-stage-title]' },
    { route: '/work/', selector: '#work-heading' },
    { route: '/work/', selector: '[data-mono-stage-copy] > p' }
  ]) {
    test(`${selector} on ${route} rises whole and visible on phones`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(route, { waitUntil: 'domcontentloaded' })

      const state = await openingState(page, selector)

      expect(state.animation).toBe('mono-copy-rise')
      expect(state.opacity).toBeGreaterThan(0)
    })
  }

  test('the desktop stage raises its title letter by letter', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/blog/', { waitUntil: 'domcontentloaded' })

    const letters = page.locator('[data-mono-stage-title] [data-ui-split-text]').first()

    await expect(letters).toHaveAttribute('data-trigger', 'load')
    expect(await openingState(page, '[data-mono-stage-title]')).toEqual({ animation: 'none', opacity: 1 })
  })

  test('the offline page keeps its stage at rest', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/offline/', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('[data-mono-stage-title]')).toHaveCount(1)

    const animated = await page.evaluate(() =>
      [...document.querySelectorAll('[data-mono-stage] *')].some(element => element.getAnimations().length > 0)
    )

    expect(animated).toBe(false)
  })
})

test('a glyph no shipped font has does not download a full Montserrat face', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-mono-marquee] .ui-marquee__separator').first()).toHaveText('✦')
  await page.evaluate(() => document.fonts.ready)

  const fonts = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map(entry => new URL(entry.name).pathname)
      .filter(path => path.endsWith('.woff2'))
  )

  // Only the scoped faces in base.css load: the Inter subset, never an unscoped full face.
  expect(fonts).not.toContainEqual(expect.stringMatching(/\/montserrat-(?:italic-)?variable\.[\w-]+\.woff2$/u))
})

test('the outcome arrow needs no fallback web font', async ({ page }) => {
  await page.goto('/portfolio/smith-commerce/')
  await expect(page.locator('[data-outcome-previous]')).toHaveText('35 →')
  await page.evaluate(() => document.fonts.ready)

  const fonts = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name))

  expect(fonts).not.toContainEqual(expect.stringMatching(/\/montserrat-.*\.woff2$/u))
})

test('an arrow in running text loads the small symbol face instead of Montserrat', async ({ page }) => {
  await page.goto('/portfolio/')
  await expect(page.getByRole('main').getByText('→').first()).toBeAttached()
  await page.evaluate(() => document.fonts.ready)

  const fonts = () => page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name))

  await expect.poll(fonts).toContainEqual(expect.stringMatching(/\/inter-symbols-[^/]*\.woff2$/u))
  expect(await fonts()).not.toContainEqual(expect.stringMatching(/\/montserrat-.*\.woff2$/u))
})

test('archived project marks load near the size they are drawn at', async ({ page }) => {
  await page.goto('/projects/')

  const marks = page.locator('img[data-archive-mark]')

  await expect(marks).not.toHaveCount(0)

  const attributes = await marks.evaluateAll(all =>
    all.map(mark => `${mark.getAttribute('width')} ${mark.getAttribute('srcset')}`)
  )

  for (const mark of attributes) expect(mark).toMatch(/^56 .* 2x/u)
})

test('primary pages are prefetched only after the page has loaded and painted', async ({ page }) => {
  await page.goto('/blog/')
  // The world map makes Travel the heaviest page, so it waits for a hover or focus.
  await expect(page.locator('a[data-warm-prefetch][href="/travel/"]')).toHaveCount(0)

  // A prefetch appears in the resource timeline once its response has arrived. The header's
  // warmed links name the primary pages: Astro fetches them with <link rel="prefetch"> where the
  // engine supports it and with a low-priority fetch in WebKit, which has no link prefetch.
  const timing = () =>
    page.evaluate(() => {
      const navigation = performance
        .getEntriesByType('navigation')
        .find((entry): entry is PerformanceNavigationTiming => entry instanceof PerformanceNavigationTiming)
      const prefetched = new Set(
        [...document.querySelectorAll<HTMLAnchorElement>('a[data-warm-prefetch]')].map(link => link.href)
      )

      return {
        loaded: navigation?.loadEventStart ?? Number.POSITIVE_INFINITY,
        painted: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0,
        starts: performance
          .getEntriesByType('resource')
          .filter(entry => prefetched.has(entry.name))
          .map(entry => entry.startTime)
      }
    })

  await expect.poll(async () => (await timing()).starts.length).toBeGreaterThan(0)

  const { loaded, painted, starts } = await timing()

  for (const start of starts) expect(start).toBeGreaterThanOrEqual(Math.max(loaded, painted))
})
