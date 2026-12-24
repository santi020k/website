import { expect, type Locator, type Page, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { highlight } from '../helpers/touch'

const article = '/blog/why-developer-experience-work-should-be-measured-like-product-work/'

const setTextSize = async (page: Page, textSize: number) => {
  await page.addInitScript(size => {
    // A simulated browser text preference must survive Astro document swaps.
    document.addEventListener('astro:before-swap', event => {
      const { newDocument } = event

      newDocument.documentElement.style.fontSize = `${size}%`
    })
    const apply = () => {
      const root = document.querySelector('html')

      if (!root) return false
      root.style.fontSize = `${size}%`
      return true
    }

    if (!apply()) {
      const observer = new MutationObserver(() => {
        if (apply()) observer.disconnect()
      })

      observer.observe(document, { childList: true })
    }
  }, textSize)
}

const finishAnimations = async (target: Locator) => {
  await target.evaluate(async element => {
    await new Promise<void>(resolve =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          resolve()
        })
      )
    )
    const animations = element.getAnimations({ subtree: true })

    // Bounding boxes also include transforms from the cover's entrance-animation ancestors.
    for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
      animations.push(...ancestor.getAnimations())
    }

    // Scroll-driven animations (the covers' Lumen Parallax drift) follow the scroll position and
    // never finish; hovering does not scroll, so they hold still and only timed entrances are awaited.
    await Promise.all(
      animations
        .filter(
          animation =>
            animation.timeline === document.timeline &&
            animation.effect?.getTiming().iterations !== Number.POSITIVE_INFINITY
        )
        .map(animation => animation.finished.catch(() => undefined))
    )
  })
}

const coverAppearance = (cover: Locator) =>
  cover.evaluate(element =>
    [element, ...element.querySelectorAll('*')].map(node => {
      const style = getComputedStyle(node)
      const rect = node.getBoundingClientRect()

      return {
        // WebKit can shift transformed bounds by 0.00006px when the pointer enters.
        width: rect.width.toFixed(3),
        height: rect.height.toFixed(3),
        scale: style.scale,
        transform: style.transform,
        shadow: style.boxShadow,
        opacity: style.opacity,
        background: style.backgroundImage
      }
    })
  )

// The v6 engine settles covers from 1.2x and drifts them with the (smoothed) scroll through
// inline styles, which Web Animations cannot await; sample until two reads agree.
const settledAppearance = async (cover: Locator) => {
  let previous = ''
  let settled: Awaited<ReturnType<typeof coverAppearance>> = []
  const isSettled = async () => {
    settled = await coverAppearance(cover)
    const current = JSON.stringify(settled)
    const same = current === previous

    previous = current
    return same
  }

  await expect.poll(isSettled, { intervals: [150] }).toBe(true)
  return settled
}

const tabKey = (browserName: string) => (browserName === 'webkit' ? 'Alt+Tab' : 'Tab')

const tabTo = async (page: Page, target: Locator, key: string) => {
  for (let step = 0; step < 80; step++) {
    await page.keyboard.press(key)
    if (await target.evaluate(element => element === document.activeElement)) return
  }
  throw new Error('Topic link is not reachable in the tab order')
}

const expectInsideViewport = async (target: Locator) => {
  const bounds = await target.evaluate(element => {
    const rect = element.getBoundingClientRect()

    return { left: rect.left, right: rect.right, width: innerWidth }
  })

  expect(bounds.left).toBeGreaterThanOrEqual(0)
  expect(bounds.right).toBeLessThanOrEqual(bounds.width + 1)
}

const clickVisibleTopicLabel = async (page: Page, target: Locator) => {
  // Activate the inner label to exercise pointer focus restoration after the swap.
  await expect(page.locator('html')).not.toHaveAttribute('data-astro-transition')
  const label = target.locator('[data-blog-chip-label]')
  const box = await label.boundingBox()

  if (!box) throw new Error('Expected a visible topic label')
  await expectInsideViewport(label)
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
}

const expectWrappingTopics = async (filter: Locator) => {
  const overflow = await filter.evaluate(element => element.scrollWidth - element.clientWidth)

  expect(overflow, 'All topic links remain available without horizontal scrolling').toBeLessThanOrEqual(1)
  for (const link of await filter.getByRole('link').all()) await expectInsideViewport(link)
}

