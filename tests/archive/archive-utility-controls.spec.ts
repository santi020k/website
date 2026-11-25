import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Locator, type Page, test } from '@playwright/test'

const readingPreferences = async (page: Page, scale: number) => {
  await page.addInitScript(value => {
    document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.style.fontSize = `${(Number.parseFloat(getComputedStyle(document.documentElement).fontSize) * value) / 100}px`
    })
    document.addEventListener('astro:before-swap', event => {
      event.newDocument.documentElement.style.fontSize = document.documentElement.style.fontSize
    })
  }, scale)
}

const openArchive = async (page: Page, route: string) => {
  await page.goto(route)
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise<void>(resolve =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          resolve()
        })
      )
    )
  })
}

// Exercise the device's native pointer rather than desktop mouse emulation on iOS.
const activatePointer = async (page: Page, x: number, y: number, isMobile: boolean) => {
  if (isMobile) {
    await page.touchscreen.tap(x, y)
    return
  }
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.evaluate(
    () =>
      new Promise<void>(resolve =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            resolve()
          })
        )
      )
  )
  await page.mouse.up()
}

const expectTextFits = async (target: Locator) => {
  const clipped = await target.evaluateAll(elements =>
    elements.flatMap(element => {
      const failures: string[] = []
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      let node = walker.nextNode()

      while (node) {
        const parent = node.parentElement
        const text = node.textContent?.trim()

        if (text && parent?.checkVisibility() && !parent.closest('script, style, .sr-only, .ui-sr-only, [hidden]')) {
          const range = document.createRange()

          range.selectNodeContents(node)
          const bounds = element.getBoundingClientRect()

          if (
            [...range.getClientRects()].some(
              rect =>
                rect.width > 0 &&
                (rect.left < Math.max(0, bounds.left) - 1 || rect.right > Math.min(innerWidth, bounds.right) + 1)
            )
          )
            failures.push(text)
        }
        node = walker.nextNode()
      }
      return failures
    })
  )

  expect(clipped).toEqual([])
}

const expectClickable = async (target: Locator) => {
  await expect
    .poll(() =>
      target.evaluate(element => {
        const bounds = element.getBoundingClientRect()

        return element.contains(document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2))
      })
    )
    .toBe(true)
}

const activateWithoutScripts = async (page: Page, target: Locator, isMobile: boolean) => {
  await expect(target).toBeInViewport()
  await expectClickable(target)
  const bounds = await target.boundingBox()

  if (!bounds) throw new Error('Missing pointer target bounds')

  // With scripts disabled, WebKit can stop the animation frames used by
  // locator stability checks. Hit-test first, then use the native pointer.
  const x = bounds.x + bounds.width / 2
  const y = bounds.y + bounds.height / 2

  if (isMobile) await page.touchscreen.tap(x, y)
  else await page.mouse.click(x, y)
}

