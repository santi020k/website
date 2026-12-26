import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { shouldRunVisualSnapshots } from '../helpers/visual-regression'

test.describe('About page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about/')
  })

  test('should have the correct title and main heading', async ({ page }) => {
    await expect(page).toHaveTitle('About Santiago Molina — Lead Product Engineer | santi020k')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Engineer. Maker. Always curious.')
  })

  test('should identify Santiago Molina as the profile page main entity', async ({ page }) => {
    const structuredData = await page.locator('script[type="application/ld+json"]').allTextContents()
    const profileSchema = structuredData.find(schema => schema.includes('"@type":"ProfilePage"'))

    expect(profileSchema).toBeDefined()
    expect(profileSchema).toContain('"name":"Santiago Molina"')
    expect(profileSchema).toContain('"alternateName":"santi020k"')
    expect(profileSchema).toContain('"sameAs"')
  })

  test('should contain key sections', async ({ page }) => {
    await expect(
      page.locator('#main').getByText('Lead Product Engineer · Full-stack web and mobile', { exact: true })
    ).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: /What I believe about engineering/i })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: /What collaborators say about the work/i })).toBeVisible()
    await expect(page.getByRole('region', { name: 'In numbers' }).locator('[data-about-number]')).toHaveCount(3)
    await expect(page.locator('[data-about-principle]')).toHaveCount(6)
  })

  test('should have working call-to-action links', async ({ page }) => {
    const portfolioLink = page.getByRole('link', { name: /See selected work/i })
    const blogLink = page.getByRole('link', { name: /Read the blog/i })

    await expect(portfolioLink).toBeVisible()
    await expect(portfolioLink).toHaveAttribute('href', /^\/portfolio\/$/)

    await expect(blogLink).toBeVisible()
    await expect(blogLink).toHaveAttribute('href', /^\/blog\/$/)
  })

  test('chapter guide reaches each section using the keyboard', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })

    const guide = page.getByRole('navigation', { name: 'Explore this profile' })
    await expect(guide.getByRole('link')).toHaveCount(7)

    for (const name of [
      'Context',
      'The shape of the work',
      'Collaboration',
      'Principles',
      'Speaking',
      'Outside work',
      'Recommendations'
    ]) {
      const link = guide.getByRole('link', { name, exact: true })
      await expect(link).not.toHaveAttribute('target', '_blank')
      const destination = await link.evaluate((anchor: HTMLAnchorElement) => anchor.hash)
      expect(destination).toMatch(/^#about-/)

      await link.focus()
      await expect(link).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(`/about/${destination}`)
      await expect(page.locator(destination).getByRole('heading', { level: 2 })).toBeInViewport()
    }
  })

  test('principle captions lead to published writing', async ({ page, request }) => {
    const links = page.locator('#about-principles [data-about-principle]').getByRole('link')

    await expect(links).toHaveCount(6)
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', /^\/blog\/.+\/$/)

      const href = await link.evaluate((anchor: HTMLAnchorElement) => anchor.pathname)

      expect((await request.get(href)).status()).toBe(200)
      await expect(link).not.toHaveAttribute('target', '_blank')
    }
    const firstLink = links.first()
    const destination = await firstLink.evaluate((anchor: HTMLAnchorElement) => anchor.pathname)

    await firstLink.focus()
    await expect(firstLink).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(destination)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  // v6 replaces the organization carousel with the chapters band: a native horizontal scroller
  // with snap points below the pinned desktop rail. Keyboard focus must keep each chapter in view.
  test('should bring focused organization chapters into view without hiding them', async ({ page }) => {
    await page.setViewportSize({ height: 900, width: 800 })

    const band = page.locator('#about-organizations')
    const items = band.locator('[data-about-chapter]')
    await expect(items).toHaveCount(9)
    await items.first().getByRole('link').focus()
    await expect(items.first().getByRole('link')).toBeInViewport()

    const focusedLink = items.nth(7).getByRole('link')

    await focusedLink.focus()
    await expect(focusedLink).toBeInViewport({ ratio: 0.9 })
    await expect(items.first()).not.toBeInViewport()
    await expect(items.nth(7).getByRole('heading', { level: 3 })).toHaveText('X Games')
    await expect(focusedLink).toHaveAttribute('href', '/portfolio/xgames/')

    await items.nth(6).getByRole('link').focus()
    await expect(items.nth(6)).toBeInViewport({ ratio: 0.9 })

    await page.keyboard.press('ArrowRight')

    await expect(focusedLink).toBeFocused()
    await expect(items.nth(7)).toBeInViewport()
    await page.keyboard.press('ArrowLeft')
    await expect(items.nth(6).getByRole('link')).toBeFocused()
    await expect(items.nth(6)).toBeInViewport()
    await expect(items.nth(8)).not.toBeInViewport({ ratio: 0.9 })
  })

  test('a pointer opens a partially visible chapter on the first click', async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('html')).not.toHaveAttribute('data-intro', '')
    await page.evaluate(() => document.fonts.ready)
    const viewport = page.locator('[data-about-chapters-viewport]')
    const link = viewport.locator('[data-about-chapter] > a').nth(1)
    const destination = await link.getAttribute('href')
    const point = await link.evaluate(element => {
      window.scrollBy({ top: element.getBoundingClientRect().top - 140, behavior: 'instant' })
      const bounds = element.getBoundingClientRect()

      return { x: (bounds.left + innerWidth) / 2, y: bounds.top + 40, right: bounds.right }
    })

    expect(point.x).toBeLessThan(640)
    expect(point.right).toBeGreaterThan(640)
    const initialScroll = await viewport.evaluate(element => element.scrollLeft)
    await page.mouse.move(point.x, point.y)
    await page.mouse.down()
    expect(await viewport.evaluate(element => element.scrollLeft)).toBe(initialScroll)
    await page.mouse.up()
    await expect.poll(() => new URL(page.url()).pathname).toBe(destination)
  })

  test('keeps the focused organization visible when responsive page sizes change', async ({ page }) => {
    await page.setViewportSize({ height: 900, width: 800 })

    const band = page.locator('#about-organizations')
    const focusedLink = band.locator('[data-about-chapter]').nth(7).locator('a')

    await focusedLink.focus()

    for (const width of [390, 1440, 800]) {
      await page.setViewportSize({ height: 900, width })
      // Come back to the organization at this size. Focusing the element that already has focus
      // does nothing, so a link that kept focus through the resize would never be brought into
      // view; only a smooth scroll still running from the previous size could happen to show it.
      await focusedLink.blur()
      await focusedLink.focus()
      await expect(focusedLink).toBeVisible()
      await expect(focusedLink).toBeFocused()
      await expect(focusedLink).toBeInViewport()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
  })

  test('should dispose chapter progress work across page transitions', async ({ page }) => {
    const detachedStatus = await page.locator('[data-about-chapters-current]').evaluateHandle(status => status)

    await page.locator('a[href="/"]').first().click()
    await expect(page).toHaveURL('/')

    await detachedStatus.evaluate(status => {
      status.textContent = 'detached-sentinel'
    })

    await page.setViewportSize({ height: 900, width: 800 })
    // Scroll the page itself rather than send a wheel, which mobile WebKit cannot: scroll-driven
    // work listens for the scroll either way. Two frames let any surviving listener run.
    await page.evaluate(
      () =>
        new Promise<void>(resolve => {
          window.scrollBy({ behavior: 'instant', top: 2400 })
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve()
            })
          })
        })
    )

    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
    expect(await detachedStatus.evaluate(status => status.textContent)).toBe('detached-sentinel')
  })

  test('should pass accessibility audit', async ({ page }) => {
    // v6 reveals copy, covers and the chapters band with scroll-scrubbed motion that the shared
    // animation wait cannot settle, so the audit measures the settled page under reduced motion.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    await expect(page.locator('body')).toBeVisible()
    await expectNoUnexpectedAccessibilityViolations(page)
  })

  for (const width of [390, 1440]) {
    for (const theme of ['light', 'dark']) {
      test(`keeps the profile usable at ${width}px in ${theme} mode`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.addInitScript(selectedTheme => {
          localStorage.setItem('theme', selectedTheme)
        }, theme)
        await page.reload()
        await expect(page.locator('html')).toHaveAttribute('data-theme', `santi020k-${theme}`)

        const portrait = page.getByRole('img', { name: 'Santiago Molina smiling and holding his baby son.' })
        await expect(portrait).toBeVisible()
        // The family portrait is lazy and sits below the fold on wide screens, so bring it near.
        await portrait.scrollIntoViewIfNeeded()
        const portraitLoaded = () =>
          portrait.evaluate(image => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0)

        await expect.poll(portraitLoaded).toBe(true)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
        await expect(page.locator('[data-testimonial]')).toHaveCount(4)
        await expectNoUnexpectedAccessibilityViolations(page)

        const resumeLink = page.getByRole('main').getByRole('link', { name: 'View resume', exact: true })
        await resumeLink.focus()
        await page.keyboard.press('Enter')
        await expect(page).toHaveURL('/resume/')
        await page.goBack()
        await expect(page.getByRole('heading', { level: 1 })).toContainText('Engineer. Maker. Always curious.')
      })
    }
  }

  if (shouldRunVisualSnapshots) {
    test('should match visual snapshot', async ({ page }) => {
      // The entrance motion renders at rest, so the capture never lands mid-rise.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.reload()
      await expect(page).toHaveScreenshot('about-page.png')
    })
  }
})