for (const width of [390, 1440]) {
  for (const textSize of [100, 200]) {
    for (const theme of ['light', 'dark'] as const) {
      test.describe(`Older surfaces ${width}px / ${textSize}% / ${theme}`, () => {
        test.use({ viewport: { width, height: width === 390 ? 844 : 900 }, colorScheme: theme })

        test('wrapping topic navigation keeps keyboard access and opens each archive at its heading', async ({
          page,
          browserName
        }) => {
          await page.emulateMedia({ reducedMotion: 'reduce' })
          await setTextSize(page, textSize)
          await page.goto('/blog/')
          await page.evaluate(() => document.fonts.ready)
          const tab = tabKey(browserName)
          const filter = page.locator('[data-blog-tag-filter]')
          const topic = filter.locator('a[href="/blog/tags/astro/"]')

          await tabTo(page, topic, tab)
          await expect(topic).toBeFocused()
          await expect(topic).toHaveCSS('outline-style', 'solid')
          await expectWrappingTopics(filter)
          await page.keyboard.press('Enter')
          await expect(page).toHaveURL('/blog/tags/astro/')
          await expect(page.locator('#main')).toBeFocused()
          await expect(page.locator('html')).toHaveCSS('font-size', `${textSize * 0.16}px`)
          await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
          await expectWrappingTopics(filter)

          const nextTopic = filter.locator('a[href="/blog/tags/accessibility/"]')
          await tabTo(page, nextTopic, tab)
          await expect(nextTopic).toBeFocused()
          await expect(nextTopic).toHaveCSS('outline-style', 'solid')
          await expectInsideViewport(nextTopic)
          await clickVisibleTopicLabel(page, nextTopic)
          await expect(page).toHaveURL('/blog/tags/accessibility/')
          await expect(page.locator('#main')).toBeFocused()
          await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
          await expectWrappingTopics(filter)

          await page.locator('[data-topic-archive-blog]').press('Enter')
          await expect(page).toHaveURL('/blog/')
          await expect(filter.getByRole('link', { name: 'All posts', exact: true })).toHaveAttribute(
            'aria-current',
            'page'
          )
          await expect(page.locator('#main')).toBeFocused()
          await expectNoUnexpectedAccessibilityViolations(page)

          const firstPost = page.locator('[data-blog-index-item] [data-blog-row]').first()
          await firstPost.press('Enter')
          await expect(page.locator('[data-post-cover]')).toBeAttached()
          await expect(page.locator('#main')).toBeFocused()
        })

        test('passive article and project covers remain still on hover', async ({ page }) => {
          await setTextSize(page, textSize)
          for (const [route, selector, imageCount] of [
            [article, '[data-post-cover]', 1],
            ['/portfolio/lumen-ui/', '[data-case-cover]', 2]
          ] as const) {
            await page.goto(route)
            await page.evaluate(() => document.fonts.ready)
            const cover = page.locator(selector)

            for (const reducedMotion of ['no-preference', 'reduce'] as const) {
              await page.emulateMedia({ reducedMotion })
              await cover.scrollIntoViewIfNeeded()
              await page.mouse.move(0, 0)
              // Lumen pairs an eager dashboard with a lazy phone capture. Measure both once loaded.
              await expect
                .poll(() =>
                  cover.evaluate(element =>
                    Array.from(element.querySelectorAll('img'), image => image.complete && image.naturalWidth > 0)
                  )
                )
                .toEqual(Array.from({ length: imageCount }, () => true))
              await finishAnimations(cover)
              const before = await settledAppearance(cover)

              await cover.hover()
              await finishAnimations(cover)
              expect(await settledAppearance(cover)).toEqual(before)
              await expectInsideViewport(cover)
            }
          }
        })

        test('series steps expose the same reading emphasis to keyboard and pointer users', async ({
          page,
          browserName
        }) => {
          await page.route('https://giscus.app/**', route => route.abort())
          await setTextSize(page, textSize)
          await page.goto(article)
          await page.evaluate(() => document.fonts.ready)
          // v6 lists every chapter of the series as a row; there is no fold to open first.
          await expect(page.locator('[data-post-series] [data-series-step]').first()).toBeVisible()
          const step = page.locator('[data-series-step]:not([aria-current])').first()

          await expect(step).toBeVisible()
          const appearance = () =>
            step.evaluate(element =>
              [element, ...element.children].map(node => {
                const style = getComputedStyle(node)

                return { background: style.backgroundColor, color: style.color, opacity: style.opacity }
              })
            )

          await page.keyboard.press(tabKey(browserName))
          await step.focus()
          await step.evaluate(element => {
            element.scrollIntoView({ behavior: 'instant', block: 'center' })
          })
          await finishAnimations(step)
          await expect(step).toHaveCSS('outline-style', 'solid')
          await expectInsideViewport(step)
          const focused = await appearance()

          await step.evaluate(element => {
            if (element instanceof HTMLElement) element.blur()
          })
          const release = await highlight(step)

          await finishAnimations(step)
          await expect.poll(appearance).toEqual(focused)
          await release()
          await page.emulateMedia({ reducedMotion: 'reduce' })
          await expect(step).toHaveCSS('transition-property', 'none')
          await expectNoUnexpectedAccessibilityViolations(page)
          const destination = await step.getAttribute('href')

          await step.focus()
          await step.press('Enter')
          await expect(page).toHaveURL(destination ?? '')
        })
      })
    }
  }
}
