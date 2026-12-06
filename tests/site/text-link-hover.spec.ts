import { expect, type Locator, test } from '@playwright/test'

// v6 motion keeps moving content after load and after each scroll (letters rise, revealed groups
// slide up 100px), so measure a link only once its box has held still for about a second.
const settledBox = async (locator: Locator) => {
  let previous = await locator.boundingBox()
  let stillReads = 0
  const holdsStill = async () => {
    const next = await locator.boundingBox()

    stillReads = JSON.stringify(next) === JSON.stringify(previous) ? stillReads + 1 : 0
    previous = next
    return stillReads >= 4
  }

  await expect.poll(holdsStill, { intervals: [250], timeout: 15_000 }).toBe(true)
  return previous
}

// A text link that a Lumen reveal moves also carries the reveal's opacity and transform
// transitions (styles/partials/mono.css), so read the duration of its own color feedback.
const transitionDuration = (locator: Locator, property: string) =>
  locator.evaluate((element, name) => {
    const style = getComputedStyle(element)
    const durations = style.transitionDuration.split(', ')
    const index = style.transitionProperty.split(', ').indexOf(name)

    return index === -1 ? 'none' : durations[index % durations.length]
  }, property)

// v6 home text actions: the stage's "See selected work", the about and recommendations links,
// then the footer's text links.
const textActions = [
  '[data-mono-hero-link]',
  '[data-home-about] a[data-text-link]',
  '[data-home-testimonials] a[data-text-link]',
  '.maker-footer-version',
  '.maker-footer-resume',
  '.maker-footer-navigation a[href="/about/"]',
  '.maker-footer-social a',
  '.maker-footer-colophon nav a'
]

test.describe('Pointer text-link feedback', () => {
  test.use({ isMobile: false, hasTouch: false })

  for (const theme of ['light', 'dark'] as const) {
    test(`text links reveal their underline slowly and preserve their icons in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.addInitScript(value => {
        localStorage.setItem('theme', value)
      }, theme)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.goto('/')
      // v6 text actions lead with the exchanging arrow instead of the v5 plus.
      await expect(page.locator('[data-mono-hero-link] [data-arrow-exchange]')).toHaveCount(1)
      await expect(page.locator('[data-mono-hero-link] .lucide-plus')).toHaveCount(0)
      await expect(page.locator('.maker-footer-resume [data-arrow-exchange]')).toHaveCount(1)

      for (const selector of textActions) {
        const link = page.locator(selector).first()
        const label = link.locator('[data-text-link-label]')
        await link.scrollIntoViewIfNeeded()
        // Scroll-scrubbed motion (the footer's rise) catches up on the next frame; measure after it.
        await page.evaluate(
          () =>
            new Promise<void>(resolve => {
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  resolve()
                })
              })
            })
        )
        await page.mouse.move(0, 0)
        await expect(label).toHaveCSS('background-size', '0% 1px')
        const before = await settledBox(link)
        const icons = await link.locator('svg').evaluateAll(elements => elements.map(element => element.outerHTML))
        await expect.poll(() => transitionDuration(link, 'color')).toBe('0.48s')
        await expect(label).toHaveCSS('transition-duration', '0.48s')
        await expect(label).toHaveCSS('transition-property', 'background-size')

        await link.hover()
        await expect(label).toHaveCSS('background-size', '100% 1px')
        await expect(link).toHaveCSS('text-decoration-line', 'none')
        expect(await link.boundingBox()).toEqual(before)
        expect(await link.locator('svg').evaluateAll(elements => elements.map(element => element.outerHTML))).toEqual(
          icons
        )

        await page.mouse.move(0, 0)
        await expect(label).toHaveCSS('background-size', '0% 1px')
        expect(await link.boundingBox()).toEqual(before)
      }

      // The current page remains identifiable even while another link is hovered.
      await expect(page.locator('.maker-footer-navigation [aria-current="page"]')).toHaveCSS(
        'text-decoration-line',
        'underline'
      )
    })
  }
})

test('text links retain keyboard focus, native navigation and reduced-motion feedback', async ({ page }) => {
  await page.goto('/')
  const link = page.getByRole('link', { name: 'See selected work', exact: true })
  const label = link.locator('[data-text-link-label]')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await link.focus()
  await expect(link).toHaveCSS('outline-style', 'solid')
  await expect(link).toHaveCSS('transition-property', 'none')
  await expect(label).toHaveCSS('transition-property', 'none')
  await expect(label).toHaveCSS('background-size', '100% 1px')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/portfolio/')
})

test('blog section actions share the text-link treatment', async ({ page }) => {
  await page.goto('/blog/')
  const link = page.locator('[data-blog-series-browse][data-text-link]')
  const label = link.locator('[data-text-link-label]')
  await link.focus()
  await expect(label).toHaveCSS('background-size', '100% 1px')
  await expect(label).toHaveCSS('transition-duration', '0.48s')
  await expect(link).toHaveCSS('outline-style', 'solid')
})

test('touch navigation keeps the arrow and avoids a sticky hover underline', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  try {
    await page.goto('/')
    const link = page.getByRole('link', { name: 'See selected work', exact: true })
    await link.hover()
    await expect(link.locator('[data-text-link-label]')).toHaveCSS('background-size', '0% 1px')
    await expect(link.locator('[data-arrow-exchange]')).toBeVisible()
    await link.tap()
    await expect(page).toHaveURL('/portfolio/')
  } finally {
    await context.close()
  }
})

test('forced colors retain a visible underline for keyboard focus', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  await page.goto('/')
  const link = page.getByRole('link', { name: 'See selected work', exact: true })
  await link.focus()
  await expect(link.locator('[data-text-link-label]')).toHaveCSS('text-decoration-line', 'underline')
  await expect(link).toHaveCSS('outline-style', 'solid')
})
