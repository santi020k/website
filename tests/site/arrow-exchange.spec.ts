import { expect, type Locator, type Page, test } from '@playwright/test'

// The v6 stage openings (openings.css) raise their actions from `opacity: 0` and 1.125rem below,
// so an action is not still until its opening ends, and the openings wait while the first-visit
// greeting covers the page. Wait for the greeting to be gone and the element to be fully shown
// and stationary across two frames before measuring or focusing it.
const settle = async (page: Page, target: Locator) => {
  await expect(page.locator('html')).not.toHaveAttribute('data-intro', '')
  await expect
    .poll(() =>
      target.evaluate(async element => {
        const read = () => JSON.stringify(element.getBoundingClientRect())
        const before = read()

        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))

        return (
          element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) &&
          getComputedStyle(element).opacity === '1' &&
          before === read()
        )
      })
    )
    .toBe(true)
}

// v6 discs (work cards, the header contact pill) rotate their arrow 45° on hover, which grows the
// arrow's bounding box without changing its layout. So the footprint is the layout box, and each
// glyph is measured from the arrow's centre, which that rotation leaves in place.
const arrowPosition = (arrow: Locator) =>
  arrow.evaluate(element => {
    const bounds = element.getBoundingClientRect()
    const centre = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
    const size = element instanceof HTMLElement ? { width: element.offsetWidth, height: element.offsetHeight } : null
    const glyphs = [...element.querySelectorAll('[data-arrow-glyph]')].map(glyph => {
      const rect = glyph.getBoundingClientRect()

      return { x: rect.x + rect.width / 2 - centre.x, y: rect.y + rect.height / 2 - centre.y }
    })

    return { bounds: { x: centre.x, y: centre.y, width: size?.width, height: size?.height }, glyphs }
  })

