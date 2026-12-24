import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { waitForFonts } from '../helpers/rendering'

// V5 kept its santi020k-prefixed theme names; earlier eras use plain light/dark.
const themeName = (id: string, theme: 'light' | 'dark') => (id === 'v5' ? `santi020k-${theme}` : theme)

for (const theme of ['light', 'dark']) {
  test(`history works on desktop and mobile in ${theme} mode`, async ({ page }) => {
    await page.addInitScript(value => {
      localStorage.setItem('theme', value)
    }, theme)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/history/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('A website, over time.')
    await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute('content', /noindex/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://santi020k.com/history/')
    const eras = page
      .getByRole('list', { name: 'Website design eras, newest first' })
      .locator(':scope > [data-history-era]')
    await expect(eras).toHaveCount(6)
    await expect(eras.first()).toHaveAttribute('id', 'v6')
    await expect(page.locator('#v4')).toContainText('Release 4.0.0')
    await expect(page.locator('#v5')).toContainText('Release 5.3.0')
    await expect(page.locator('#v6')).toContainText('Release 6.0.0')
    await expect(page.locator('#v6')).toContainText('Current chapter')
    await expect(page.locator('#v5')).toContainText('Preserved chapter')
    await expect(page.locator('#v6 [data-history-era-action]')).toHaveAttribute('href', '/')
    const firstCaptures = page.locator('#v6 [data-history-era-captures] img')
    await expect(firstCaptures).toHaveCount(2)
    await firstCaptures.first().scrollIntoViewIfNeeded()
    await firstCaptures.evaluateAll(async images => {
      await Promise.all(
        images.map(image =>
          image instanceof HTMLImageElement ? image.decode() : Promise.reject(new Error('Expected an image'))
        )
      )
    })
    const chapters = page.getByRole('navigation', { name: 'Jump to a design era' })
    await expect(chapters.getByRole('link')).toHaveCount(6)
    for (const id of ['v1', 'v2', 'v3', 'v4', 'v5', 'v6']) {
      await expect(chapters.locator(`a[href="#${id}"]`)).toHaveCount(1)
    }
    await expect(chapters.locator('a[data-current]')).toHaveAttribute('href', '#v6')
    for (const width of [320, 375, 390, 639, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      await page.evaluate(async () => {
        window.scrollTo({ top: 0, behavior: 'instant' })
        await new Promise<void>(resolve =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              resolve()
            })
          )
        )
      })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      const headerBottom = await page
        .locator('[data-header-frame]')
        .evaluate(element => element.getBoundingClientRect().bottom)
      const title = await page.getByRole('heading', { level: 1 }).evaluate(element => {
        const { left, right, top } = element.getBoundingClientRect()
        return { left, right, top }
      })
      // The stage title opens below the header and stays inside the viewport at every width.
      expect(title.top).toBeGreaterThanOrEqual(headerBottom - 1)
      expect(title.left).toBeGreaterThanOrEqual(0)
      expect(title.right).toBeLessThanOrEqual(width)

      await expectNoUnexpectedAccessibilityViolations(page)
    }
    const secondChapter = chapters.locator('a[href="#v2"]')
    await secondChapter.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/history\/#v2$/)
    await expect(page.locator('#v2')).toBeInViewport()
    const openArchive = page.getByRole('link', { name: 'Open V1', exact: true })
    await openArchive.focus()
    await expect(openArchive).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/v1\/$/)
    await expect(page.getByRole('complementary', { name: 'Website archive' })).toBeVisible()
    await page.getByRole('link', { name: 'Website history', exact: true }).click()
    await expect(page).toHaveURL(/\/history\/$/)
  })
}

