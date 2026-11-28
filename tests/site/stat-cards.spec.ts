import { expect, test } from '@playwright/test'

// v6 sets each route's numbers as ruled counter rows: a label, the figure, a caption, and an
// optional source link. Speaking and Developer Experience use their own hooks for the same parts.
const statRoutes = [
  {
    route: '/speaking/',
    card: '[data-speaking-stat]',
    label: '[data-speaking-stat-label]',
    value: '[data-speaking-stat-value]',
    description: '[data-speaking-stat-description]',
    source: '[data-speaking-stat-source]',
    sources: 0
  },
  {
    route: '/developer-experience/',
    card: '[data-profile-stat]',
    label: '[data-profile-stat-label]',
    value: '[data-profile-stat-value]',
    description: '[data-profile-stat-description]',
    source: '[data-profile-stat-source]',
    sources: 0
  }
]

for (const theme of ['light', 'dark']) {
  for (const width of [320, 390, 1440]) {
    for (const textSize of [100, 200]) {
      test(`statistics preserve their content at ${width}px and ${textSize}% in ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 1000 })
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.addInitScript(value => {
          localStorage.setItem('theme', value)
        }, theme)
        // Technology pages use their own evidence ledger/index, covered in those suites.
        for (const { route, card: cardSelector, label, value, description, source, sources } of statRoutes) {
          await page.goto(route)
          await page.evaluate(size => {
            document.documentElement.style.fontSize = `${size}%`
          }, textSize)
          await page.evaluate(() => document.fonts.ready)
          const cards = page.locator(cardSelector)

          expect(await cards.count()).toBeGreaterThan(0)
          await expect(cards.locator(source)).toHaveCount(sources)
          await cards.first().scrollIntoViewIfNeeded()
          for (const card of await cards.all()) {
            await expect(card.locator(label)).toBeVisible()
            await expect(card.locator(value)).toBeVisible()
            await expect(card.locator(description)).toBeVisible()
            const overflow = await card.evaluate(
              (element, parts) => {
                const cardBounds = element.getBoundingClientRect()

                return [...element.querySelectorAll(parts)].some(child => {
                  const bounds = child.getBoundingClientRect()

                  return (
                    bounds.left < cardBounds.left - 1 ||
                    bounds.right > cardBounds.right + 1 ||
                    bounds.bottom > cardBounds.bottom + 1 ||
                    child.scrollWidth > child.clientWidth + 1
                  )
                })
              },
              [label, value, description, source, `${source} a`].join(', ')
            )

            expect(overflow, `${route} statistics must reflow without clipping content`).toBe(false)
          }
        }
      })
    }
  }
}

test('statistics retain word qualifiers, text values, and accessible animated numbers', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/speaking/')
  const cards = page.locator('[data-speaking-stat]')
  const span = cards.filter({ has: page.locator('[data-speaking-stat-label]', { hasText: 'Years on record' }) })
  const talks = cards.filter({ has: page.locator('[data-speaking-stat-label]', { hasText: 'Talks' }) })

  await expect(span.locator('[data-speaking-stat-value]')).toHaveText(/^\d+\s*years$/u)
  await expect(talks.locator('[data-speaking-stat-value]')).toHaveText(/^\d+$/u)
  // Topic archives close with reading paths instead of repeating archive statistics.
  await page.goto('/developer-experience/')
  const outcome = page.locator('[data-profile-stat]').filter({
    has: page.locator('[data-profile-stat-label]', { hasText: 'Delivery outcome' })
  })

  await expect(outcome.locator('[data-ui-animated-number-output]')).toHaveText('−75%')
  await expect(outcome.locator('[data-ui-animated-number] .ui-sr-only')).toHaveText('−75%')
})

test('archive summaries use the full row for their actual number of statistics', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  // Series and individual topic archives no longer carry statistics. The Topics
  // ending links each of its statistics to their evidence (7cbf0605).
  await page.goto('/blog/tags/')
  const cards = page.locator('[data-blog-counter]')

  await expect(cards).toHaveCount(3)
  await expect(cards.locator('[data-blog-counter-source]')).toHaveCount(3)
  const alignment = await cards.last().evaluate(element => {
    const card = element.getBoundingClientRect()
    const grid = element.parentElement?.getBoundingClientRect()

    if (!grid) throw new Error('Statistics need a containing grid')
    return Math.abs(card.right - grid.right)
  })

  expect(alignment, 'the Topics ending must not reserve empty statistic columns').toBeLessThanOrEqual(1)
})
