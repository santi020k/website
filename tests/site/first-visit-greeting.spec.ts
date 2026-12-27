import { expect, type Page, test } from '@playwright/test'

// Automated browsers skip the greeting (layouts/Base.astro). These tests present the
// browser as a visitor's so the greeting can play, with motion allowed.
const asVisitor = async (page: Page) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { configurable: true, get: () => false })
  })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
}

type GreetingWatch = Window & { greetedAgain?: boolean; greeting?: string[] }

/** Records what the greeting does from the first moment, so a slow machine can read it afterwards. */
const recordGreeting = async (page: Page) => {
  await page.addInitScript(() => {
    const steps: string[] = []

    ;(window as GreetingWatch).greeting = steps
    new MutationObserver(() => {
      const step = document.documentElement.dataset.intro

      if (step === undefined) return

      const covered = document.querySelector('[data-preloader]')?.checkVisibility() ?? false

      steps.push(step === 'lift' && covered ? 'lifts from the page' : step)
    }).observe(document, { attributeFilter: ['data-intro'], attributes: true, subtree: true })
  })
}

const greetingSteps = (page: Page) => page.evaluate(() => (window as GreetingWatch).greeting ?? [])

// The router keeps one document (and window) for the whole visit, so this records any
// greeting after it. Swaps replace the root's attributes, so the record lives on window.
const watchForGreeting = async (page: Page) => {
  await page.evaluate(() => {
    const root = document.documentElement
    const watch = window as GreetingWatch

    watch.greetedAgain = false
    new MutationObserver(() => {
      if (root.hasAttribute('data-intro')) watch.greetedAgain = true
    }).observe(root, { attributeFilter: ['data-intro'], attributes: true })
  })
}

const day = 24 * 60 * 60 * 1000

const greetedAgain = (page: Page) => page.evaluate(() => (window as GreetingWatch).greetedAgain)

const awaitPageLoad = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>(resolve => {
        document.addEventListener(
          'astro:page-load',
          () => {
            resolve()
          },
          { once: true }
        )
      })
  )

