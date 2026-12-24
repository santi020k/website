import { expect, type Locator, type Page } from '@playwright/test'

// With JavaScript disabled, Firefox never settles a promise returned to `page.evaluate`, while
// synchronous reads still work in every browser. Pages without scripts are therefore polled
// from the test instead of awaiting `document.fonts.ready` or `image.decode()` in the page.

/** Wait until no web font is loading, with or without page JavaScript. */
export const waitForFonts = async (page: Page) => {
  await expect.poll(() => page.evaluate(() => document.fonts.status)).toBe('loaded')
}

/** Wait until every image the locator matches has loaded, with or without page JavaScript. */
export const waitForImages = async (images: Locator) => {
  await expect
    .poll(() =>
      images.evaluateAll(elements =>
        elements.every(element => element instanceof HTMLImageElement && element.complete && element.naturalWidth > 0)
      )
    )
    .toBe(true)
}

/**
 * Wait until Lumen's components answer keys themselves. Until a component's script arrives, Lumen
 * holds the first arrow key pressed on its buttons and sends it again once the script is ready.
 */
export const waitForComponents = (page: Page) =>
  page.evaluate(async () => {
    const lumenWindow = window as Window & { LumenInitUiPrimitives?: (scope: ParentNode) => Promise<void> }

    if (!lumenWindow.LumenInitUiPrimitives) throw new Error('Expected the Lumen runtime on the page')
    await lumenWindow.LumenInitUiPrimitives(document)
  })

/** Wait for Lumen's reading controllers before measuring geometry for a scripted scroll. */
export const waitForReadingRuntime = async (page: Page) => {
  // The runtime initializes code overflow cues before document navigation. This
  // marker confirms their initial layout changes are complete, even with slow modules.
  await expect(page.locator('[data-ui-scroll-progress]')).toHaveAttribute('data-ui-bound', 'true')
}

/**
 * The copy in each container whose painted text leaves the container's sides (and, with `bottom`,
 * its foot), as text. Visually hidden text is skipped: Lumen's SplitText keeps a screen-reader
 * label on one clipped, unwrapped line that is never painted, and paints its letters as empty
 * boxes with generated content, which are measured instead.
 */
export const overflowingCopy = (containers: Locator, selector: string, { bottom = false } = {}) =>
  containers.evaluateAll(
    (elements, { checkBottom, query }) =>
      elements.flatMap(container => {
        const bounds = container.getBoundingClientRect()
        const hidden = (element: Element | null) => element?.closest('.ui-sr-only, .sr-only') !== null
        const paintedRects = (copy: Element) => {
          const rects: DOMRect[] = []
          const walker = document.createTreeWalker(copy, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)

          for (let node: Node | null = walker.currentNode; node; node = walker.nextNode()) {
            if (node instanceof Text && node.textContent?.trim() && !hidden(node.parentElement)) {
              const range = document.createRange()

              range.selectNodeContents(node)
              rects.push(...range.getClientRects())
            } else if (
              node instanceof Element &&
              node.childElementCount === 0 &&
              node.textContent === '' &&
              !hidden(node)
            ) {
              rects.push(...node.getClientRects())
            }
          }

          return rects
        }

        return [...container.querySelectorAll(query)]
          .filter(copy =>
            paintedRects(copy).some(
              rect =>
                rect.width > 0 &&
                (rect.left < bounds.left - 1 ||
                  rect.right > bounds.right + 1 ||
                  (checkBottom && rect.bottom > bounds.bottom + 1))
            )
          )
          .map(copy => copy.textContent ?? '')
      }),
    { checkBottom: bottom, query: selector }
  )
