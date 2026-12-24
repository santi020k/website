import type { Locator, Page } from '@playwright/test'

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

/** An element's place on the page and its size. Playwright can scroll the page again when it hovers,
 * which changes the element's place in the window although the element has not moved. */
export const placeOnPage = (locator: Locator) =>
  locator.evaluate(element => {
    const { height, width, x, y } = element.getBoundingClientRect()

    return { height, width, x: x + window.scrollX, y: y + window.scrollY }
  })

/** An element's top on the page once it has held its place for half a second. Lumen offsets the rows it
 * will reveal after the page loads, then moves them back as they scroll in. WebKit corrects a scroll
 * that lands during either move, so a test that needs an exact position waits for the row first. */
export const restingTopOnPage = (locator: Locator) =>
  locator.evaluate(
    element =>
      new Promise<number>(resolve => {
        const topOnPage = () => element.getBoundingClientRect().top + window.scrollY
        let last = topOnPage()
        let still = 0
        const check = () => {
          const top = topOnPage()

          still = top === last ? still + 1 : 0
          last = top

          if (still < 30) requestAnimationFrame(check)
          else resolve(last)
        }

        requestAnimationFrame(check)
      })
  )