test.describe('the first-visit greeting', () => {
  test('greets once on whichever page the visit opens', async ({ page }) => {
    await asVisitor(page)
    // The greeting can lift before the load event once the page is ready, so watch from the start.
    await page.goto('/blog/', { waitUntil: 'commit' })

    const root = page.locator('html')
    const preloader = page.locator('[data-preloader]')

    await expect(root).toHaveAttribute('data-intro')
    await expect(preloader).toBeVisible()
    await expect(root).not.toHaveAttribute('data-intro', { timeout: 4000 })
    await expect(preloader).toBeHidden()
    await page.waitForLoadState('load')

    // Moving through the site never greets again, home included.
    await watchForGreeting(page)

    const loaded = awaitPageLoad(page)

    await page.locator('.site-header-brand').click()
    await loaded
    await expect(page).toHaveURL(/\/$/u)
    await expect(page.locator('[data-home-hero]')).toBeVisible()
    await expect(preloader).toBeHidden()
    expect(await greetedAgain(page)).toBe(false)

    // Nor does reloading within the same visit.
    await page.reload()
    await expect(root).not.toHaveAttribute('data-intro')
    await expect(preloader).toBeHidden()
  })

  test('greets a first visit on every kind of page, then uncovers it', async ({ browser, page: index }) => {
    // One of each layout: stages with and without an opening, archives, an article, a case
    // study, and a Spanish page.
    await index.goto('/blog/')

    const article = (await index.locator('a[data-blog-row]').first().getAttribute('href')) ?? ''

    expect(article).toMatch(/^\/blog\/[^/]+\/$/u)
    await index.goto('/work/')

    const caseStudy = (await index.locator('a[data-work-row]').first().getAttribute('href')) ?? ''

    expect(caseStudy).toMatch(/^\/portfolio\/[^/]+\/$/u)

    const paths = [
      '/',
      '/about/',
      '/work/',
      '/projects/',
      '/blog/',
      '/travel/',
      '/technologies/',
      '/uses/',
      '/es/',
      article,
      caseStudy
    ]

    for (const path of paths) {
      const context = await browser.newContext()
      const page = await context.newPage()

      await asVisitor(page)
      await recordGreeting(page)
      await page.goto(path, { waitUntil: 'domcontentloaded' })

      await expect.poll(() => greetingSteps(page), path).toEqual(['', 'lifts from the page'])
      await expect(page.locator('html'), path).not.toHaveAttribute('data-intro', { timeout: 4500 })
      await expect(page.locator('[data-preloader]'), path).toBeHidden()
      await context.close()
    }
  })

  test('does not greet a returning visitor within 30 days', async ({ page }) => {
    await asVisitor(page)
    await page.addInitScript(
      greetedAt => {
        localStorage.setItem('santi020k:intro', String(greetedAt))
      },
      Date.now() - 10 * day
    )
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    // A greeting would still be showing at this point, so read the state once, without retries.
    expect(await page.locator('html').getAttribute('data-intro')).toBeNull()
  })

  test('greets a returning visitor again after 30 days', async ({ page }) => {
    await asVisitor(page)
    await recordGreeting(page)
    await page.addInitScript(
      greetedAt => {
        localStorage.setItem('santi020k:intro', String(greetedAt))
      },
      Date.now() - 31 * day
    )
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    // The greeting can end before a slow machine looks, so read the record instead of the page.
    await expect.poll(async () => (await greetingSteps(page)).length).toBeGreaterThan(0)
  })

  test('lifts at once when the visitor clicks or presses a key', async ({ page }) => {
    await asVisitor(page)
    await recordGreeting(page)
    // With the page's timers stopped, the greeting never ends by itself: only the key can lift it.
    await page.clock.install()
    await page.clock.pauseAt(Date.now() + day)
    await page.goto('/', { waitUntil: 'domcontentloaded' })

    const root = page.locator('html')

    await expect(root).toHaveAttribute('data-intro', '')
    await page.keyboard.press('Tab')
    await expect.poll(async () => (await greetingSteps(page)).at(-1)).toBe('lifts from the page')
    await expect(root).not.toHaveAttribute('data-intro', { timeout: 3000 })
  })

  test('lets the home opening start as the panel lifts', async ({ page }) => {
    await asVisitor(page)
    await page.goto('/', { waitUntil: 'commit' })

    const root = page.locator('html')
    const letter = page.locator('[data-mono-hero-line] > span').first()
    const offset = () => letter.evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m42)

    await expect(root).toHaveAttribute('data-intro', '')
    await expect(letter).toHaveCSS('animation-play-state', 'paused')

    // The name waits below its line while the panel covers it, then rises into place.
    expect(await offset()).toBeGreaterThan(0)
    await expect(root).not.toHaveAttribute('data-intro', { timeout: 4000 })
    await expect.poll(offset, { timeout: 4000 }).toBe(0)
  })

  test('stays away with reduced motion', async ({ page }) => {
    await asVisitor(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/about/')

    await expect(page.locator('html')).not.toHaveAttribute('data-intro')
    await expect(page.locator('[data-preloader]')).toBeHidden()
  })

  test('stays away in automated browsers', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')

    await expect(page.locator('html')).not.toHaveAttribute('data-intro')
    await expect(page.locator('[data-preloader]')).toBeHidden()
  })
})

test.describe('navigation warm-up', () => {
  test('prefetches the primary pages while idle', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })

    // Cloudflare refuses speculative link requests even when direct navigation succeeds.
    const speculative: string[] = []
    const requestedPages: string[] = []

    page.on('request', request => {
      const { pathname } = new URL(request.url())

      if (!request.isNavigationRequest() && pathname.endsWith('/')) {
        requestedPages.push(pathname)
        if (request.headers()['sec-purpose'] || request.resourceType() !== 'fetch') speculative.push(pathname)
      }
    })
    await page.goto('/blog/')

    const primaryPages = ['/', '/about/', '/work/', '/projects/', '/work-with-me/']
    const prefetched = () => [...requestedPages]

    // Every primary page except the current one, each once. Travel carries the world map and waits
    // for a hover or focus, so it isn't requested here.
    await expect.poll(prefetched).toEqual(expect.arrayContaining(primaryPages))
    expect(prefetched()).toHaveLength(primaryPages.length)
    expect(speculative).toEqual([])
  })
})
