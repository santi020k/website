import { expect, test } from '@playwright/test'

for (const theme of ['light', 'dark']) {
  test(`organization cards remain still in the ${theme} monochrome layout`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/about/')
    await page.evaluate(theme => {
      document.documentElement.dataset.theme = `santi020k-${theme}`
    }, theme)
    const card = page.locator('[data-about-chapter] > a').first()

    await card.hover()
    const position = await card.evaluate(element => ({
      translate: getComputedStyle(element).translate,
      transform: getComputedStyle(element).transform
    }))

    expect(position).toEqual({ translate: 'none', transform: 'none' })
  })

  for (const [path, selector, indicatorSelector = selector] of [
    ['/about/', '[data-about-chapter] > a'],
    ['/portfolio/', '[data-portfolio-row]'],
    ['/blog/tags/', '#tags-list a'],
    ['/blog/tags/', '#tag-filter'],
    ['/technologies/', '#technology-filter']
  ] as const) {
    test(`forced colors retain focus on ${selector} in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
      await page.goto(path)
      await page.evaluate(theme => {
        document.documentElement.dataset.theme = `santi020k-${theme}`
      }, theme)
      const target = page.locator(selector).first()

      // Keyboard modality makes :focus-visible applicable to link targets too.
      await page.keyboard.press('Tab')
      await target.focus()
      await expect(target).toBeFocused()
      const indicator = page.locator(indicatorSelector).first()
      const outline = await indicator.evaluate(element => {
        const style = getComputedStyle(element)

        return { style: style.outlineStyle, width: Number.parseFloat(style.outlineWidth) }
      })

      expect(outline.style).toBe('solid')
      expect(outline.width).toBeGreaterThanOrEqual(2)
    })
  }
}

test('reduced motion keeps organization images and arrows still on hover', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/about/')
  const card = page.locator('[data-about-chapter] > a').first()
  const transforms = () =>
    card.evaluate(element =>
      [...element.querySelectorAll('img, [data-arrow-track]')].map(child => ({
        scale: getComputedStyle(child).scale,
        translate: getComputedStyle(child).translate
      }))
    )
  const before = await transforms()

  await card.hover()
  expect(await transforms()).toEqual(before)
})

test('reduced motion keeps post preview arrows still on hover', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/blog/')
  const card = page.locator('[data-blog-row]').first()
  // The read pill's arrow rolls along its track on hover; reduced motion keeps the track still.
  const arrow = card.locator('[data-blog-row-arrow] [data-arrow-track]')
  const before = await arrow.evaluate(element => getComputedStyle(element).translate)

  await card.hover()
  expect(await arrow.evaluate(element => getComputedStyle(element).translate)).toBe(before)
})

test('reduced motion keeps article and project hero covers still on hover', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })

  for (const route of [
    '/blog/building-the-best-next-js-typescript-standard-vitest-eslint-configuration/',
    '/portfolio/smith-commerce/'
  ]) {
    await page.goto(route)
    const cover = page.locator('[data-mono-cover-band] img').first()
    const before = await cover.evaluate(element => getComputedStyle(element).scale)

    await page.locator('[data-mono-cover-band]').first().hover()
    expect(await cover.evaluate(element => getComputedStyle(element).scale)).toBe(before)
  }
})
