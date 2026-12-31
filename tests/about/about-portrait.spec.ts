import { expect, test } from '@playwright/test'

import { waitForImages } from '../helpers/rendering'

const portraits = [
  {
    route: '/about/',
    width: 1280,
    theme: 'light',
    meet: 'Meet Zero',
    back: 'Back to Santi',
    alt: /Zero, a felt ferret/u
  },
  {
    route: '/es/about/',
    width: 390,
    theme: 'dark',
    meet: 'Conoce a Zero',
    back: 'Volver a Santi',
    alt: /Zero, un hurón/u
  }
] as const

for (const { route, width, theme, meet, back, alt } of portraits) {
  test(`About swaps Santiago's portrait for Zero in place on ${route}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: 844 })
    await page.goto(route)
    const frame = page.locator('[data-about-intro-photo="square"]')
    const santi = frame.getByRole('img', { name: /Santiago Molina/u })
    const zero = frame.getByRole('img', { name: alt })
    const button = frame.getByRole('button', { name: meet })

    await frame.scrollIntoViewIfNeeded()
    await waitForImages(frame.locator('img'))
    await expect(santi).toBeVisible()
    await expect(zero).toHaveCount(0)
    await expect(button).toBeInViewport()
    const bounds = await frame.boundingBox()

    await button.focus()
    await page.keyboard.press('Enter')
    const restore = frame.getByRole('button', { name: back })

    await expect(restore).toBeFocused()
    await expect(zero).toHaveCSS('opacity', '1')
    await expect(santi).toHaveCount(0)
    expect(await frame.boundingBox()).toEqual(bounds)

    await restore.click()
    await expect(button).toBeVisible()
    await expect(santi).toBeVisible()
    await expect(zero).toHaveCount(0)
    await expect(frame.locator('[data-about-zero]')).toHaveCSS('opacity', '0')
  })
}

test('enlarged Spanish controls leave both faces unobstructed on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/es/about/')
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%'
  })
  const frame = page.locator('[data-about-intro-photo="square"]')
  const button = frame.getByRole('button')

  await frame.scrollIntoViewIfNeeded()
  await expect(button).toHaveAccessibleName('Conoce a Zero')
  const isBelowPhoto = () =>
    frame.evaluate(element => {
      const image = element.querySelector('img')
      const control = element.querySelector('button')

      return image && control && control.getBoundingClientRect().top >= image.getBoundingClientRect().bottom
    })

  expect(await isBelowPhoto()).toBe(true)
  await button.click()
  await expect(button).toHaveAccessibleName('Volver a Santi')
  expect(await isBelowPhoto()).toBe(true)
  expect(await frame.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true)
})

test.describe('About without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('keeps the original portrait without an inactive switch', async ({ page }) => {
    await page.goto('/about/')
    const frame = page.locator('[data-about-intro-photo="square"]')

    await expect(frame.getByRole('img', { name: /Santiago Molina/u })).toBeVisible()
    await expect(frame.getByRole('button')).toHaveCount(0)
    await expect(frame.locator('[data-about-zero]')).toHaveCSS('opacity', '0')
  })
})
