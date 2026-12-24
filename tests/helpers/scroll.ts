import type { Page } from '@playwright/test'

/** The scroll position once fonts are ready and the page has held still for half a second, so a
 * smooth scroll that starts late is never read as rest. */
export const restingScrollY = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready

    return new Promise<number>(resolve => {
      let last = window.scrollY
      let still = 0
      const check = () => {
        still = window.scrollY === last ? still + 1 : 0
        last = window.scrollY

        if (still < 30) requestAnimationFrame(check)
        else resolve(last)
      }

      requestAnimationFrame(check)
    })
  })
