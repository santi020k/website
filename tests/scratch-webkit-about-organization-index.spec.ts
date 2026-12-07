import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

import { selectedOrganizations } from '../src/data/profile'
import { expectNoUnexpectedAccessibilityViolations } from './helpers/accessibility'

// v6 replaces the organization carousel and its name index with the chapters band: one large
// panel per organization, each a single link to its case study, in a native horizontal scroller
// with snap points when the pinned rail does not run (reduced motion, narrow screens).
for (const theme of ['light', 'dark'] as const) {
  test(`organization chapters reach their case studies and stay readable in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/about/')
    const band = page.locator('#about-organizations')
    const chapters = band.locator('[data-about-chapter]')

    await expect(chapters).toHaveCount(selectedOrganizations.length)
    for (const { label, projectId } of selectedOrganizations) {
      const chapter = chapters.filter({ has: page.getByRole('heading', { level: 3, name: label, exact: true }) })
      const link = chapter.getByRole('link')

      await expect(chapter).toHaveCount(1)
      await expect(link).toHaveAttribute('href', `/portfolio/${projectId}/`)
      await link.focus()
      await expect(link).toBeFocused()
      await expect(link).toBeInViewport()
      await expect(link).toHaveCSS('outline-style', 'solid')
    }
    for (const width of [320, 390, 768, 1024, 1440]) {
      for (const size of [100, 200]) {
        await page.setViewportSize({ width, height: 900 })
        await page.evaluate(async textSize => {
          document.documentElement.style.fontSize = `${textSize}%`
          await document.fonts.ready
        }, size)
        for (const chapter of await chapters.all()) {
          const geometry = await chapter.evaluate(element => {
            const link = element.querySelector('a')
            const bounds = (link ?? element).getBoundingClientRect()

            return {
              height: bounds.height,
              fits: [...element.querySelectorAll('h3, [data-about-chapter-span], [data-about-chapter-role]')].every(
                copy => {
                  const range = document.createRange()

                  range.selectNodeContents(copy)
                  return [...range.getClientRects()].every(
                    rect =>
                      rect.width === 0 ||
                      (rect.left >= bounds.left - 1 &&
                        rect.right <= bounds.right + 1 &&
                        rect.bottom <= bounds.bottom + 1)
                  )
                }
              )
            }
          })

          expect(geometry.height).toBeGreaterThanOrEqual(44)
          expect(geometry.fits, `Organization label must fit at ${width}px / ${size}%`).toBe(true)
        }
        const last = chapters.last().getByRole('link')

        await last.focus()
        await expect(last).toHaveCSS('outline-style', 'solid')
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
    }
    await expectNoUnexpectedAccessibilityViolations(page)
  })
}

test.describe('Organization chapters without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('keeps all case studies available without inactive progress controls', async ({ page }) => {
    await page.goto('/about/')
    const band = page.locator('#about-organizations')

    await expect(band.locator('[data-about-chapters-progress]')).toBeHidden()
    for (const { projectId } of selectedOrganizations) {
      await expect(band.locator(`[data-about-chapter] a[href="/portfolio/${projectId}/"]`)).toBeVisible()
    }
  })
})

test.beforeEach(async ({ page }) => {
  const css = readFileSync('/private/tmp/claude-501/s/812621929823/scratchpad/wk/inject.css', 'utf8')

  await page.addInitScript(content => {
    const add = () => {
      const style = document.createElement('style')

      style.dataset.scratch = ''
      style.textContent = content
      document.head.append(style)
    }

    if (document.head && document.readyState !== 'loading') add()
    else document.addEventListener('DOMContentLoaded', add, { once: true })
  }, css)
})