test('phone widths use touch-sized chapter links and a stacked current exhibit', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/history/')

  const chapters = page.getByRole('navigation', { name: 'Jump to a design era' })
  await expect(chapters.getByRole('link')).toHaveCount(6)
  const chapterLinks = await chapters.getByRole('link').evaluateAll(links =>
    links.map(link => {
      const { height, left, right, top } = link.getBoundingClientRect()

      return { height, left, right, top }
    })
  )

  expect(chapterLinks).toHaveLength(6)
  // The links wrap in reading order: each one follows the last on its row or starts the next row.
  expect(
    chapterLinks.slice(1).every((link, index) => {
      const previous = chapterLinks[index]

      return previous && (link.left >= previous.right || link.top >= previous.top + previous.height - 1)
    })
  ).toBe(true)
  expect(chapterLinks.every(link => link.left >= 0 && link.right <= 390)).toBe(true)
  // A phone's scale leaves fractions of a pixel in the measured height.
  expect(chapterLinks.every(link => Math.round(link.height) >= 44)).toBe(true)

  const exhibit = page.locator('#v6 [data-history-era-captures]')
  const desktopBottom = await exhibit
    .locator('[data-history-capture="desktop"]')
    .evaluate(figure => figure.getBoundingClientRect().bottom)
  const mobileTop = await exhibit
    .locator('[data-history-capture="mobile"]')
    .evaluate(figure => figure.getBoundingClientRect().top)
  // Fractional document coordinates can subtract to just below a whole CSS pixel.
  expect(Math.round(mobileTop - desktopBottom)).toBeGreaterThanOrEqual(24)

  const actionHeight = await page
    .locator('#v6 [data-history-era-action]')
    .evaluate(action => action.getBoundingClientRect().height)
  expect(actionHeight).toBeGreaterThanOrEqual(44)
})

