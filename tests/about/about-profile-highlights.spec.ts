import { expect, test } from '@playwright/test'

import { YEARS_OF_EXPERIENCE } from '../../src/site.config'
import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

const highlights = [
  {
    label: 'Experience',
    source: { href: '/work/#experience-heading', label: 'Career timeline' },
    value: `${Number.parseInt(YEARS_OF_EXPERIENCE, 10)}+`,
    unit: 'years',
    description: 'Building web, mobile, backend, automation, and developer experience systems.'
  },
  {
    label: 'Team leadership',
    source: { href: '/portfolio/void/#what-i-led', label: 'Void.GG · What I led' },
    value: '14',
    unit: 'people',
    description: 'Largest cross-functional team led across product, design, frontend, and backend.'
  },
  {
    label: 'Faster deployments',
    source: { href: '/portfolio/void/#key-outcomes', label: 'Void.GG · Key outcomes' },
    value: '60%',
    unit: '',
    description: 'Through CI/CD and improved release workflows.'
  }
]

for (const theme of ['light', 'dark'] as const) {
  test(`About profile highlights keep metrics and context readable in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/about/')
    // v6 sets the highlights as the "In numbers" rows inside the approach column.
    const section = page.getByRole('region', { name: 'In numbers' })
    const articles = section.locator('[data-about-number]')

    await expect(articles).toHaveCount(highlights.length)
    for (const [index, highlight] of highlights.entries()) {
      const article = articles.nth(index)

      await expect(article.locator('[data-about-stat-label]')).toHaveText(highlight.label)
      await expect(article.locator('[data-ui-animated-number-output]')).toHaveText(highlight.value)
      // The unit follows the figure; the figure itself also carries a screen-reader copy.
      await expect(article.locator('[data-about-stat-value]')).toContainText(`${highlight.value}${highlight.unit}`)
      await expect(article.locator('[data-about-stat-description]')).toHaveText(highlight.description)
      const source = article.getByRole('link', { name: highlight.source.label, exact: true })

      await expect(source).toHaveAttribute('href', highlight.source.href)
      await expect(source).not.toHaveAttribute('target', '_blank')
    }
    for (const width of [320, 390, 768, 1024, 1440]) {
      for (const size of [100, 200]) {
        await page.setViewportSize({ width, height: 1000 })
        await page.evaluate(async textSize => {
          document.documentElement.style.fontSize = `${textSize}%`
          await document.fonts.ready
        }, size)
        const overflow = await articles.evaluateAll(rows =>
          rows.flatMap(row => {
            const bounds = row.getBoundingClientRect()

            return [...row.querySelectorAll('p, a')]
              .filter(copy => {
                // Visually hidden copies (the split title's name, animated figures) are clipped, so skip them.
                const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT)
                const rects: DOMRect[] = []

                for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                  if (node.parentElement?.closest('.sr-only, .ui-sr-only')) continue
                  const range = document.createRange()

                  range.selectNodeContents(node)
                  rects.push(...range.getClientRects())
                }

                return rects.some(
                  rect =>
                    rect.width > 0 &&
                    (rect.left < Math.max(0, bounds.left) - 1 ||
                      rect.right > Math.min(innerWidth, bounds.right) + 1 ||
                      rect.bottom > bounds.bottom + 1)
                )
              })
              .map(copy => copy.textContent)
          })
        )

        expect(overflow, `Profile highlights at ${width}px and ${size}% must fit`).toEqual([])
        const overlaps = await articles.evaluateAll(rows =>
          rows.some(row => {
            const value = row.querySelector('[data-about-stat-value]')?.getBoundingClientRect()
            const copy = row.querySelector('[data-about-number-copy]')?.getBoundingClientRect()

            return value && copy && value.right > copy.left + 1 && value.bottom > copy.top + 1
          })
        )

        expect(overlaps, 'Figures must not overlap their explanations').toBe(false)
        for (const source of await section.getByRole('link').all()) {
          await source.focus()
          await expect(source).toHaveCSS('outline-style', 'solid')
          const height = await source.evaluate(element => element.getBoundingClientRect().height)

          expect(height).toBeGreaterThanOrEqual(44)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
    }
    await expectNoUnexpectedAccessibilityViolations(page)
  })
}

test.describe('About profile evidence without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('opens each supporting section with native keyboard navigation', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 })
    for (const { source } of highlights) {
      await page.goto('/about/')
      const section = page.getByRole('region', { name: 'In numbers' })

      await section.getByRole('link', { name: source.label, exact: true }).focus()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(url => `${url.pathname}${url.hash}` === source.href)
      await expect(page.locator(new URL(source.href, page.url()).hash)).toBeVisible()
    }
  })
})
