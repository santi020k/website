import { expect, type Locator, test } from '@playwright/test'

import { getTestimonials } from '../../src/data/profile'
import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

const prefixes = { en: '', es: '/es' } as const
const layouts = [
  { width: 1440, textSize: 100, sideBySide: true },
  { width: 1024, textSize: 100, sideBySide: true },
  { width: 768, textSize: 100, sideBySide: false },
  { width: 390, textSize: 100, sideBySide: false },
  { width: 320, textSize: 100, sideBySide: false },
  { width: 390, textSize: 200, sideBySide: false },
  { width: 1440, textSize: 200, sideBySide: false }
] as const

const recommendationLayout = (articles: Locator) =>
  articles.evaluateAll(elements => {
    const rectangles = elements.map(element => element.getBoundingClientRect())
    const [first, second, third] = rectangles

    if (!first || !second || !third) throw new Error('All recommendations must be rendered')
    return {
      sideBySide: second.left > first.right,
      supportingAligned: Math.abs(second.left - third.left) < 1,
      supportingSeparated: third.top > second.bottom,
      leadingFirst: first.top <= second.top,
      overlapping: rectangles.some((rect, index) =>
        rectangles
          .slice(index + 1)
          .some(
            other =>
              rect.left < other.right && rect.right > other.left && rect.top < other.bottom && rect.bottom > other.top
          )
      )
    }
  })

for (const locale of ['en', 'es'] as const) {
  const prefix = prefixes[locale]

  for (const theme of ['light', 'dark'] as const) {
    test(`recommendations preserve complete quotes and attribution in ${locale}, ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      const expected = getTestimonials(locale).slice(0, 3)

      for (const { width, textSize, sideBySide } of layouts) {
        await page.setViewportSize({ width, height: 1000 })
        await page.goto(`${prefix}/`)
        await page.evaluate(async size => {
          document.documentElement.style.fontSize = `${size}%`
          await document.fonts.ready
        }, textSize)

        const section = page.locator('[data-home-testimonials]')
        const articles = section.locator('[data-testimonial]')

        await expect(articles).toHaveCount(expected.length)
        for (const [index, testimonial] of expected.entries()) {
          const article = articles.nth(index)

          await expect(article.locator('blockquote')).toHaveAttribute('lang', 'en')
          await expect(article.locator('blockquote')).toHaveText(`“${testimonial.quote}”`)
          await expect(article.locator('[data-testimonial-author]')).toHaveText(testimonial.name)
          await expect(article.locator('[data-testimonial-role]')).toHaveText(testimonial.role)
          await expect(article.locator('[data-testimonial-relationship]')).toHaveText(testimonial.relationship)
          const clipped = await article.evaluate(element => {
            const bounds = element.getBoundingClientRect()

            return [...element.querySelectorAll('p')].some(paragraph => {
              const range = document.createRange()

              range.selectNodeContents(paragraph)
              return [...range.getClientRects()].some(
                rect =>
                  rect.width > 0 &&
                  (rect.left < bounds.left - 1 || rect.right > bounds.right + 1 || rect.bottom > bounds.bottom + 1)
              )
            })
          })

          expect(clipped, `${testimonial.name}, ${width}px at ${textSize}%`).toBe(false)
        }

        expect(await recommendationLayout(articles)).toEqual({
          sideBySide,
          supportingAligned: true,
          supportingSeparated: true,
          leadingFirst: true,
          overlapping: false
        })
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        const link = section.getByRole('link')

        await expect(link).toHaveAttribute('href', `${prefix}/about/#about-recommendations`)
        await link.focus()
        await expect(link).toBeInViewport()
        await expect(link).toHaveCSS('outline-style', 'solid')
      }
      await expectNoUnexpectedAccessibilityViolations(page)
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(`${prefix}/about/#about-recommendations`)
      await expect(page.locator('[data-testimonial]')).toHaveCount(4)
    })
  }
}

test('reduced motion paints the recommendations before they enter the viewport', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  // Lumen's RevealGroup hides the heading's parts, not the heading, while it waits to enter.
  const heading = page.locator('[data-home-testimonials] [data-mono-section-heading]')

  await expect(heading).toHaveCSS('animation-name', 'none')
  expect(
    await heading
      .locator(':scope > *')
      .evaluateAll(parts => parts.length > 0 && parts.every(part => getComputedStyle(part).opacity === '1'))
  ).toBe(true)
  await expect(page.locator('[data-home-testimonials] [data-testimonial]').first()).toHaveCSS('opacity', '1')
})

test.describe('homepage recommendations without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })

  for (const locale of ['en', 'es'] as const) {
    const prefix = prefixes[locale]

    test(`all recommendations are visible in ${locale}`, async ({ page }) => {
      await page.goto(`${prefix}/`)
      const quotes = page.locator('[data-home-testimonials] blockquote')

      await expect(quotes).toHaveText(
        getTestimonials(locale)
          .slice(0, 3)
          .map(({ quote }) => `“${quote}”`)
      )
      await page.locator('[data-home-testimonials]').getByRole('link').click()
      await expect(page).toHaveURL(`${prefix}/about/#about-recommendations`)
    })
  }
})
