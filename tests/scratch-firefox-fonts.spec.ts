import { test } from '@playwright/test'

for (const [name, sample] of [
  ['dancer', 'Dance 🕺 now'],
  ['sunglasses', 'Cool 😎'],
  ['dancer-vs16', 'Dance 🕺️ now'],
  ['latin', 'Plain latin text'],
  ['cyrillic', 'Ж']
] as const) {
  test(`font load for ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const before = await page.evaluate(() =>
      performance.getEntriesByType('resource').map(entry => new URL(entry.name).pathname).filter(path => path.endsWith('.woff2'))
    )
    await page.evaluate(async text => {
      const sample = document.createElement('p')

      sample.textContent = text
      document.body.append(sample)
      sample.getBoundingClientRect()
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      await document.fonts.ready
    }, sample)
    await page.waitForTimeout(500)
    const after = await page.evaluate(() =>
      performance.getEntriesByType('resource').map(entry => new URL(entry.name).pathname).filter(path => path.endsWith('.woff2'))
    )
    console.log(name, JSON.stringify({ added: after.filter(path => !before.includes(path)) }))
  })
}
