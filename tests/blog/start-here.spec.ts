import { expect, type Locator, type Page, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

// v6 removed the home page's curated "Start here" shelf (`git log -S"data-reading-slip"`,
// 4ba572b9). Its job, a first reading doorway on the home page, moved to the dated writing index
// (`components/pages/home/MonoWriting.astro`, docs/monochrome-style-guide.md, Home).
const writingSection = (page: Page) => page.getByRole('region', { name: 'Notes from the work.', exact: true })
const writingRows = (section: Locator) =>
  section.getByRole('list', { name: 'Notes from the work.', exact: true }).getByRole('link')

test('the home writing index lists the newest posts and opens a real article', async ({ page }) => {
  await page.goto('/')
  const section = writingSection(page)
  const links = writingRows(section)
  await expect(links).toHaveCount(5)
  await expect(section.locator('[data-mono-writing-title]')).toHaveCount(5)
  const dates = await section
    .locator('[data-mono-writing-meta] time')
    .evaluateAll(times => times.map(time => Date.parse(time.getAttribute('datetime') ?? '')))
  expect(dates.every(Number.isFinite)).toBe(true)
  expect(dates).toEqual([...dates].sort((a, b) => b - a))
  for (const index of await section.locator('[data-mono-writing-index]').all()) {
    await expect(index).toHaveAttribute('aria-hidden', 'true')
    await expect(index).toHaveText(/^\(\d{3}\)$/u)
  }
  const all = section.getByRole('link', { name: 'See all writing', exact: true })
  await expect(all).toHaveAttribute('href', '/blog/')
  await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]').first()).toHaveAttribute(
    'href',
    /\/feed\.xml$/u
  )
  const last = links.last()
  const href = await last.getAttribute('href')
  const title = ((await last.locator('h3').textContent()) ?? '').trim()
  expect(href).toMatch(/^\/blog\/[^/]+\/$/u)
  await last.focus()
  await expect(last).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(href ?? '')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
})

for (const theme of ['light', 'dark']) {
  test(`writing index rows keep complete copy and visible focus in ${theme}`, async ({ page }) => {
    await page.addInitScript(value => {
      localStorage.setItem('theme', value)
    }, theme)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const section = writingSection(page)
    const rows = writingRows(section)
    await expect(rows).toHaveCount(5)

    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      for (const textSize of ['100%', '200%']) {
        await page.evaluate(async value => {
          document.documentElement.style.fontSize = value
          await document.fonts.ready
          await new Promise<void>(resolve =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                resolve()
              })
            )
          )
        }, textSize)
        for (const link of await rows.all()) {
          await link.scrollIntoViewIfNeeded()
          await link.focus()
          await expect(link).toBeFocused()
          await expect(link).toBeInViewport()
          await expect(link).not.toHaveCSS('outline-style', 'none')
          const bounds = await link.boundingBox()
          expect(bounds).not.toBeNull()
          expect(bounds?.x).toBeGreaterThanOrEqual(0)
          expect((bounds?.x ?? width) + (bounds?.width ?? width)).toBeLessThanOrEqual(width)
          for (const copy of await link.locator('h3, [data-mono-writing-meta] > *').all()) {
            // Measure the words themselves, so a clipped arrow glyph never counts.
            const clipped = await copy.evaluate(element => {
              const box = element.getBoundingClientRect()
              const words = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
              const range = document.createRange()

              for (let node = words.nextNode(); node; node = words.nextNode()) {
                if (!node.textContent?.trim() || node.parentElement?.closest('[aria-hidden="true"]')) continue

                range.selectNodeContents(node)

                for (const rect of range.getClientRects()) {
                  const outsideX = rect.left < box.left - 1 || rect.right > box.right + 1
                  const outsideY = rect.top < box.top - 1 || rect.bottom > box.bottom + 1

                  if (outsideX || outsideY) return true
                }
              }

              return element.scrollWidth > element.clientWidth + 1
            })

            expect(clipped).toBe(false)
          }
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
    }
    await expectNoUnexpectedAccessibilityViolations(page)
  })
}

test.describe('Home writing index without client JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('keeps every row and native article navigation', async ({ page }) => {
    await page.goto('/')
    const section = writingSection(page)
    const links = writingRows(section)
    await expect(links).toHaveCount(5)
    await expect(section.getByRole('heading', { level: 3 })).toHaveCount(5)
    await expect(section.locator('[data-mono-writing-meta] time')).toHaveCount(5)
    const href = await links.last().getAttribute('href')
    const title = ((await links.last().locator('h3').textContent()) ?? '').trim()
    await links.last().click()
    await expect(page).toHaveURL(href ?? '')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
  })
})
