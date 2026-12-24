import { expect, test } from '@playwright/test'

import { selectedOrganizations } from '../../src/data/profile'
import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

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

// The last panel rests at a different place in each layout: under the thumb on a phone, beside the
// one before it on a tablet, and at the end of the pinned rail on a desktop.
for (const width of [390, 1000, 1440]) {
  test(`the logo in each scene waits unlit and comes on when its panel arrives at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/about/')
    const last = page.locator('[data-about-chapter]').last()
    const light = last.locator('[data-about-chapter-light]')

    await expect(light).toHaveCSS('opacity', '0')
    await page.keyboard.press('Tab')
    await last.getByRole('link').focus()
    await expect(last.locator('[data-about-chapter-frame]')).toHaveAttribute('data-sign', 'lit')
    await expect(light).toHaveCSS('opacity', '1')
  })
}

test.describe('Organization band with a mouse', () => {
  // The band only pins for a mouse or trackpad; phones and tablets scroll the panels as a column.
  // A phone's pixel density would make this wide window nine times the work to draw.
  test.use({ deviceScaleFactor: 1, hasTouch: false, isMobile: false })

  // A band held by `position: fixed` counts as a layout shift of the whole screen when it starts and
  // stops, although nothing moves for the reader. A sticky band doesn't. Only Chromium reports shifts;
  // elsewhere this checks that the band holds.
  test('the desktop band holds still while its rail passes, without a layout shift', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/about/')
    await expect(page.locator('[data-about-chapters]')).toHaveAttribute('data-pinned', '')
    await page.evaluate(() => document.fonts.ready)

    const { held, shift } = await page.evaluate(async () => {
      const band = document.querySelector('[data-about-chapters-pin]')
      let framesHeld = 0
      let total = 0

      const count = (entries: readonly PerformanceEntry[]) => {
        for (const entry of entries) if ('value' in entry && typeof entry.value === 'number') total += entry.value
      }
      const observer = new PerformanceObserver(list => {
        count(list.getEntries())
      })

      observer.observe({ buffered: true, type: 'layout-shift' })

      await new Promise<void>(resolve => {
        const step = (remaining: number) => {
          if (band && Math.abs(band.getBoundingClientRect().top) <= 1) framesHeld += 1
          if (remaining > 0) window.scrollBy({ behavior: 'instant', top: 100 })

          requestAnimationFrame(() => {
            // Two frames more, so the last step has been painted.
            if (remaining < -1) resolve()
            else step(remaining - 1)
          })
        }

        step(120)
      })
      count(observer.takeRecords())

      return { held: framesHeld, shift: total }
    })

    expect(held).toBeGreaterThan(30)
    expect(shift).toBeLessThan(0.05)
    await expect(page.locator('[data-about-chapters-current]')).toHaveText(
      String(selectedOrganizations.length).padStart(2, '0')
    )
  })
})

test('every logo is lit from the start with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/about/')
  const lights = page.locator('[data-about-chapter-light]')

  await expect(lights).toHaveCount(selectedOrganizations.length)
  expect(await lights.evaluateAll(all => all.every(light => getComputedStyle(light).opacity === '1'))).toBe(true)
})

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