test.describe('Pointer arrow exchange', () => {
  test.use({ isMobile: false, hasTouch: false })

  for (const [surface, selectors] of Object.entries({
    hero: ['[data-mono-hero-link]', '[data-mono-hero-scroll]'],
    cards: ['[data-mono-work-card]', '[data-mono-service]', '[data-mono-writing-row]', '.mono-text-link'],
    contact: ['[data-mono-contact-link][href^="https:"]', '[data-mono-contact-link][href^="mailto:"]'],
    footer: ['.maker-footer-resume', '.maker-footer-social a', '.maker-footer-version']
  })) {
    test(`homepage ${surface} links exchange their arrows without changing their footprint`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.goto('/')

      for (const selector of selectors) {
        const arrow = page
          .locator(selector)
          .first()
          .locator('[data-arrow-exchange]')
          .or(page.locator(`${selector}[data-arrow-exchange]`).first())
        await expect(arrow).toHaveCount(1)
        const action = arrow.locator('xpath=ancestor::a[1]')
        await action.scrollIntoViewIfNeeded()
        await page.mouse.move(0, 0)
        await settle(page, action)
        const resting = await arrowPosition(arrow)
        const track = arrow.locator('[data-arrow-track]')

        await action.hover()
        await expect(track).toHaveCSS('animation-duration', '0.48s')
        await expect.poll(() => track.evaluate(element => element.getAnimations()[0]?.playState)).toBe('finished')
        const settled = await arrowPosition(arrow)

        expect(settled.glyphs[1]?.x, selector).toBeCloseTo(resting.glyphs[0]?.x ?? Number.NaN, 2)
        expect(settled.glyphs[1]?.y, selector).toBeCloseTo(resting.glyphs[0]?.y ?? Number.NaN, 2)
        expect(settled.bounds.width, selector).toEqual(resting.bounds.width)
        expect(settled.bounds.height, selector).toEqual(resting.bounds.height)
        await expect(arrow).toHaveAttribute('aria-hidden', 'true')
        await page.mouse.move(0, 0)
        await expect(track).toHaveCSS('transform', 'none')
      }
    })
  }

  for (const path of [
    '/',
    '/about/',
    '/work/',
    '/projects/',
    '/portfolio/',
    '/blog/',
    '/speaking/',
    '/technologies/',
    '/history/',
    '/travel/',
    '/resume/',
    '/portfolio/lumen-ui/',
    '/blog/migrate-eslint-8-or-less-to-eslint-9/'
  ]) {
    test(`navigation arrows are connected on ${path}`, async ({ page }) => {
      await page.goto(path)
      const missing = await page
        .locator('a svg[class*="lucide-arrow-"]')
        .evaluateAll(arrows =>
          arrows
            .filter(arrow => !arrow.closest('[data-arrow-exchange]'))
            .map(arrow => arrow.closest('a')?.getAttribute('href'))
        )

      expect(missing).toEqual([])
      // An arrow belongs to an interactive element, or it is a decorative indicator (hidden from
      // assistive technology) inside a card whose link drives it, or a disabled pager placeholder.
      const unowned = await page.locator('main [data-arrow-exchange]').evaluateAll(arrows =>
        arrows
          .filter(arrow => {
            if (arrow.closest('a, button, summary, [data-arrow-owner], [data-pagination-placeholder]')) return false
            const indicator = arrow.parentElement?.closest('[aria-hidden="true"]')

            return !indicator?.closest('li, article')?.querySelector('a[href]')
          })
          .map(arrow => arrow.outerHTML)
      )

      expect(unowned).toEqual([])
      await page.emulateMedia({ reducedMotion: 'no-preference' })

      // The home scroll cue turns `visibility: hidden` while the pinned stage fades it, so a lazy
      // `:visible` `.first()` can focus one link and then assert on another. Pin the first focusable
      // arrow link by its index and use that one element for the whole check. Scroll reveals only
      // fade (opacity), which leaves a link focusable, so opacity is not part of the choice.
      await expect(page.locator('html')).not.toHaveAttribute('data-intro', '')
      const findIndex = () =>
        page
          .locator('main a')
          .evaluateAll(links =>
            links.findIndex(link =>
              [...link.querySelectorAll('[data-arrow-exchange]')].some(arrow =>
                arrow.checkVisibility({ checkVisibilityCSS: true })
              )
            )
          )
      await expect.poll(findIndex, path).toBeGreaterThanOrEqual(0)
      const action = page.locator('main a').nth(await findIndex())
      await action.focus()
      await expect(action).toBeFocused()
      await expect(action.locator('[data-arrow-track]').first()).toHaveCSS('animation-duration', '0.48s')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await expect(action.locator('[data-arrow-track]').first()).toHaveCSS('animation-name', 'none')
    })
  }

  test('Markdown reference arrows use the same exchange without moving the reference row', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/blog/migrate-eslint-8-or-less-to-eslint-9/')
    for (const direction of ['right', 'up-right']) {
      const arrow = page.locator(`[data-reference-link] [data-arrow-exchange="${direction}"]`).first()
      const action = arrow.locator('xpath=ancestor::a[1]')
      await action.scrollIntoViewIfNeeded()
      await page.mouse.move(0, 0)
      const resting = await arrowPosition(arrow)
      await action.hover()
      const track = arrow.locator('[data-arrow-track]')
      await expect(track).toHaveCSS('animation-duration', '0.48s')
      await expect.poll(() => track.evaluate(element => element.getAnimations()[0]?.playState)).toBe('finished')
      const settled = await arrowPosition(arrow)

      expect(settled.bounds).toEqual(resting.bounds)
      expect(settled.glyphs[1]?.x).toBeCloseTo(resting.glyphs[0]?.x ?? Number.NaN, 2)
      expect(settled.glyphs[1]?.y).toBeCloseTo(resting.glyphs[0]?.y ?? Number.NaN, 2)
      await page.mouse.move(0, 0)
      await expect(track).toHaveCSS('transform', 'none')
    }
  })

  test('card links animate their arrow on keyboard focus', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/portfolio/')
    const row = page.locator('[data-portfolio-row]').first()
    await row.focus()
    await expect(row.locator('[data-arrow-track]')).toHaveCSS('animation-duration', '0.48s')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(row.locator('[data-arrow-track]')).toHaveCSS('animation-name', 'none')
  })

  test('stretched card links turn their decorative arrow on keyboard focus', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/blog/')
    const card = page.locator('[data-blog-series-row]').first()
    const indicator = card.locator('[data-blog-series-arrow]')
    await expect(indicator).toHaveAttribute('aria-hidden', 'true')
    await expect(indicator).toHaveCSS('rotate', 'none')
    await card.locator('[data-blog-series-link]').focus()
    await expect(indicator).toHaveCSS('rotate', '45deg')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect
      .poll(() => indicator.evaluate(element => Number.parseFloat(getComputedStyle(element).transitionDuration)))
      .toBeLessThanOrEqual(0.001)
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`action arrows exchange slowly without moving the button in ${theme}`, async ({ page }) => {
      await page.addInitScript(value => {
        localStorage.setItem('theme', value)
      }, theme)
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.goto('/')

      for (const selector of ['[data-mono-hero-link]', '.site-nav-contact']) {
        const action = page.locator(selector).first()
        const arrow = action.locator('[data-arrow-exchange]')
        const track = arrow.locator('[data-arrow-track]')
        await settle(page, action)
        const resting = await arrowPosition(arrow)
        const buttonBounds = await action.boundingBox()

        await action.hover()
        await expect(track).toHaveCSS('animation-duration', '0.48s')
        await expect.poll(() => track.evaluate(element => element.getAnimations()[0]?.playState)).toBe('finished')
        const settled = await arrowPosition(arrow)

        expect(settled.glyphs[1]?.x).toBeCloseTo(resting.glyphs[0]?.x ?? Number.NaN, 2)
        expect(settled.glyphs[1]?.y).toBeCloseTo(resting.glyphs[0]?.y ?? Number.NaN, 2)
        // The header pill's disc ends its hover rotated 45°. Firefox snaps a transformed box to its
        // 1/60px layout unit, so the rotated box's centre can sit up to half that unit (≈0.008px)
        // from the resting one; the layout size stays exact.
        expect(settled.bounds, selector).toEqual({
          ...resting.bounds,
          x: expect.closeTo(resting.bounds.x, 1),
          y: expect.closeTo(resting.bounds.y, 1)
        })
        expect(await action.boundingBox(), selector).toEqual(buttonBounds)
        await expect(arrow).toHaveAttribute('aria-hidden', 'true')

        // Leaving and quickly returning must restart cleanly with one centered arrow.
        await page.mouse.move(0, 0)
        await expect(track).toHaveCSS('transform', 'none')
        await expect.poll(() => arrowPosition(arrow), selector).toEqual(resting)
        await action.hover()
        await page.mouse.move(0, 0)
        await expect(track).toHaveCSS('transform', 'none')
      }
    })
  }
})