const expectNoticeAboveNavigation = async (page: Page, notice: Locator) => {
  await expect(notice).toHaveCSS('position', 'static')
  await expect
    .poll(() =>
      notice.evaluate(element => {
        const header = document.querySelector('header')

        if (!header) throw new Error('Missing archive navigation')

        return header.getBoundingClientRect().top - element.getBoundingClientRect().bottom
      })
    )
    .toBeGreaterThanOrEqual(-1)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

for (const width of [320, 390, 1440]) {
  for (const scale of [100, 200]) {
    for (const theme of ['light', 'dark'] as const) {
      test.describe(`Archive notice ${width}px / ${scale}% / ${theme}`, () => {
        test.use({ viewport: { width, height: width < 1440 ? 844 : 900 }, colorScheme: theme, reducedMotion: 'reduce' })

        test.beforeEach(async ({ page }) => readingPreferences(page, scale))

        for (const era of ['v1', 'v2', 'v3', 'v4', 'v5']) {
          test(`${era} notice grows with text and leaves its links reachable`, async ({ page }) => {
            await openArchive(page, `/${era}/portfolio/`)
            const notice = page.getByRole('complementary', { name: 'Website archive' })
            const links = notice.getByRole('link')

            await expect(links).toHaveText(['View current page', 'Current homepage', 'Website history'])
            await expectTextFits(notice)
            await expectTextFits(links)
            await expect
              .poll(() =>
                notice.evaluate(element => {
                  const root = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
                  const font = Number.parseFloat(getComputedStyle(element).fontSize)

                  return font / root
                })
              )
              .toBeCloseTo(0.875, 2)
            await expectNoticeAboveNavigation(page, notice)
            const scan = await new AxeBuilder({ page }).include('.website-archive-banner').analyze()

            expect(scan.violations).toEqual([])
            for (const link of await links.all()) {
              expect(await link.evaluate(element => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44)
              await link.focus()
              await expect(link).toBeFocused()
              await expectClickable(link)
              await expect(link).toHaveCSS('outline-style', 'solid')
            }
          })
        }
      })
    }
  }
}

for (const width of [390, 1440]) {
  for (const scale of [100, 200]) {
    for (const theme of ['light', 'dark'] as const) {
      test.describe(`Archive utilities ${width}px / ${scale}% / ${theme}`, () => {
        test.use({
          viewport: { width, height: width === 390 ? 844 : 900 },
          colorScheme: theme,
          reducedMotion: 'reduce'
        })

        test.beforeEach(async ({ page }) => readingPreferences(page, scale))

        for (const era of ['v2', 'v3', 'v4']) {
          test(`${era} back-to-top remains reachable after the notice scrolls away`, async ({ page }) => {
            await openArchive(page, `/${era}/offline/`)
            const button = page.locator('#back-to-top')

            await expect(button).toHaveAttribute('inert', '')
            await button.evaluate(element => {
              element.focus()
            })
            await expect(button).not.toBeFocused()
            await page.evaluate(() => {
              window.scrollTo({ top: 1000, behavior: 'instant' })
            })
            await expect(button).not.toHaveAttribute('inert')
            await expectClickable(button)
            await expect(button).toBeInViewport()
            await expect
              .poll(() =>
                page.locator('.website-archive-banner').evaluate(element => element.getBoundingClientRect().bottom)
              )
              .toBeLessThanOrEqual(0)
            await button.focus()
            await page.keyboard.press('Enter')
            await expect(page.locator('#main')).toBeFocused()
            await expect(button).toHaveAttribute('inert', '')
            await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
          })
        }

        test('v3 footer labels fit their links and remain keyboard reachable', async ({ page }) => {
          await openArchive(page, '/v3/offline/')
          const links = page.locator('footer ul a')

          await expectTextFits(links)
          await expectTextFits(page.locator('footer .section-label'))
          await page.keyboard.press('Tab')
          for (const name of ['LinkedIn', 'WhatsApp', 'Accessibility']) {
            const link = page.locator('footer').getByRole('link', { name, exact: true }).first()

            await link.focus()
            await expect(link).toBeFocused()
            await expectClickable(link)
          }
          await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
        })

        test('v2 contact values keep a readable measure', async ({ page }) => {
          await openArchive(page, '/v2/offline/')
          const email = page.locator('#contact a[href^="mailto:"]').first()
          const lines = await email.evaluate(element => {
            const lineHeight = Number.parseFloat(getComputedStyle(element).lineHeight)

            return element.getBoundingClientRect().height / lineHeight
          })

          expect(lines).toBeLessThanOrEqual(3.1)
          await expectTextFits(page.locator('#contact'))
          const button = page.getByRole('button', { name: 'Copy email address', exact: true })
          const box = await button.boundingBox()

          expect(box?.width).toBeGreaterThanOrEqual(44)
          expect(box?.height).toBeGreaterThanOrEqual(44)
        })
      })
    }
  }
}

test.describe('Without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 844 } })
  for (const theme of ['light', 'dark'] as const) {
    for (const era of ['v1', 'v2', 'v3', 'v4', 'v5']) {
      test(`${era} enlarged notice remains usable without JavaScript in ${theme}`, async ({ page, isMobile }) => {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
        await page.goto(`/${era}/`)
        const notice = page.getByRole('complementary', { name: 'Website archive' })
        const enlargedFontSizes = await notice.evaluate(element =>
          [document.documentElement, element, ...element.querySelectorAll('*')].map(
            node => Number.parseFloat(getComputedStyle(node).fontSize) * 2
          )
        )

        await page.evaluate(() => {
          document.documentElement.style.fontSize = `${Number.parseFloat(getComputedStyle(document.documentElement).fontSize) * 2}px`
        })
        // Legacy reduced-motion styles still transition inherited font sizes for 1ms.
        // Check the notice itself: unrelated page transitions can continue in WebKit.
        await expect
          .poll(() =>
            notice.evaluate(element =>
              [document.documentElement, element, ...element.querySelectorAll('*')].map(node =>
                Number.parseFloat(getComputedStyle(node).fontSize)
              )
            )
          )
          .toEqual(enlargedFontSizes)
        let previousBounds: number[] = []

        await expect
          .poll(async () => {
            const bounds = await notice.evaluate(element =>
              [element, ...element.querySelectorAll('a')].flatMap(node => {
                const { x, y, width, height } = node.getBoundingClientRect()

                return [x, y, width, height]
              })
            )
            const stable =
              bounds.length === previousBounds.length && bounds.every((value, index) => value === previousBounds[index])

            previousBounds = bounds
            return stable
          })
          .toBe(true)

        await expectNoticeAboveNavigation(page, notice)
        await expectTextFits(notice)
        await expect(notice.getByRole('link', { name: 'Current homepage', exact: true })).toHaveAttribute('href', '/')
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow')
        await activateWithoutScripts(page, notice.getByRole('link', { name: 'Website history', exact: true }), isMobile)
        await expect(page).toHaveURL(/\/history\/$/u)
      })
    }
  }
})

// macOS WebKit uses Option+Tab to include links in keyboard navigation.
const archiveTabKey = (browserName: string) =>
  browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'

test('archive notice reflows after resize and client navigation', async ({ page, browserName }) => {
  const tab = archiveTabKey(browserName)

  await readingPreferences(page, 200)
  await page.setViewportSize({ width: 390, height: 844 })
  await openArchive(page, '/v2/offline/')
  const originalDocument = await page.evaluateHandle(() => document)
  await page.locator('main').getByRole('link', { name: 'Browse projects', exact: true }).click()
  await expect(page).toHaveURL('/v2/portfolio/')
  expect(await originalDocument.evaluate(initial => initial === document)).toBe(true)
  await expect(page.locator('html')).toHaveCSS('font-size', '32px')
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 320 }
  ]) {
    await page.setViewportSize(viewport)
    const notice = page.getByRole('complementary', { name: 'Website archive' })

    await page.evaluate(() => {
      window.scrollTo({ top: 0, behavior: 'instant' })
    })
    await expectNoticeAboveNavigation(page, notice)
    await expectTextFits(notice)
    await expect(notice.getByRole('link', { name: 'View current page', exact: true })).toHaveAttribute(
      'href',
      '/portfolio/'
    )
    await page.getByRole('link', { name: 'Skip to content', exact: true }).focus()
    for (const link of await notice.getByRole('link').all()) {
      await page.keyboard.press(tab)
      await expect(link).toBeFocused()
      await expectClickable(link)
    }
  }
})

