import { expect, test } from '@playwright/test'

import { restingScrollY } from '../helpers/scroll'

// GSAP measures these pages again on every resize (src/utils/scroll-trigger.ts). With smooth
// scrolling left on, WebKit scrolled the reader to the top each time.
for (const path of ['/', '/about/', '/work/']) {
  test(`a resize keeps the reader's place on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(path)
    await restingScrollY(page)
    await page.evaluate(() => {
      window.scrollTo({ behavior: 'instant', top: 5000 })
    })
    expect(await restingScrollY(page)).toBe(5000)

    // A narrower layout reflows, so the place can shift by a little.
    await page.setViewportSize({ width: 1400, height: 900 })
    // GSAP waits for the resize to end before it measures.
    await page.waitForFunction(() => window.innerWidth === 1400)
    expect(await restingScrollY(page)).toBeGreaterThan(4500)
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('smooth')
  })
}
