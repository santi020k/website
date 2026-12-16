import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

const collections = {
  community: {
    label: 'Community',
    lead: 'There’s always room for one more.',
    link: 'Speaking & Community',
    href: '/speaking/'
  },
  'independent-builds': {
    label: 'Independent builds',
    lead: 'Ideas turned into useful tools.',
    link: 'All independent projects',
    href: '/projects/'
  },
  'selected-work': {
    label: 'Client work',
    lead: 'Systems built under real pressure.',
    link: 'Full work history',
    href: '/work/'
  }
} as const

// The row fill (data-mono-row-fill) reaches a little past the link's sides on purpose, so check
// that the path's own copy stays inside the link rather than the link's scroll width.
const pathContentFits = (element: Element) => {
  const bounds = element.getBoundingClientRect()

  return [...element.querySelectorAll('*')].every(child => {
    const rect = child.getBoundingClientRect()

    return rect.width === 0 || (rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1)
  })
}

for (const width of [320, 390, 768, 1440]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`case study paths remain readable and accessible at ${width}px in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 })
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await page.goto('/portfolio/')
      const opening = page.locator('[data-mono-stage]')
      const navigation = opening.getByRole('navigation', { name: 'Choose a case study collection' })
      const rows = page.locator('[data-portfolio-row]')
      const rowCount = await rows.count()

      await expect(opening.getByRole('heading', { level: 1 })).toHaveAccessibleName(
        'Work that shipped. Built to hold up.'
      )
      await expect(opening.locator('[data-mono-stage-meta]')).toContainText(`${rowCount} selected case studies`)
      await expect(navigation.getByRole('link')).toHaveCount(Object.keys(collections).length)
      await expect(opening.getByRole('link', { name: 'View work history', exact: true })).toHaveAttribute(
        'href',
        '/work/'
      )

      for (const fontSize of ['100%', '200%']) {
        await page.evaluate(size => {
          document.documentElement.style.fontSize = size
        }, fontSize)
        for (const [id, collection] of Object.entries(collections)) {
          const section = page.locator(`#${id}`)
          const path = navigation.locator(`a[href="#${id}"]`)
          const count = await section.locator('[data-portfolio-row]').count()

          await expect(path.locator('[data-portfolio-path-title] .sr-only')).toHaveText(`, ${count} case studies`)
          await expect(path).not.toHaveAttribute('target', '_blank')
          expect(await path.evaluate(pathContentFits)).toBe(true)
          expect(await path.evaluate(element => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44)
          await path.focus()
          await expect(path).toHaveCSS('outline-style', 'solid')
          await page.keyboard.press('Enter')
          await expect(page).toHaveURL(new RegExp(`/portfolio/#${id}$`, 'u'))
          await expect(section).toBeFocused()
          await expect(rows).toHaveCount(rowCount)
          const header = section.locator('[data-mono-head]')

          await expect(header.locator('h2 .mono-count')).toHaveText(`(${count})`)
          await expect(header.getByRole('heading', { level: 2 })).toHaveAccessibleName(collection.label)
          await expect(header.locator('[data-portfolio-group-lead]')).toHaveText(collection.lead)
          const collectionLink = header.getByRole('link', { name: collection.link, exact: true })

          await expect(collectionLink).toHaveAttribute('href', collection.href)
          await expect(collectionLink).not.toHaveAttribute('target', '_blank')
          const targetHeight = await collectionLink.evaluate(element => element.getBoundingClientRect().height)

          expect(targetHeight).toBeGreaterThanOrEqual(24)
          await collectionLink.focus()
          await expect(collectionLink).toHaveCSS('outline-style', 'solid')
          const contentFits = await header.evaluate(element => {
            const content = [...element.querySelectorAll('h2, p, a')]

            return content.every(child => child.scrollWidth <= child.clientWidth)
          })

          expect(contentFits).toBe(true)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
      await expectNoUnexpectedAccessibilityViolations(page)
    })
  }
}

for (const route of ['/portfolio/', '/es/portfolio/']) {
  test(`the community title and count fit at 200% with Inter's text optical size on ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(route)
    const heading = page.locator('#community-heading')

    const dimensions = await heading.evaluate(async element => {
      document.documentElement.style.fontSize = '200%'
      // Linux WebKit keeps the wider text glyphs even at display sizes.
      element.style.fontVariationSettings = '"opsz" 14'
      await document.fonts.ready

      return { available: element.clientWidth, used: element.scrollWidth }
    })

    await expect(heading.locator('.mono-count')).toBeVisible()
    expect(dimensions.used).toBeLessThanOrEqual(dimensions.available)
  })
}

test.describe('Portfolio paths without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  for (const { prefix, label } of [
    { prefix: '', label: 'View work history' },
    { prefix: '/es', label: 'Ver trayectoria laboral' }
  ]) {
    test(`work history action preserves the visible language and destination at ${prefix || '/'}`, async ({ page }) => {
      await page.goto(`${prefix}/portfolio/`)
      const link = page.locator('[data-mono-stage-actions] .mono-pill')

      await expect(link).toHaveText(label)
      await expect(link).toHaveAccessibleName(label)
      await expect(link).toHaveAttribute('href', `${prefix}/work/`)
      await link.focus()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(`${prefix}/work/`)
    })
  }

  test('opens all collections with native keyboard navigation at narrow enlarged text', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/portfolio/')
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
    })
    const navigation = page.getByRole('navigation', { name: 'Choose a case study collection' })

    for (const id of Object.keys(collections)) {
      await navigation.locator(`a[href="#${id}"]`).focus()
      await page.keyboard.press('Enter')
      await expect(page.locator(`#${id}`)).toBeFocused()
      await expect(page).toHaveURL(new RegExp(`/portfolio/#${id}$`, 'u'))
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await expect(page.locator('[data-portfolio-row][href^="/portfolio/eslint-config-"]')).toHaveCount(0)
    await page.getByRole('link', { name: 'Full work history', exact: true }).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/work\/$/u)
  })
})