for (const result of ['success', 'denied', 'unavailable'] as const) {
  test(`v2 email copy reports ${result} and keeps keyboard focus`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await readingPreferences(page, 200)
    await page.addInitScript(outcome => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value:
          outcome === 'unavailable'
            ? undefined
            : {
                writeText: (text: string) => {
                  sessionStorage.setItem('test-copy-value', text)
                  return outcome === 'success'
                    ? Promise.resolve()
                    : Promise.reject(new DOMException('Test denial', 'NotAllowedError'))
                }
              }
      })
    }, result)
    await openArchive(page, '/v2/offline/')
    const button = page.getByRole('button', { name: 'Copy email address', exact: true })

    await button.focus()
    await page.keyboard.press('Enter')
    const status = page.locator('#contact').getByRole('status')

    await expect(status).toHaveText(
      result === 'success' ? 'Email address copied.' : 'Could not copy. Select the email address to copy it.'
    )
    await expect(button).toBeFocused()
    await expect(button).toHaveAccessibleName('Copy email address')
    await expectTextFits(status)
    const scan = await new AxeBuilder({ page }).include('#contact-copy-status').analyze()

    expect(scan.violations).toEqual([])
  })
}

test('v2 email copying has one handler after repeated client navigation', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: () => {
          sessionStorage.setItem('test-copy-count', String(Number(sessionStorage.getItem('test-copy-count') ?? 0) + 1))
          return Promise.resolve()
        }
      }
    })
  })
  await openArchive(page, '/v2/offline/')
  const originalDocument = await page.evaluateHandle(() => document)

  let copies = 0

  for (const destination of ['About', 'Home', 'About']) {
    await page.getByRole('button', { name: 'Copy email address', exact: true }).click()
    await expect(page.locator('#contact').getByRole('status')).toHaveText('Email address copied.')
    copies += 1
    expect(await page.evaluate(() => Number(sessionStorage.getItem('test-copy-count')))).toBe(copies)

    await page
      .getByRole('navigation', { name: 'Footer navigation' })
      .getByRole('link', { name: destination, exact: true })
      .click()
    await expect(page).toHaveURL(destination === 'About' ? '/v2/about/' : '/v2/')
    expect(await originalDocument.evaluate(initial => initial === document)).toBe(true)
    await expect(page.locator('#contact').getByRole('status')).toBeEmpty()
  }
})