test('keyboard focus exchanges the arrow and keeps native link navigation', async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const primary = page.locator('[data-home-hero] [data-mono-hero-actions] .mono-pill')
  const secondary = page.locator('[data-home-hero] [data-mono-hero-link]')

  await settle(page, secondary)
  await primary.focus()
  await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
  await expect(secondary).toBeFocused()
  await expect(primary).toHaveAccessibleName('Let’s talk')
  await expect(secondary).toHaveAccessibleName('See selected work')
  await expect(secondary).toHaveCSS('outline-style', 'solid')
  await expect(secondary.locator('[data-arrow-track]')).toHaveCSS('animation-duration', '0.48s')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/portfolio/')
})

test('downward and shared button arrows preserve their direction and reduced-motion behavior', async ({ page }) => {
  for (const { path, selector, direction } of [
    { path: '/work/', selector: 'main a.mono-pill:has([data-arrow-exchange="down"])', direction: 'down' },
    { path: '/blog/', selector: '[data-pager-next]', direction: 'right' },
    { path: '/speaking/', selector: '[data-speaking-brief] a.mono-pill', direction: 'up-right' }
  ]) {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(path)
    const action = page.locator(selector).first()
    const arrow = action.locator('[data-arrow-exchange]')
    const track = arrow.locator('[data-arrow-track]')

    await expect(arrow, path).toHaveAttribute('data-arrow-exchange', direction)
    await action.scrollIntoViewIfNeeded()
    await settle(page, action)
    await action.focus()
    await expect(track).toHaveCSS('animation-duration', '0.48s')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(track).toHaveCSS('animation-name', 'none')
    await expect(track).toHaveCSS('transform', 'none')
    await action.focus()
    await expect(track).toHaveCSS('animation-name', 'none')
  }
})

test('touch input leaves arrows still and buttons remain usable at mobile widths', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } })
  const page = await context.newPage()

  try {
    await page.goto('/')
    const action = page.locator('[data-home-hero] [data-mono-hero-link]')
    const track = action.locator('[data-arrow-track]')
    await settle(page, action)

    await action.hover()
    await expect(track).toHaveCSS('animation-name', 'none')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await action.tap()
    await expect(page).toHaveURL('/portfolio/')
  } finally {
    await context.close()
  }
})
