import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { requireValue } from '../helpers/assertions'
import { highlight } from '../helpers/touch'

const LATEST = '/blog/playwright-accessibility-checks-that-teams-keep-running/'
const PREVIOUS = '/blog/authentication-and-authorization-in-next-js-applications-with-supabase/'
const FIRST = '/blog/atomic-module-component-structure-for-react/'
const SERIES = '/blog/series/building-a-production-nextjs-app/'
const SERIES_TITLE = 'Building a Production Next.js App'

test.beforeEach(async ({ page }) => {
  await page.route('https://giscus.app/**', route => route.abort())
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test.describe('Series close without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the latest published chapter offers an earlier chapter and the full series', async ({ page, browserName }) => {
    await page.goto(LATEST)
    const section = page.locator('#series-navigation')
    const chapters = section.getByRole('navigation', { name: `Chapters in ${SERIES_TITLE}` })
    const previous = chapters.locator('a[rel="prev"]')
    const current = chapters.locator('[aria-current="page"]')

    await expect(section.getByRole('heading', { level: 2 })).toHaveText(SERIES_TITLE)
    await expect(section.locator('[data-series-context]')).toContainText('From the series')
    await expect(section.locator('[data-series-position]')).toHaveText('Post 8 of 8')
    await expect(chapters.locator('a[rel="next"]')).toHaveCount(0)
    await expect(previous).toHaveAttribute('href', PREVIOUS)
    await expect(previous).toContainText('(07)')
    await expect(section.locator('[data-series-navigator-title]')).toHaveAttribute('href', SERIES)
    await expect(section.getByRole('link', { name: 'Explore the series' })).toHaveAttribute('href', SERIES)
    await expect(chapters.getByRole('link')).toHaveCount(8)
    await expect(current).toHaveAttribute('href', LATEST)
    await expect(current).toContainText('Reading now')

    await previous.focus()
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
    await expect(current).toBeFocused()
    await expect(current).toHaveCSS('outline-style', 'solid')
    await previous.press('Enter')
    await expect(page).toHaveURL(PREVIOUS)
    const next = page.locator('#series-navigation a[rel="next"]')

    await expect(next).toHaveAttribute('href', LATEST)
    await expect(next).toContainText('Next in series')
  })

  test('first and middle chapters retain their continuation heading and destinations', async ({ page }) => {
    for (const [path, position] of [
      [FIRST, 1],
      [PREVIOUS, 7]
    ] as const) {
      await page.goto(path)
      const section = page.locator('#series-navigation')

      await expect(section.getByRole('heading', { level: 2 })).toHaveText(SERIES_TITLE)
      await expect(section.locator('[data-series-position]')).toHaveText(`Post ${position} of 8`)
      await expect(section.locator('[aria-current="page"]')).toHaveAttribute('href', path)
      await expect(section.locator('[aria-current="page"]')).toContainText('Reading now')
      await expect(section.locator('a[rel="next"]')).toHaveCount(1)
      await expect(section.locator('a[rel="prev"]')).toHaveCount(path === FIRST ? 0 : 1)
    }
  })
})

for (const theme of ['light', 'dark']) {
  test(`Series close reflows with enlarged text and remains accessible in ${theme}`, async ({ page }) => {
    await page.addInitScript(value => {
      localStorage.setItem('theme', value)
    }, theme)
    await page.goto(LATEST)
    const section = page.locator('#series-navigation')
    const previous = section.locator('a[rel="prev"]')

    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      for (const textSize of ['100%', '200%']) {
        await page.evaluate(async value => {
          document.documentElement.style.fontSize = value
          await document.fonts.ready
        }, textSize)
        await previous.focus()
        await expect(previous).toHaveCSS('outline-style', 'solid')
        for (const element of await section
          .locator('h2, [data-post-series-title], [data-series-navigator-title], [data-series-context]')
          .all()) {
          expect(await element.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true)
        }
        const bounds = requireValue(await previous.boundingBox())

        expect(bounds.x).toBeGreaterThanOrEqual(4)
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width - 4)
        expect(bounds.height).toBeGreaterThanOrEqual(44)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
    }
    const title = previous.locator('[data-post-series-title]')

    await expect(title).toHaveCSS('transition-property', 'none')
    const focusedColor = await title.evaluate(node => getComputedStyle(node).color)

    await previous.evaluate(node => {
      node.blur()
    })
    await highlight(previous)
    await expect(title).toHaveCSS('color', focusedColor)
    expect((await new AxeBuilder({ page }).include('#series-navigation').analyze()).violations).toEqual([])
    await page.setViewportSize({ width: 320, height: 900 })
    expect((await new AxeBuilder({ page }).include('#series-navigation').analyze()).violations).toEqual([])
  })
}
