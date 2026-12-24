import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { overflowingCopy, waitForImages } from '../helpers/rendering'

for (const theme of ['light', 'dark']) {
  test(`footer distinguishes a parent section from the current page in ${theme}`, async ({ page }) => {
    await page.addInitScript(value => {
      localStorage.setItem('theme', value)
    }, theme)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/blog/')
    const footer = page.locator('[data-site-footer]')
    const blog = footer.getByRole('link', { name: 'Blog', exact: true })
    const activeColor = await blog.evaluate(link => getComputedStyle(link).color)

    await page.goto('/blog/git-best-practices-for-calm-collaboration/')
    await expect(blog).toHaveAttribute('aria-current', 'true')
    await expect(blog).toHaveCSS('color', activeColor)
    await expect(blog).toHaveCSS('text-decoration-line', 'underline')
    await expect(footer.locator('[aria-current="page"]')).toHaveCount(0)
    await blog.click()
    await expect(page).toHaveURL('/blog/')
    await expect(blog).toHaveAttribute('aria-current', 'page')
    await expect(footer.locator('[aria-current="true"]')).toHaveCount(0)
  })
}

test('footer preserves profile identity, source links, and navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/speaking/')
  const footer = page.locator('[data-site-footer]')

  // v6 moved the invitation out of the footer and into the contact panel that closes each content route.
  await expect(footer.locator('a[href^="mailto:"]')).toHaveCount(0)
  await expect(footer.locator('a[href*="/work-with-me/#start"]')).toHaveCount(0)
  await expect(footer.locator('a[href="https://santi020k.com"]')).toHaveAccessibleName('Santiago Molina — santi020k')
  await expect(footer.locator('a[href="https://github.com/santi020k"]')).toHaveAttribute('rel', /\bme\b/)
  await expect(footer.locator('.maker-footer-resume')).toHaveAttribute('href', '/resume/')
  const zero = footer.locator('.maker-footer-zero')
  await expect(zero).toHaveAttribute('alt', '')
  await expect(zero).toHaveAttribute('loading', 'lazy')
  await zero.scrollIntoViewIfNeeded()
  await waitForImages(zero)

  const versionLink = footer.locator('.maker-footer-version')
  const visibleVersion = (await versionLink.innerText()).trim()

  expect(visibleVersion).toMatch(/^v\d+\.\d+\.\d+/u)
  await expect(versionLink).toHaveAccessibleName(`${visibleVersion} — Website source`)

  const reportIssue = footer.getByRole('link', { name: 'Report an issue', exact: true })
  await expect(reportIssue).toHaveAttribute('href', 'https://github.com/santi020k/website/issues/new/choose')
  await expect(reportIssue).toHaveAttribute('target', '_blank')
  await expect(reportIssue).toHaveAttribute('rel', 'noopener noreferrer')
  await reportIssue.focus()
  await expect(reportIssue).toBeFocused()

  await footer.locator('a[href="/about/"]').click()
  await expect(page).toHaveURL(/\/about\/$/)
  await expect(footer.locator('a[aria-current="page"]')).toHaveText('About')
})

test('the footer stays in place when a reader jumps to the end of the page', async ({ page }) => {
  await page.goto('/speaking/')
  await page.evaluate(() => document.fonts.ready)
  const pageHeight = () => page.evaluate(() => document.documentElement.scrollHeight)
  const before = await pageHeight()

  await page.locator('[data-site-footer] a').last().scrollIntoViewIfNeeded()
  // The panel above the footer is drawn once it comes near, a frame or two after the jump.
  await page.evaluate(
    () =>
      new Promise<void>(resolve => {
        requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      })
  )
  expect(Math.abs((await pageHeight()) - before)).toBeLessThanOrEqual(1)
})

