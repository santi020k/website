import { expect, test } from '@playwright/test'

for (const route of ['/work/', '/uses/', '/blog/tags/', '/technologies/']) {
  test(`a hovered stage card on ${route} keeps its place and its name`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(route)
    const card = page.locator('[data-stage-fan] [data-stage-card]').nth(1)
    const boundsOf = () =>
      card.evaluate(element => {
        const { height, left, top, width } = element.getBoundingClientRect()

        return [height, left, top, width].map(Math.round)
      })

    await expect(card).toBeVisible()
    // Lifting a card would show the corner its neighbor covers.
    const atRest = await boundsOf()
    const [height = 0, left = 0, top = 0] = atRest
    // The visible part starts at the card's left edge; its neighbor covers the right one.
    await page.mouse.move(left + 40, top + height * 0.3)
    await expect.poll(() => card.locator('a').evaluate(link => link.matches(':hover'))).toBe(true)
    expect(await boundsOf()).toEqual(atRest)
    // A label at the pointer would cover the name in the card's own bar.
    await expect(page.locator('[data-stage-fan] [data-mono-cursor]')).toHaveCount(0)
  })
}

test('the stage index keeps each number, label and detail on one baseline', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/work/')
  const link = page.locator('[data-stage-index] a').first()

  await expect(link).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const baselines = await link.evaluate(element =>
    ['[data-stage-index-number]', '[data-roll]', '[data-stage-index-detail]'].map(selector => {
      const part = element.querySelector(selector)
      if (!part) throw new TypeError(`Expected ${selector} in the stage index`)
      // An empty inline box sits on the baseline of the line it is added to.
      const probe = document.createElement('span')

      probe.style.cssText = 'display: inline-block; width: 0; height: 0'
      part.append(probe)
      const { bottom } = probe.getBoundingClientRect()

      probe.remove()

      return bottom
    })
  )

  expect(Math.max(...baselines) - Math.min(...baselines)).toBeLessThan(0.75)
})
