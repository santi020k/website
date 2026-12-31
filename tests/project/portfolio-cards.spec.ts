import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { highlight } from '../helpers/touch'

// Nine client roles, twenty-one active builds and two communities. Archived builds live on /projects/.
const caseStudyCount = 9 + 21 + 2

const startsWith = (text: string) => new RegExp(`^${text.replaceAll(/[$()*+.?[\\\]^{|}]/gu, '\\$&')} `, 'u')

for (const theme of ['light', 'dark']) {
  for (const width of [320, 390, 768, 1440]) {
    for (const textSize of [100, 200]) {
      test(`portfolio index rows preserve content at ${width}px, ${textSize}% in ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 1000 })
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.addInitScript(value => {
          localStorage.setItem('theme', value)
        }, theme)
        await page.goto('/portfolio/')
        await page.evaluate(size => {
          document.documentElement.style.fontSize = `${size}%`
        }, textSize)
        await page.evaluate(() => document.fonts.ready)
        const rows = page.locator('[data-portfolio-row]')

        await expect(rows).toHaveCount(caseStudyCount)
        await expect(rows.first().locator('[data-portfolio-row-outcome]')).toHaveText(
          'Marcone: Lighthouse score improved from 35 to 98'
        )
        for (const row of await rows.all()) {
          await expect(row).toHaveAttribute('href', /^\/portfolio\/.+\/$/u)
          await expect(row.getByRole('heading', { level: 3 })).toHaveCount(1)
          const title = await row.locator('h3').innerText()

          await expect(row).toHaveAccessibleName(startsWith(title))
          const geometry = await row.evaluate(element => {
            const bounds = element.getBoundingClientRect()
            const heading = element.querySelector('[data-portfolio-row-title]')
            const thumb = element.querySelector('[data-portfolio-row-thumb]')

            if (!heading || !thumb) throw new Error('Incomplete portfolio row')
            const titleBounds = heading.getBoundingClientRect()
            const cover = thumb.getBoundingClientRect()
            const clipped = [
              ...element.querySelectorAll(
                '[data-portfolio-row-title], [data-portfolio-row-role], [data-portfolio-row-outcome], [data-portfolio-row-year], [data-portfolio-row-arrow]'
              )
            ].some(child => {
              const rect = child.getBoundingClientRect()

              // Narrow rows hide the decorative arrow (display: none), which leaves no box to check.
              return (
                rect.width > 0 &&
                (rect.left < bounds.left - 1 ||
                  rect.right > bounds.right + 1 ||
                  rect.bottom > bounds.bottom + 1 ||
                  child.scrollWidth > child.clientWidth + 1)
              )
            })
            const clamped = [
              ...element.querySelectorAll(
                '[data-portfolio-row-title], [data-portfolio-row-role], [data-portfolio-row-outcome]'
              )
            ].some(child => getComputedStyle(child).webkitLineClamp !== 'none')
            const thumbVisible = getComputedStyle(thumb).opacity !== '0' && cover.width > 0

            return {
              clamped,
              clipped,
              titleCovered:
                thumbVisible &&
                cover.right > titleBounds.left &&
                cover.left < titleBounds.right &&
                cover.bottom > titleBounds.top &&
                cover.top < titleBounds.bottom
            }
          })

          expect(geometry.clipped).toBe(false)
          expect(geometry.clamped).toBe(false)
          expect(geometry.titleCovered).toBe(false)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      })
    }
  }

  test(`portfolio index hover preserves geometry and readable colors in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(value => {
      localStorage.setItem('theme', value)
    }, theme)
    await page.goto('/portfolio/')
    await page.evaluate(() => document.fonts.ready)
    for (const row of await page.locator('[data-portfolio-row]').all()) {
      const title = row.locator('h3')

      // Center the row before measuring it. At a fractional viewport edge Playwright
      // can scroll again during hover, changing the viewport coordinates of a still row.
      await row.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await page.mouse.move(0, 0)
      const restingBounds = await row.boundingBox()
      const restingColor = await title.evaluate(element => getComputedStyle(element).color)

      const release = await highlight(row)

      await row.evaluate(async element => {
        await Promise.all(element.getAnimations({ subtree: true }).map(animation => animation.finished))
      })
      expect(await row.boundingBox()).toEqual(restingBounds)
      await expect(title).not.toHaveCSS('color', restingColor)
      const hoverColor = await title.evaluate(element => getComputedStyle(element).color)

      const audit = await new AxeBuilder({ page })
        .include('[data-portfolio-row]:hover')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()

      expect(audit.violations).toEqual([])
      await release()
      await page.mouse.move(0, 0)
      await page.keyboard.press('Tab')
      await row.focus()
      await expect(title).toHaveCSS('color', hoverColor)
      await row.blur()
    }
  })
}

test('portfolio index rows navigate to the same case study as keyboard activation', async ({ page }) => {
  await page.goto('/portfolio/')
  const row = page.locator('[data-portfolio-row]').first()

  await row.click({ position: { x: 30, y: 30 } })
  await expect(page).toHaveURL('/portfolio/smith-commerce/')
  await page.goto('/portfolio/')
  await row.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/portfolio/smith-commerce/')
})