test('normal desktop archive layouts retain their columns and contact rows', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openArchive(page, '/v3/offline/')
  const columns = await page
    .locator('[data-footer-directory]')
    .evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length)

  expect(columns).toBe(3)
  await openArchive(page, '/v2/offline/')
  for (const row of await page.locator('[data-contact-row]').all()) {
    await expect(row).toHaveCSS('flex-direction', 'row')
  }
})

for (const era of ['v2', 'v3', 'v4']) {
  test(`${era} scrolling hides the back-to-top control without losing focus`, async ({ page }) => {
    await openArchive(page, `/${era}/offline/`)
    const button = page.locator('#back-to-top')

    await page.evaluate(() => {
      window.scrollTo({ top: 1000, behavior: 'instant' })
    })
    await expect(button).not.toHaveAttribute('inert')
    await button.focus()
    await page.evaluate(() => {
      window.scrollTo({ top: 0, behavior: 'instant' })
    })
    await expect(page.locator('#main')).toBeFocused()
    await expect(button).toHaveAttribute('inert', '')
  })
}

test('v2 repeating a copy failure updates the live region again', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined })
  })
  await openArchive(page, '/v2/offline/')
  const button = page.getByRole('button', { name: 'Copy email address', exact: true })
  const status = page.locator('#contact').getByRole('status')

  await button.focus()
  await page.keyboard.press('Enter')
  await expect(status).toContainText('Could not copy.')
  await status.evaluate(element => {
    const observer = new MutationObserver(() => {
      if (element.textContent === '') element.setAttribute('data-test-cleared', '')
    })

    observer.observe(element, { childList: true })
  })
  await button.focus()
  await page.keyboard.press('Enter')
  await expect(status).toHaveAttribute('data-test-cleared', '')
  await expect(status).toContainText('Could not copy.')
  await expect(button).toBeFocused()
})

test('pointer activation near the fixed header keeps the link reachable', async ({ page, isMobile }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await readingPreferences(page, 200)
  await openArchive(page, '/v3/offline/')
  const link = page
    .getByRole('navigation', { name: 'Footer navigation' })
    .getByRole('link', { name: 'About', exact: true })

  await link.scrollIntoViewIfNeeded()
  await link.evaluate(element => {
    const header = document.querySelector('header')

    if (!header) throw new Error('Missing archive header')
    window.scrollTo({
      top: scrollY + element.getBoundingClientRect().top - header.getBoundingClientRect().bottom + 16,
      behavior: 'instant'
    })
  })
  await expectClickable(link)
  const box = await link.evaluate(element => {
    const bounds = element.getBoundingClientRect()

    return { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height }
  })
  await activatePointer(page, box.x + box.width / 2, box.y + box.height / 2, isMobile)
  await expect(page).toHaveURL('/v3/about/')
})

for (const era of ['v1', 'v2', 'v3', 'v4', 'v5']) {
  test(`${era} focusing the fixed skip link does not scroll the document`, async ({ page }) => {
    await openArchive(page, `/${era}/`)
    const skipLink = page.locator('a[href="#main"]').first()

    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(skipLink).not.toBeFocused()
    // Let the archive notice's queued focus adjustment finish before moving
    // away from its focused link and recording the skip-link scroll baseline.
    await page.evaluate(
      () =>
        new Promise<void>(resolve =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              resolve()
            })
          )
        )
    )
    await page.evaluate(() => {
      window.scrollTo({ top: 1000, behavior: 'instant' })
    })
    const before = await page.evaluate(() => scrollY)

    await skipLink.focus()
    await expect(skipLink).toBeFocused()
    await expect(skipLink).toHaveCSS('position', 'fixed')
    await page.evaluate(
      () =>
        new Promise<void>(resolve =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              resolve()
            })
          )
        )
    )
    expect(await page.evaluate(() => scrollY)).toBeCloseTo(before, 0)
  })
}

for (const width of [390, 1440]) {
  for (const scale of [100, 200]) {
    test(`v1 portfolio tabs wrap and retain keyboard selection at ${width}px / ${scale}%`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
      await readingPreferences(page, scale)
      await openArchive(page, '/v1/portfolio/')
      const tabs = page.getByRole('tab')
      const project = page.locator('a[href="/v1/portfolio/nebular/"]').first()

      await expectTextFits(project)
      await tabs.first().scrollIntoViewIfNeeded()
      await expectTextFits(tabs)
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await tabs.first().focus()
      await page.keyboard.press('ArrowRight')
      await expect(tabs.nth(1)).toBeFocused()
      await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
      await page.keyboard.press('Home')
      await expect(tabs.first()).toBeFocused()
      await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
    })
  }
}