test('contact panel above the footer preserves contact destinations and keyboard order', async ({
  page,
  browserName
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/speaking/')
  const contact = page.getByRole('region', { name: 'Let’s talk.' })
  const start = contact.getByRole('link', { name: 'Start a conversation' })
  const calendar = contact.locator('a[href="https://calendar.app.google/pQyPiv1yMViZUEcj8"]')
  const email = contact.locator('a[href="mailto:hi@santi020k.com"]')

  await expect(page.locator('[data-mono-contact]')).toHaveCount(1)
  await expect(start).toHaveAttribute('href', '/work-with-me/#start')
  await expect(calendar).toHaveAttribute('rel', /noopener/)
  await expect(calendar).toHaveAttribute('target', '_blank')
  await expect(email).toBeVisible()

  // The panel is the last section before the footer, which rises over its foot.
  const followedByFooter = await contact.evaluate(element => {
    const footer = document.querySelector('[data-site-footer]')
    const panelTop = element.getBoundingClientRect().top
    return (
      footer !== null &&
      Boolean(element.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING) &&
      footer.getBoundingClientRect().top > panelTop
    )
  })
  expect(followedByFooter).toBe(true)

  await start.focus()
  await expect(start).toBeFocused()
  // Safari on macOS uses Option-Tab to include links in keyboard navigation.
  await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
  await expect(calendar).toBeFocused()
  await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
  await expect(email).toBeFocused()
})

test('utility routes end on the footer alone, with the directory and legal links', async ({ page }) => {
  await page.goto('/privacy/')
  const footer = page.locator('[data-site-footer]')
  await expect(page.locator('[data-mono-contact]')).toHaveCount(0)
  await expect(page.locator('[data-site-footer]')).toHaveCount(1)
  await expect(footer.locator('a[href="/speaking/"]')).toBeVisible()
  await expect(footer.locator('a[href="/resume/"]').first()).toBeVisible()
  await expect(footer.locator('a[aria-current="page"]')).toHaveText('Privacy')
})

test.describe('Contact panel pointer feedback', () => {
  test.use({ isMobile: false, hasTouch: false })

  for (const theme of ['light', 'dark'] as const) {
    test(`contact rows stay stationary and support keyboard and reduced motion in ${theme}`, async ({
      page,
      browserName
    }) => {
      await page.addInitScript(value => {
        localStorage.setItem('theme', value)
      }, theme)
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'no-preference' })
      await page.goto('/speaking/')
      const contact = page.locator('[data-mono-contact]')
      const action = contact.locator('[data-mono-contact-link]').first()
      const email = contact.locator('[data-mono-contact-link][href^="mailto:"]')
      const rule = action.locator('[data-roll]').first()
      const track = action.locator('[data-arrow-track]')

      await contact.scrollIntoViewIfNeeded()
      await action.scrollIntoViewIfNeeded()
      // Keyboard focus can scroll the viewport without moving the row's layout.
      const readActionLayout = () =>
        action.evaluate(element => {
          const bounds = element.getBoundingClientRect()
          return {
            x: bounds.left + window.scrollX,
            y: bounds.top + window.scrollY,
            width: bounds.width,
            height: bounds.height
          }
        })
      await page.mouse.move(0, 0)
      const resting = await readActionLayout()
      // Firefox keeps a fractional scroll offset that is not a whole 1/60px layout unit, so once
      // focus scrolls the page, top + scrollY can differ from the resting sum in the fourth decimal
      // (9659.06622 against 9659.06641) while the row has not moved.
      const restingLayout = { ...resting, y: expect.closeTo(resting.y, 2) }
      const restingRule = await rule.evaluate(element => getComputedStyle(element).backgroundSize)
      await action.hover()
      await expect(rule).not.toHaveCSS('background-size', restingRule)
      await expect(track).toHaveCSS('animation-duration', '0.48s')
      await expect.poll(() => track.evaluate(element => element.getAnimations()[0]?.playState)).toBe('finished')
      expect(await readActionLayout()).toEqual(restingLayout)
      const edgesRemainClickable = await action.evaluate(element => {
        const bounds = element.getBoundingClientRect()
        return [
          { x: bounds.right - 1, y: bounds.top + bounds.height / 2 },
          { x: bounds.left + bounds.width / 2, y: bounds.bottom - 1 }
        ].map(point => document.elementFromPoint(point.x, point.y)?.closest('a') === element)
      })
      expect(edgesRemainClickable).toEqual([true, true])

      await contact.getByRole('heading', { level: 2 }).hover()
      await expect(rule).toHaveCSS('background-size', restingRule)
      await email.focus()
      await page.keyboard.press(
        browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Shift+Tab' : 'Shift+Tab'
      )
      await expect(action).toBeFocused()
      await expect(action).toHaveCSS('outline-style', 'solid')
      await expect(rule).not.toHaveCSS('background-size', restingRule)
      expect(await readActionLayout()).toEqual(restingLayout)
      await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
      await expect(email).toBeFocused()
      await expect(email).toHaveCSS('outline-style', 'solid')

      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.keyboard.press(
        browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Shift+Tab' : 'Shift+Tab'
      )
      await expect(action).toBeFocused()
      await expect(action).toHaveCSS('outline-style', 'solid')
      expect(await readActionLayout()).toEqual(restingLayout)
      await expect(track).toHaveCSS('animation-name', 'none')
      await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
      await expect(email).toBeFocused()
      await expect(email.locator('[data-arrow-track]')).toHaveCSS('animation-name', 'none')
    })
  }
})

