import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

for (const route of ['/work/', '/es/work/']) {
  test(`the Selected work stage leads into every role with cover art at ${route}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(route)

    const heading = page.getByRole('heading', { level: 1 })
    const timelineRows = await page.locator('[data-career-timeline] [data-timeline-row]').count()
    const cards = page.locator('[data-work-gallery] a')

    await expect(heading).toHaveAccessibleName(route.startsWith('/es/') ? 'Trabajo destacado' : 'Selected work')
    await expect(heading.locator('.mono-count')).toHaveText(`(${timelineRows})`)
    await expect(heading.locator('.mono-count')).toHaveAttribute('aria-hidden', 'true')
    expect(await cards.count()).toBeGreaterThan(0)
    expect(await cards.count()).toBeLessThanOrEqual(timelineRows)

    for (const card of await cards.all()) {
      await expect(card).toHaveAttribute('href', new RegExp(`^${route.replace('work/', '')}portfolio/[\\w-]+/$`, 'u'))
      await expect(card.getByRole('heading', { level: 2 })).not.toHaveText('')
      await expect(card.locator('img')).toHaveAttribute('alt', '')
    }

    await expect(page.locator('[data-site-guides]')).toHaveCount(1)
    await expectNoUnexpectedAccessibilityViolations(page)
  })
}

test('the gallery stacks without overflow on narrow screens and with enlarged text', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/work/')

  for (const [width, textSize] of [
    [320, 100],
    [390, 200],
    [1440, 100]
  ] as const) {
    await page.setViewportSize({ width, height: 900 })
    await page.evaluate(async size => {
      document.documentElement.style.fontSize = `${size}%`
      await document.fonts.ready
    }, textSize)

    const columns = await page
      .locator('[data-work-gallery] ul')
      .evaluate(list => getComputedStyle(list).gridTemplateColumns.split(' ').length)

    expect(columns, `${width}px at ${textSize}%`).toBe(width >= 1440 && textSize === 100 ? 2 : 1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
})
