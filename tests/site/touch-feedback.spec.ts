import { expect, type Page, test } from '@playwright/test'

import { touch } from '../helpers/touch'

test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

const openMenu = async (page: Page) => {
  const panel = page.locator('[data-mobile-nav-panel]')

  await page.locator('[data-mobile-nav-toggle]').tap()
  await expect(panel).toBeVisible()
  await expect.poll(() => panel.evaluate(element => element.getAnimations({ subtree: true }).length)).toBe(0)

  return panel
}

test('a tapped header control returns to rest instead of keeping its hover look', async ({ page }) => {
  await page.goto('/')

  const toggle = page.locator('[data-theme-toggle-btn]:visible').first()
  const resting = await toggle.evaluate(element => getComputedStyle(element).backgroundColor)

  await touch(toggle, 'pointerdown')
  await expect(toggle).toHaveAttribute('data-pressed', '')
  await expect(toggle).not.toHaveCSS('background-color', resting)
  await touch(toggle, 'pointerup')
  await expect(toggle).not.toHaveAttribute('data-pressed')
  await expect(toggle).toHaveCSS('background-color', resting)

  // A real tap leaves `:hover` behind on touch screens; the look must not stay with it. An engine
  // that still reports a hovering pointer while touch is emulated keeps the pointer's style.
  if (!(await page.evaluate(() => matchMedia('(hover: none)').matches))) return

  await toggle.tap()
  await expect(toggle).not.toHaveAttribute('data-pressed')
  await expect(toggle).toHaveCSS('background-color', resting)
})

test('an index row answers a press and lets go when the finger starts to scroll', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/blog/')

  const row = page.locator('a[data-index-row]').first()
  const title = row.locator('[data-index-title]').first()

  await row.scrollIntoViewIfNeeded()

  const resting = await title.evaluate(element => getComputedStyle(element).color)

  await touch(row, 'pointerdown')
  await expect(title).not.toHaveCSS('color', resting)
  await touch(row, 'pointercancel')
  await expect(row).not.toHaveAttribute('data-pressed')
  await expect(title).toHaveCSS('color', resting)
})

test('the menu crosses its two rules into a close mark and back', async ({ page }) => {
  await page.goto('/')

  const rules = page.locator('[data-mobile-nav-menu-icon] > span')
  const angles = () =>
    rules.evaluateAll(elements =>
      elements.map(element => {
        const { a, b } = new DOMMatrix(getComputedStyle(element).transform)

        return Math.round((Math.atan2(b, a) * 180) / Math.PI)
      })
    )

  await openMenu(page)
  await expect.poll(angles).toEqual([45, -45])
  await page.locator('[data-mobile-nav-toggle]').tap()
  await expect(page.locator('[data-mobile-nav-panel]')).toBeHidden()
  await expect.poll(angles).toEqual([0, 0])
})

test('a page chosen in the menu replaces it without showing the page being left', async ({ page }) => {
  await page.goto('/')

  const panel = await openMenu(page)

  // Record whether the menu still covers the outgoing page when the new document takes over.
  await page.evaluate(() => {
    document.addEventListener(
      'astro:before-swap',
      () => {
        const menu = document.querySelector<HTMLElement>('[data-mobile-nav-panel]')
        const link = document.querySelector('[data-mobile-nav-link][data-pressed]')

        sessionStorage.setItem('menu-hand-off', `${menu?.hidden === false}:${link?.getAttribute('href')}`)
      },
      { once: true }
    )
  })
  await panel.locator('a[href="/work/"]').tap()
  await expect(page).toHaveURL('/work/')
  expect(await page.evaluate(() => sessionStorage.getItem('menu-hand-off'))).toBe('true:/work/')

  await expect(page.locator('[data-mobile-nav-panel]')).toBeHidden()
  await expect(page.locator('html')).not.toHaveAttribute('data-menu-navigation')
  await expect(page.locator('html')).not.toHaveClass(/mobile-nav-open/u)
  await expect(page.locator('[data-mobile-nav-toggle]')).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('[data-pressed]')).toHaveCount(0)
})

test('going back with the menu open closes it', async ({ page }) => {
  await page.goto('/')
  await (await openMenu(page)).locator('a[href="/work/"]').tap()
  await expect(page).toHaveURL('/work/')
  await expect(page.locator('html')).not.toHaveAttribute('data-menu-navigation')
  await openMenu(page)
  await page.goBack()
  await expect(page).toHaveURL('/')
  await expect(page.locator('[data-mobile-nav-panel]')).toBeHidden()
  await expect(page.locator('html')).not.toHaveClass(/mobile-nav-open/u)
})