test.describe('History chapters without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 900 } })

  for (const theme of ['light', 'dark'] as const) {
    test(`complete words and archive links survive enlarged text in ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await page.goto('/history/')
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '200%'
      })
      await waitForFonts(page)
      const broken = await page
        .locator(
          '[data-stage-index], [data-history-era] h2, [data-history-era-captures] figcaption, [data-history-note-copy]'
        )
        .evaluateAll(elements => {
          const failures: string[] = []
          for (const element of elements) {
            const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
            let node = walker.nextNode()
            while (node) {
              for (const match of (node.textContent ?? '').matchAll(/[A-Za-z0-9]+/gu)) {
                const range = document.createRange()
                range.setStart(node, match.index)
                range.setEnd(node, match.index + match[0].length)
                const boxes = [...range.getClientRects()].filter(rect => rect.width > 0)
                const wraps = new Set(boxes.map(rect => Math.round(rect.y))).size > 1
                const overflows = boxes.some(rect => rect.left < 0 || rect.right > innerWidth)
                if (wraps || overflows) failures.push(match[0])
              }
              node = walker.nextNode()
            }
          }
          return failures
        })
      expect(broken, 'Chapter shortcuts, copy and capture captions keep complete words').toEqual([])
      await expect(page.locator('[data-history-era]').getByRole('heading', { level: 2 })).toHaveCount(6)
      const archive = page.getByRole('link', { name: 'Open V3', exact: true })
      await archive.focus()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/\/v3\/$/)
      await expect(page.getByRole('complementary', { name: 'Website archive' })).toBeVisible()
    })
  }
})

for (const id of ['v1', 'v2', 'v3', 'v4', 'v5']) {
  test(`${id} keeps navigation, assets, storage and robots scoped`, async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('theme', 'dark')
    })
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    await page.goto(`/${id}/`)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow')
    await expect(page.locator('html')).toHaveAttribute('data-theme', themeName(id, 'light'))
    await expect(page.locator('a[href="/blog/"]')).toHaveCount(0)
    await expect(page.locator('a[href="/history/"]')).toHaveAttribute('data-astro-reload', '')
    await expect(page.locator('link[rel="manifest"]')).toHaveCount(0)
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].map(async image => {
          image.loading = 'eager'
          await image.decode()
        })
      )
    })
    expect(
      await page
        .locator('img')
        .evaluateAll(images => images.every(image => image instanceof HTMLImageElement && image.naturalWidth > 0))
    ).toBe(true)
    await page.locator(`a[href="/${id}/portfolio/"]:visible`).first().click()
    await expect(page).toHaveURL(new RegExp(`/${id}/portfolio/$`))
    await expect(page.getByRole('complementary', { name: 'Website archive' })).toBeVisible()
    await page.getByRole('link', { name: 'View current page', exact: true }).click()
    await expect(page).toHaveURL(/\/portfolio\/$/)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'santi020k-dark')
  })
}

for (const id of ['v4', 'v5'] as const) {
  test(`${id} production wordmark leaves the archive with a full document load`, async ({ page }) => {
    const errors: string[] = []

    page.on('pageerror', error => {
      errors.push(error.message)
    })
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    await page.goto(`/${id}/`)
    await page.evaluate(storageKey => {
      localStorage.setItem(storageKey, 'light')
      localStorage.setItem('theme', 'dark')
    }, `website-${id}-theme`)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', themeName(id, 'light'))
    const wordmark = page.locator('footer .maker-footer-wordmark')

    await expect(wordmark).toHaveAttribute('href', 'https://santi020k.com')
    await expect(wordmark).toHaveAttribute('data-astro-reload', '')
    // Same-origin only in production; keep the published path and move just its origin to the preview.
    await wordmark.evaluate((element, archive) => {
      if (!(element instanceof HTMLAnchorElement)) throw new Error('Expected the footer wordmark link')

      const published = new URL(element.href)

      element.href = `${location.origin}${published.pathname}${published.search}${published.hash}`
      Reflect.set(window, 'websiteArchiveDocument', archive)
    }, id)
    await wordmark.click()
    await expect(page).toHaveURL('/')
    expect(
      await page.evaluate(() => 'websiteArchiveDocument' in window),
      'A full load discards the archive document'
    ).toBe(false)
    await expect(page.locator('.website-archive-banner')).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'santi020k-dark')
    expect(
      await page.evaluate(
        storageKey => [localStorage.getItem('theme'), localStorage.getItem(storageKey)],
        `website-${id}-theme`
      )
    ).toEqual(['dark', 'light'])
    expect(errors).toEqual([])
  })
}

test('archive newsletter cannot submit', async ({ page }) => {
  await page.goto('/v3/newsletter/')
  for (const form of await page.locator('form').all()) {
    await expect(form).toHaveAttribute('inert', '')
    await expect(form).not.toHaveAttribute('action', /https?:/)
  }
})

for (const id of ['v2', 'v3', 'v4', 'v5']) {
  test(`${id} search results open within the archive`, async ({ page }) => {
    await page.goto(`/${id}/`)
    await page.locator('[data-site-search-trigger]').click()
    await page.locator('#site-search-input').fill('astro')
    const result = page.locator('#site-search-results a').first()
    await expect(result).toHaveAttribute('href', new RegExp(`^/${id}/`))
    await result.click()
    await expect(page).toHaveURL(new RegExp(`/${id}/`))
    await expect(page.getByRole('complementary', { name: 'Website archive' })).toBeVisible()
  })
}

test('v1 portfolio tabs support keyboard selection', async ({ page }) => {
  await page.goto('/v1/portfolio/')
  const tabs = page.getByRole('tab')
  await tabs.first().focus()
  await page.keyboard.press('ArrowRight')
  await expect(tabs.nth(1)).toBeFocused()
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('tabpanel')).toHaveCount(1)
  await page.keyboard.press('Home')
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
})

for (const id of ['v1', 'v2', 'v3', 'v4', 'v5']) {
  test(`${id} supports mobile dark navigation`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
    await page.goto(`/${id}/`)
    await expect(page.locator('html')).toHaveAttribute('data-theme', themeName(id, 'dark'))
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const toggle = page.locator(id === 'v1' ? '#toggle-nav-menu-mobile' : '[data-mobile-nav-toggle]')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    // V5 also links its own history page in the footer; the archive notice owns the exit.
    await expect(
      page
        .getByRole('navigation', { name: 'Leave this archive' })
        .getByRole('link', { name: 'Website history', exact: true })
    ).toBeVisible()
  })
}

// Error and offline documents have no current counterpart; their notice leads home.
for (const path of [
  '/v1/404.html',
  '/v2/404.html',
  '/v3/404.html',
  '/v4/404.html',
  '/v5/404.html',
  '/v2/offline/',
  '/v3/offline/',
  '/v4/offline/',
  '/v5/offline/'
]) {
  test(`${path} archive notice leads to the current homepage`, async ({ page }) => {
    await page.goto(path)
    const notice = page.getByRole('complementary', { name: 'Website archive' })
    const home = notice.getByRole('link', { name: 'Current homepage', exact: true })
    await expect(home).toHaveAttribute('href', '/')
    await expect(home).toHaveAttribute('data-astro-reload', '')
    await expect(notice.getByRole('link', { name: 'View current page', exact: true })).toHaveCount(0)
  })
}
