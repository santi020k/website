import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { requireValue } from '../helpers/assertions'

const series = ['building-a-production-nextjs-app', 'eslint-in-practice', 'the-santi020k-way']

for (const theme of ['light', 'dark'] as const) {
  for (const slug of series) {
    test(`series composition preserves its introduction and chapter order: ${slug}, ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.goto(`/blog/series/${slug}/`)
      await page.evaluate(() => document.fonts.ready)
      const introduction = page.locator('[data-series-introduction]')
      const focus = page.locator('[data-series-focus]')
      const chapters = page.locator('[data-post-gallery-card]')
      const destinations = await chapters
        .getByRole('link')
        .evaluateAll(links => links.map(link => link.getAttribute('href')))

      expect(destinations.length).toBeGreaterThan(1)
      await expect(focus.getByRole('list')).toBeVisible()
      const focusLinks: Record<string, number> = { 'building-a-production-nextjs-app': 4, 'the-santi020k-way': 2 }
      await expect(focus.getByRole('link')).toHaveCount(focusLinks[slug] ?? 3)
      const heading = requireValue(await introduction.boundingBox())
      const focusHeading = requireValue(await focus.boundingBox())

      expect(Math.abs(heading.y - focusHeading.y)).toBeLessThan(1)
      expect(focusHeading.x).toBeGreaterThan(heading.x + heading.width)
      for (const width of [320, 390, 768, 1024, 1440]) {
        for (const textSize of [100, 200]) {
          await page.setViewportSize({ width, height: 1000 })
          await page.evaluate(async size => {
            document.documentElement.style.fontSize = `${size}%`
            await document.fonts.ready
          }, textSize)
          const clipped = await page
            .locator('[data-series-overview], [data-series-chapter-list]')
            .evaluateAll(sections =>
              sections.flatMap(section => {
                const bounds = section.getBoundingClientRect()

                // Decorative copy hidden from assistive technology, such as the "Read more" pill
                // label that only appears on hover, is not part of the readable text.
                return [...section.querySelectorAll('h2, h3, p, li, time, [data-series-chapter-time]')]
                  .filter(copy => {
                    const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT)
                    const rects: DOMRect[] = []

                    while (walker.nextNode()) {
                      const text = walker.currentNode
                      const range = document.createRange()

                      if (text.parentElement?.closest('[aria-hidden="true"]')) continue
                      range.selectNodeContents(text)
                      rects.push(...range.getClientRects())
                    }
                    return rects.some(
                      rect => rect.width > 0 && (rect.left < bounds.left - 1 || rect.right > bounds.right + 1)
                    )
                  })
                  .map(copy => copy.textContent)
              })
            )

          expect(clipped, `${width}px at ${textSize}%`).toEqual([])
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
          const first = requireValue(await chapters.first().boundingBox())
          const second = requireValue(await chapters.nth(1).boundingBox())

          expect(second.y).toBeGreaterThanOrEqual(first.y + first.height - 1)
        }
      }
      await expectNoUnexpectedAccessibilityViolations(page)
      expect(
        await chapters.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')))
      ).toEqual(destinations)
      const firstLink = chapters.first().getByRole('link')

      await expect(chapters.first()).toContainText('Part 1')
      await firstLink.focus()
      await expect(chapters.first()).toHaveCSS('outline-style', 'solid')
      await firstLink.press('Enter')
      await expect(page).toHaveURL(requireValue(destinations[0]))
    })
  }

  test(`editorial index rows align their complete copy in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    for (const width of [1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 })
      for (const route of ['/blog/', '/blog/3/', '/blog/tags/developer-experience/', '/blog/tags/typescript/']) {
        await page.goto(route)
        await page.evaluate(() => document.fonts.ready)
        await expect(page.locator('[data-blog-row]').first()).toBeVisible()
        const differences = await page.locator('[data-blog-row]').evaluateAll(rows =>
          rows.flatMap(row => {
            const issues: string[] = []
            const positions = [
              '[data-blog-row-index]',
              '[data-blog-row-meta]',
              '[data-blog-row-main]',
              '[data-blog-row-aside]',
              '[data-blog-row-arrow]'
            ].flatMap(selector => {
              const copy = row.querySelector(selector)

              return copy ? [copy.getBoundingClientRect().top] : []
            })

            if (positions.length < 5 || Math.max(...positions) - Math.min(...positions) > 1)
              issues.push(row.getAttribute('href') ?? '')
            return issues
          })
        )

        expect(differences, `${route} at ${width}px`).toEqual([])
      }
    }
  })
}

test.describe('Series chapter navigation without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('retains chapter order and opens the final article', async ({ page }) => {
    await page.goto('/blog/series/building-a-production-nextjs-app/')
    const chapters = page.locator('[data-post-gallery-card]')
    const last = chapters.last().getByRole('link')
    const destination = requireValue(await last.getAttribute('href'))

    await expect(chapters.first()).toContainText('Part 1')
    await expect(chapters.last()).toContainText('Part 8')
    await last.click()
    await expect(page).toHaveURL(destination)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
})
