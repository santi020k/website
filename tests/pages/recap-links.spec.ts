import { expect, test } from '@playwright/test'

for (const prefix of ['', '/es']) {
  const path = `${prefix}/recap/2026/`

  test(`${path} opens only external chapter links in a new tab`, async ({ page }) => {
    await page.goto(path)
    const actions = page.locator('[data-scene] a[data-text-link]')
    await expect(actions).toHaveCount(6)

    const external = actions.and(
      page.locator('[href^="https://"][target="_blank"][rel~="noopener"][rel~="noreferrer"]')
    )
    await expect(external).toHaveCount(3)

    const internal = actions.and(page.locator('[href^="/"]:not([target]):not([rel])'))
    await expect(internal).toHaveCount(3)
    await expect(internal.nth(0)).toHaveAttribute('href', `${prefix}/blog/flash-xteink-x4-international-firmware/`)
    await expect(internal.nth(1)).toHaveAttribute('href', `${prefix}/projects/`)
    await expect(internal.nth(2)).toHaveAttribute('href', `${prefix}/history/`)
  })
}
