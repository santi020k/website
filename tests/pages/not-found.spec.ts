import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { waitForImages } from '../helpers/rendering'
import { shouldRunVisualSnapshots } from '../helpers/visual-regression'

test.describe('404 page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/this-page-does-not-exist/', { waitUntil: 'domcontentloaded' })
  })

  test('should return a 404 status code', async ({ request }) => {
    const response = await request.get('/this-page-does-not-exist/')
    expect(response.status()).toBe(404)
  })

  test('should show the 404 heading', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('404 Page not found.')
    await expect(page.locator('[data-mono-stage-copy]')).toContainText('This page drifted out of orbit.')
  })

  test('should expose the error section through its heading', async ({ page }) => {
    const errorSection = page.locator('section[aria-labelledby="error-heading"]')

    await expect(errorSection).toBeVisible()
    await expect(errorSection.getByRole('heading', { level: 1 })).toHaveAttribute('id', 'error-heading')
  })

  test('Zero illustrates the error without replacing its accessible or printed number', async ({ page }) => {
    const heading = page.getByRole('heading', { name: '404 Page not found.', level: 1, exact: true })
    const number = heading.locator(':scope > [data-ui-split-text]')
    const artwork = page.locator('[data-not-found-number]')
    const portrait = artwork.locator('img:visible')

    await expect(heading).toBeVisible()
    await expect(portrait).toBeVisible()
    await expect(portrait).toHaveAttribute('alt', '')
    await waitForImages(portrait)
    await expect(number).toBeHidden()

    await page.emulateMedia({ media: 'print' })
    await expect(artwork).toBeHidden()
    await expect(number).toBeVisible()
    await expect(number).toHaveText('404')
  })

  test('Zero follows the selected theme even when it differs from the system', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    const artwork = page.locator('[data-not-found-number] img:visible')
    const toggle = page.locator('[data-theme-toggle-btn]')

    await expect(artwork).toHaveAttribute('src', /404-light/u)
    await toggle.click()
    await expect(artwork).toHaveAttribute('src', /404-dark/u)
    await expect(artwork).toHaveAttribute('alt', '')
    await waitForImages(artwork)

    await page.goto('/es/404/')
    await expect(artwork).toHaveAttribute('src', /404-dark/u)
    await toggle.click()
    await expect(artwork).toHaveAttribute('src', /404-light/u)
    await waitForImages(artwork)
  })

  test('loose dots gather into the number, then give way to Zero', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/404/')

    const number = page.locator('[data-not-found-number]')
    const dots = number.locator('[data-not-found-dots]')
    const portrait = number.locator('img:visible')

    await number.scrollIntoViewIfNeeded()
    await expect(dots).toHaveAttribute('data-dots', /.+/u)
    await expect(number).toHaveAttribute('data-state', 'settled')
    await expect(dots).toBeHidden()
    await expect(portrait).toHaveCSS('opacity', '1')
  })

  test('Zero arrives on his own when the dots cannot run', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.route('**/*.js', route => route.abort())
    await page.goto('/404/')

    const portrait = page.locator('[data-not-found-number] img:visible')

    await expect(portrait).toHaveCSS('opacity', '1')
    await expect(page.locator('[data-not-found-dots]')).toBeHidden()
  })

  test('Zero stands there at once when motion is paused', async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('lumen-motion', 'paused'))
    await page.goto('/404/')
    await expect(page.locator('html')).toHaveAttribute('data-ui-motion', 'reduce')
    await expect(page.locator('[data-not-found-number]')).toHaveAttribute('data-state', 'settled')
    await expect(page.locator('[data-not-found-number] img:visible')).toHaveCSS('opacity', '1')
    await expect(page.locator('[data-not-found-dots]')).toBeHidden()
  })

  test('should provide navigation links back to key pages', async ({ page }) => {
    const homeLink = page.getByRole('link', { name: /Back home/i })
    await expect(homeLink).toBeVisible()
    await expect(homeLink).toHaveAttribute('href', /^\/$/)

    const portfolioLink = page.getByRole('link', { name: 'Portfolio' })
    await expect(portfolioLink.first()).toBeVisible()

    const blogLink = page.getByRole('link', { name: 'Blog' })
    await expect(blogLink.first()).toBeVisible()
  })

  test('content stays still without a reduced-motion preference', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.reload()
    const recovery = page.getByRole('navigation', { name: 'Try these instead', exact: true })

    await expect(recovery).toBeVisible()
    const loops = await page
      .locator('main')
      .evaluate(
        element =>
          element
            .getAnimations({ subtree: true })
            .filter(animation => animation.effect?.getTiming().iterations === Number.POSITIVE_INFINITY).length
      )

    expect(loops).toBe(0)
  })

  test('recovery descriptions activate their named destination links', async ({ page }) => {
    for (const [title, path] of [
      ['Portfolio', '/portfolio/'],
      ['Blog', '/blog/'],
      ['About', '/about/']
    ] as const) {
      await page.goto('/this-page-does-not-exist/')
      const suggestions = page.getByRole('navigation', { name: 'Try these instead', exact: true })
      const link = suggestions.getByRole('link', { name: new RegExp(`^${title} `, 'u') })
      await expect(link).toHaveAttribute('href', path)
      await link.locator('[data-contact-row-kicker]').click()
      await expect(page).toHaveURL(path)
    }
  })

  test('recovery copy keeps whole words at 320px with enlarged text', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
    })
    await page.evaluate(() => document.fonts.ready)
    const suggestions = page.getByRole('navigation', { name: 'Try these instead', exact: true })
    const brokenWords = await suggestions.evaluate(element => {
      const broken: string[] = []
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) {
        const node = walker.currentNode
        for (const match of (node.textContent ?? '').matchAll(/\S+/gu)) {
          const range = document.createRange()
          range.setStart(node, match.index)
          range.setEnd(node, match.index + match[0].length)
          if (range.getClientRects().length > 1) broken.push(match[0])
        }
      }
      return broken
    })
    expect(brokenWords).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })

  test('should pass accessibility audit', async ({ page }) => {
    // The footer rises and settles as it is scrolled to; reduced motion audits it at rest.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    await expect(page.locator('body')).toBeVisible()
    await expectNoUnexpectedAccessibilityViolations(page)
  })

  if (shouldRunVisualSnapshots) {
    test('should match visual snapshot', async ({ page }) => {
      // The entrance motion renders at rest, so the capture never lands mid-rise.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.reload()
      await waitForImages(page.locator('[data-not-found-number] img:visible'))
      await expect(page).toHaveScreenshot('not-found-page.png')
    })
  }
})

// Astro preview serves these files directly; Cloudflare deployment smoke checks
// verify that missing Spanish paths select the localized directory fallback.
for (const route of ['/es/404/', '/es/404.html']) {
  test(`Spanish recovery document preserves its locale at ${route}`, async ({ page }) => {
    await page.goto(route)

    await expect(page.locator('html')).toHaveAttribute('lang', 'es-419')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('404 Página no encontrada.')
    await expect(page.locator('[data-mono-stage-copy]')).toContainText('Esta página se salió de órbita.')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/u)
    await expect(page.getByRole('link', { name: 'Volver al inicio', exact: true })).toHaveAttribute('href', '/es/')

    const suggestions = page.getByRole('navigation', { name: 'Prueba estas opciones', exact: true })

    for (const destination of ['portfolio', 'blog', 'about']) {
      await expect(suggestions.locator(`a[href="/es/${destination}/"]`)).toBeVisible()
    }
  })
}
