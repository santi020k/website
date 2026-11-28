import { expect, test } from '@playwright/test'
import sharp from 'sharp'

import { requireValue } from '../helpers/assertions'

for (const theme of ['light', 'dark']) {
  for (const width of [390, 768, 1023]) {
    test(`the homepage stage runs beneath the transparent header at ${width}px in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/')
      await page.evaluate(selectedTheme => {
        document.documentElement.dataset.theme = `santi020k-${selectedTheme}`
      }, theme)

      const hero = requireValue(await page.locator('[data-home-hero]').boundingBox())
      const shell = page.locator('[data-header-shell]')

      // The whitesmoke stage starts at the top of the page, so no band separates it from the bar.
      expect(hero.y).toBeLessThanOrEqual(0)
      await expect(shell).toHaveAttribute('data-scrolled', 'false')
      expect(await shell.evaluate(node => getComputedStyle(node, '::before').opacity)).toBe('0')

      const header = requireValue(await shell.boundingBox())
      const pixels = await sharp(
        await page.screenshot({
          animations: 'disabled',
          clip: { x: 0, y: Math.round(header.y + header.height + 4), width: 4, height: 2 },
          scale: 'css'
        })
      )
        .removeAlpha()
        .raw()
        .toBuffer()
      const rowSize = 4 * 3

      for (let channel = 0; channel < 3; channel++) {
        let difference = 0

        for (let pixel = 0; pixel < 4; pixel++) {
          const index = pixel * 3 + channel

          difference += Math.abs(requireValue(pixels[index]) - requireValue(pixels[index + rowSize]))
        }

        expect(difference / 4).toBeLessThan(8)
      }
    })
  }
}

test.describe('header before client enhancement', () => {
  test.use({ javaScriptEnabled: false })

  for (const route of ['/', '/blog/']) {
    test(`keeps an opaque header while scrolling without JavaScript on ${route}`, async ({ page }) => {
      await page.goto(route)
      const shell = page.locator('[data-header-shell][data-header-frame]')

      await expect(shell).toHaveAttribute('data-scrolled', 'false')
      expect(await shell.evaluate(node => getComputedStyle(node, '::before').opacity)).toBe('1')
      await page.evaluate(() => {
        window.scrollTo(0, 600)
      })
      expect(await shell.evaluate(node => getComputedStyle(node, '::before').opacity)).toBe('1')
      expect(
        await shell.locator('.site-header-brand').evaluate(node => getComputedStyle(node, '::after').opacity)
      ).toBe('0')
    })
  }
})
