import { expect, type Page, test } from '@playwright/test'

const scrollTo = (page: Page, top: number) =>
  page.evaluate(value => {
    window.scrollTo({ top: value, behavior: 'instant' })
  }, top)

const zeroRequests = (page: Page) => {
  const requests: string[] = []

  page.on('request', request => {
    if (request.resourceType() === 'image' && /portrait\..*\.webp/u.test(request.url())) requests.push(request.url())
  })

  return requests
}

// How far Zero's picture has to travel to his raised pose, in pixels. Zero means he is up.
const zeroOffset = (page: Page) =>
  page
    .locator('[data-back-to-top-zero] img')
    .evaluate(image => Math.round(new DOMMatrix(getComputedStyle(image).transform).m42))

test.describe('Zero behind the back-to-top button', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
  })

  test('greets once per visit, then leaves the plain pill', async ({ page }) => {
    const requests = zeroRequests(page)

    await page.goto('/blog/', { waitUntil: 'load' })

    const button = page.locator('#back-to-top')
    const zero = page.locator('[data-back-to-top-zero]')

    await expect(button).toBeHidden()
    expect(requests).toEqual([])

    await scrollTo(page, 1400)
    await expect(button).toHaveAttribute('data-zero', 'greet')
    expect(requests).toHaveLength(1)
    await expect(button).not.toHaveAttribute('data-zero')
    await expect.poll(() => zeroOffset(page)).toBe(80)

    await scrollTo(page, 0)
    await expect(button).toBeHidden()
    await scrollTo(page, 1400)
    await expect(button).toBeVisible()
    await expect(button).not.toHaveAttribute('data-zero')

    await expect(zero).toHaveAttribute('aria-hidden', 'true')
    await expect(button).toHaveAccessibleName('Scroll back to top')
  })

  test('rises on keyboard focus and hops away on activation', async ({ page }) => {
    await page.goto('/blog/')
    await scrollTo(page, 1400)

    const button = page.locator('#back-to-top')

    await expect(page.locator('[data-back-to-top-zero]')).toHaveAttribute('data-ready', '')
    await expect(button).not.toHaveAttribute('data-zero')
    await page.keyboard.press('Shift')
    await button.focus()
    await expect.poll(() => zeroOffset(page)).toBe(0)

    const hopped = page.evaluate(
      () =>
        new Promise<string>(resolve => {
          document.addEventListener(
            'animationstart',
            event => {
              if (event.animationName === 'back-to-top-zero-hop') resolve(event.animationName)
            },
            { capture: true }
          )
        })
    )

    await page.keyboard.press('Enter')
    expect(await hopped).toBe('back-to-top-zero-hop')
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(button).toBeHidden()
    await expect(button).not.toHaveAttribute('data-zero')
  })

  test('stays down while he sleeps in the footer', async ({ page }) => {
    await page.goto('/blog/')
    await scrollTo(page, 100_000)

    const button = page.locator('#back-to-top')

    await expect(button).toHaveAttribute('data-zero-away', '')
    await expect(button).toBeVisible()
    await expect(page.locator('[data-back-to-top-zero]')).toHaveAttribute('data-ready', '')
    await page.keyboard.press('Shift')
    await button.focus()
    await expect(button).toBeFocused()
    await expect.poll(() => zeroOffset(page)).toBe(80)
  })
})

test('reduced motion keeps the plain pill and never loads Zero', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })

  const requests = zeroRequests(page)

  await page.goto('/blog/')
  await scrollTo(page, 1400)
  await expect(page.locator('#back-to-top')).toBeVisible()
  await page.locator('#back-to-top').focus()
  await expect(page.locator('[data-back-to-top-zero]')).toBeHidden()
  expect(requests).toEqual([])
})