for (const theme of ['light', 'dark']) {
  test(`footer has readable, accessible layouts in ${theme} mode`, async ({ page }) => {
    await page.addInitScript(value => {
      localStorage.setItem('theme', value)
    }, theme)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')

    for (const width of [320, 375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      const footer = page.locator('[data-site-footer]')
      await footer.scrollIntoViewIfNeeded()
      for (const element of await footer.locator('a, p').all()) {
        const bounds = await element.boundingBox()
        expect(bounds).not.toBeNull()
        expect(bounds?.x).toBeGreaterThanOrEqual(0)
        expect((bounds?.x ?? width) + (bounds?.width ?? width)).toBeLessThanOrEqual(width)
      }
      await expectNoUnexpectedAccessibilityViolations(page)
    }
  })
}

for (const theme of ['light', 'dark'] as const) {
  test(`footer stays readable with enlarged text in ${theme} mode`, async ({ page }) => {
    await page.addInitScript(value => {
      localStorage.setItem('theme', value)
    }, theme)
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })

    for (const path of ['/about/', '/blog/', '/speaking/', '/privacy/']) {
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 })
        await page.goto(path)
        await page.evaluate(async () => {
          document.documentElement.style.fontSize = '200%'
          await document.fonts.ready
        })

        // Content routes close on the contact panel; utility routes such as /privacy/ end on the footer.
        const contact = page.getByRole('region', { name: 'Let’s talk.' })

        await expect(contact.getByRole('link')).toHaveCount(path === '/privacy/' ? 0 : 3)
        // Measures painted copy only: a split title's screen-reader label is laid out on one line.
        const clipped = await overflowingCopy(page.locator('[data-site-footer], [data-mono-contact]'), 'p, h2, a')

        expect(clipped, `${path} at ${width}px with enlarged text`).toEqual([])
        for (const link of await contact.getByRole('link').all()) {
          await link.focus()
          await expect(link).toBeFocused()
          await expect(link).toHaveCSS('outline-style', 'solid')
        }
      }
    }
  })
}

for (const locale of ['en', 'es'] as const) {
  test(`footer and contact panel keep whole words and separated touch targets in ${locale}`, async ({ page }) => {
    await page.goto(locale === 'es' ? '/es/about/' : '/about/')
    const footer = page.locator('[data-site-footer]')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const width of [320, 390, 768, 1440]) {
      for (const textSize of [100, 200]) {
        await page.setViewportSize({ width, height: 1000 })
        await page.evaluate(async size => {
          document.documentElement.style.fontSize = `${size}%`
          await document.fonts.ready
        }, textSize)
        // The footer's display type is the wordmark and its column labels; the panel's is its heading.
        const brokenWords = await page
          .locator(
            '[data-site-footer] .maker-footer-wordmark, [data-site-footer] .maker-footer-label, #home-contact-heading'
          )
          .evaluateAll(elements =>
            elements.flatMap(element => {
              const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
              const broken: string[] = []
              let node = walker.nextNode()
              while (node) {
                for (const match of (node.textContent ?? '').matchAll(/[\p{L}]+/gu)) {
                  const range = document.createRange()
                  range.setStart(node, match.index)
                  range.setEnd(node, match.index + match[0].length)
                  const lines = new Set(
                    [...range.getClientRects()].filter(rect => rect.width > 0).map(rect => Math.round(rect.y))
                  )
                  if (lines.size > 1) broken.push(match[0])
                }
                node = walker.nextNode()
              }
              return broken
            })
          )
        expect(brokenWords, `${locale}: ${width}px / ${textSize}%`).toEqual([])
        const overlaps = await footer.evaluate(element => {
          const links = [...element.querySelectorAll('a')]
          return links.flatMap((link, index) => {
            const box = link.getBoundingClientRect()
            return links
              .slice(index + 1)
              .filter(other => {
                const next = other.getBoundingClientRect()
                return (
                  Math.min(box.right, next.right) - Math.max(box.left, next.left) > 1 &&
                  Math.min(box.bottom, next.bottom) - Math.max(box.top, next.top) > 1
                )
              })
              .map(other => `${link.textContent} / ${other.textContent}`)
          })
        })
        expect(overlaps).toEqual([])
        for (const link of await footer.locator('a').all()) {
          const bounds = await link.boundingBox()
          expect(bounds?.height).toBeGreaterThanOrEqual(44)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
    }
  })
}

test.describe('Footer without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  for (const prefix of ['', '/es']) {
    test(`the contact panel opens the localized intake from ${prefix || '/'} without JavaScript`, async ({ page }) => {
      await page.goto(`${prefix}/about/`)
      await page.locator('[data-mono-contact] .mono-pill').click()
      await expect(page).toHaveURL(`${prefix}/work-with-me/#start`)
      await expect(page.locator('#start')).toBeVisible()
    })
  }
})

// The footer rises over the contact panel (home and About) on an arc that is deepest as it enters.
// The panel has to reach under the whole arc, or the corners uncover the page canvas behind it.
test.describe('Footer over the contact panel', () => {
  for (const path of ['/', '/about/']) {
    test(`footer corners stay on the contact panel at the deepest arc on ${path}`, async ({ page }) => {
      await page.goto(path)
      for (const width of [375, 1440]) {
        await page.setViewportSize({ width, height: 900 })
        const clearance = await page.evaluate(() => {
          const footer = document.querySelector<HTMLElement>('[data-site-footer]')
          const contact = document.querySelector('[data-mono-contact]')
          if (!footer || !contact) return null
          footer.style.setProperty('--footer-rise', '1')
          const depth = Number.parseFloat(getComputedStyle(footer).borderTopLeftRadius.split(' ').at(-1) ?? '')
          return contact.getBoundingClientRect().bottom - footer.getBoundingClientRect().top - depth
        })
        expect(clearance, `${path} at ${width}px`).not.toBeNull()
        expect(clearance, `${path} at ${width}px`).toBeGreaterThanOrEqual(-0.5)
      }
    })
  }
})
