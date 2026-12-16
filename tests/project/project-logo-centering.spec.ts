import { expect, test } from '@playwright/test'
import sharp from 'sharp'

const measureLogo = async (screenshot: Buffer) => {
  const { data, info } = await sharp(screenshot).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  // The current OG mark sits on a dark square tile. Trace the tile across its
  // middle axes, inside the halo and clear of the rounded corners of the frame.
  const middleX = Math.floor(info.width / 2)
  const middleY = Math.floor(info.height / 2)
  const greenAt = (x: number, y: number) => data[(y * info.width + x) * info.channels + 1] ?? 255
  const measureAxis = (length: number, green: (position: number) => number) => {
    const start = Math.floor(length / 5)
    const end = length - start
    let first = end
    let last = start

    for (let position = start; position < end; position++) {
      if (green(position) >= 31) continue
      first = Math.min(first, position)
      last = position
    }

    return { size: last - first + 1, offset: Math.abs(first + last + 1 - length) / 2 }
  }
  const xAxis = measureAxis(info.width, x => greenAt(x, middleY))
  const yAxis = measureAxis(info.height, y => greenAt(middleX, y))

  return {
    height: yAxis.size,
    width: xAxis.size,
    horizontalOffset: xAxis.offset,
    verticalOffset: yAxis.offset
  }
}

for (const width of [375, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`project logo stays centered at ${width}px in ${theme}`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript(value => {
        localStorage.setItem('theme', value)
      }, theme)
      await page.goto('/portfolio/lumen-ui/')
      await page.evaluate(() => document.fonts.ready)

      const card = page
        .locator('[data-case-related-card]')
        .filter({ has: page.getByRole('heading', { name: 'Santi020k OG', exact: true }) })
      // CaseRelated crops the 16:9 cover to a 4:3 frame around its centre.
      const artwork = card.locator('[data-case-related-frame]')

      await artwork.scrollIntoViewIfNeeded()
      const image = card.locator('img')
      const isLoaded = () =>
        image.evaluate(element => element instanceof HTMLImageElement && element.complete && element.naturalWidth > 0)

      await expect(image).toBeVisible()
      await expect.poll(isLoaded).toBe(true)
      await card.screenshot({ path: testInfo.outputPath('project-card.png') })

      const logo = await measureLogo(await artwork.screenshot({ scale: 'css' }))

      expect(logo.width).toBeGreaterThan(0)
      expect(logo.height).toBeGreaterThan(0)
      expect(Math.abs(logo.width - logo.height)).toBeLessThanOrEqual(4)
      expect(logo.horizontalOffset).toBeLessThanOrEqual(1.5)
      expect(logo.verticalOffset).toBeLessThanOrEqual(1.5)
    })
  }
}
