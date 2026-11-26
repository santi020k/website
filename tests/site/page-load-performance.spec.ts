import { expect, type Page, test } from '@playwright/test'

// The studio motion engine (GSAP, SplitText, Lenis). Holding it back keeps the page in the
// boot script's `pending` state, as on a slow phone while the engine is still downloading.
const engine = /\/_astro\/mono-motion\.[\w-]+\.js$/u

const holdEngine = async (page: Page) => {
  await page.route(engine, route => route.abort())
}

const openingState = (page: Page, selector: string) =>
  page.evaluate(
    target => ({
      motion: document.documentElement.dataset.motion,
      opacity: Number(getComputedStyle(document.querySelector(target) ?? document.body).opacity)
    }),
    selector
  )

test.describe('largest text paints before the motion engine', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await holdEngine(page)
  })

  for (const { route, selector } of [
    { route: '/blog/', selector: '[data-mono-stage-title]' },
    { route: '/projects/', selector: '[data-mono-stage-copy] > p' },
    { route: '/blog/playwright-accessibility-checks-that-teams-keep-running/', selector: '[data-mono-stage-title]' },
    { route: '/work/', selector: '#work-heading' },
    { route: '/work/', selector: '[data-work-stage-summary] > p' }
  ]) {
    test(`${selector} on ${route} shows on phones while the engine is pending`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(route, { waitUntil: 'domcontentloaded' })

      const state = await openingState(page, selector)

      expect(state.motion).toBe('pending')
      expect(state.opacity).toBeGreaterThan(0)
    })
  }

  test('the desktop stage keeps its title hidden for the letter-by-letter opening', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/blog/', { waitUntil: 'domcontentloaded' })

    expect(await openingState(page, '[data-mono-stage-title]')).toEqual({ motion: 'pending', opacity: 0 })
  })

  test('a page without the engine keeps its stage at rest', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/offline/', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('[data-mono-stage-title]')).toHaveCount(1)

    const animated = await page.evaluate(() =>
      [...document.querySelectorAll('[data-mono-stage-title]')].some(
        title => getComputedStyle(title).animationName === 'mono-copy-rise'
      )
    )

    expect(animated).toBe(false)
  })
})

test('a glyph no shipped font has does not download a full Montserrat face', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('[data-marquee-star]').first()).toHaveText('✦')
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

test('primary pages are prefetched only after the page has loaded', async ({ page }) => {
  await page.goto('/blog/')

  // A prefetch appears in the resource timeline once its response has arrived.
  const timing = () =>
    page.evaluate(() => {
      const navigation = performance
        .getEntriesByType('navigation')
        .find((entry): entry is PerformanceNavigationTiming => entry instanceof PerformanceNavigationTiming)
      const prefetched = new Set(
        [...document.querySelectorAll<HTMLLinkElement>('head link[rel="prefetch"]')].map(link => link.href)
      )

      return {
        loaded: navigation?.loadEventStart ?? Number.POSITIVE_INFINITY,
        starts: performance
          .getEntriesByType('resource')
          .filter(entry => prefetched.has(entry.name))
          .map(entry => entry.startTime)
      }
    })

  await expect.poll(async () => (await timing()).starts.length).toBeGreaterThan(0)

  const { loaded, starts } = await timing()

  for (const start of starts) expect(start).toBeGreaterThanOrEqual(loaded)
})
