import { expect, type Page, test } from '@playwright/test'

const toggle = (page: Page) => page.locator('[data-site-footer] [data-ui-motion-toggle]')

const pageHeight = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight)

test('the footer pauses every animation and keeps the choice on later pages', async ({ page }) => {
  await page.goto('/')

  const root = page.locator('html')
  const button = toggle(page)
  const shelf = page.locator('[data-mono-shelf-track]')

  await expect(button).toHaveAccessibleName('Pause motion')
  await expect(button).toHaveAttribute('aria-pressed', 'false')

  const tallShelf = await shelf.evaluate(element => element.clientHeight)

  await button.click()
  await expect(root).toHaveAttribute('data-ui-motion', 'reduce')
  await expect(button).toHaveAttribute('aria-pressed', 'true')

  // The scroll scenes give their long tracks back, so nobody scrolls past cards that stand still.
  await expect.poll(() => shelf.evaluate(element => element.clientHeight)).toBeLessThan(tallShelf / 2)
  await expect
    .poll(() =>
      page.evaluate(() => document.getAnimations().filter(animation => animation.playState === 'running').length)
    )
    .toBe(0)

  // Client navigation keeps the pause, and a full load applies it before any content.
  await page.locator('[data-site-footer]').getByRole('link', { name: 'Work', exact: true }).click()
  await expect(page).toHaveURL('/work/')
  await expect(root).toHaveAttribute('data-ui-motion', 'reduce')
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true')

  await page.reload({ waitUntil: 'commit' })
  await expect.poll(() => page.evaluate(() => Boolean(document.querySelector('main')))).toBe(true)
  expect(await page.evaluate(() => document.documentElement.dataset.uiMotion)).toBe('reduce')

  // The button reports the saved pause once its script is ready to take a press.
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'true')
  await toggle(page).click()
  await expect(root).not.toHaveAttribute('data-ui-motion')
  await expect(toggle(page)).toHaveAttribute('aria-pressed', 'false')
})

test('the button stays under the pointer while the page changes height', async ({ page }) => {
  await page.goto('/work/')

  const button = toggle(page)

  await button.scrollIntoViewIfNeeded()
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'true')

  const paused = await pageHeight(page)
  const top = await button.evaluate(element => element.getBoundingClientRect().top)

  await button.click()
  await expect.poll(() => pageHeight(page)).toBeGreaterThan(paused)
  await expect
    .poll(async () => Math.abs((await button.evaluate(element => element.getBoundingClientRect().top)) - top))
    .toBeLessThanOrEqual(2)
})

test('the toggle is translated, and gives way to a system that already reduces motion', async ({ page }) => {
  await page.goto('/es/work/')
  await expect(toggle(page)).toHaveAccessibleName('Pausar animaciones')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(toggle(page)).toBeHidden()
})

test('the toggle is not offered without JavaScript, where it cannot work', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()

  await page.goto('/work/')
  await expect(page.locator('[data-site-footer] .maker-footer-version')).toBeVisible()
  await expect(toggle(page)).toBeHidden()
  await context.close()
})
