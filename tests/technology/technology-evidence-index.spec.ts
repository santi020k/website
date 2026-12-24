import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { overflowingCopy } from '../helpers/rendering'

for (const theme of ['light', 'dark'] as const) {
  test(`Evidence chapters preserve readable section context in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/technologies/react-js/')
    const chapters = page.locator('[data-technology-chapter]')

    // The evidence archive includes four retired React.js projects alongside the two active ones.
    await expect(chapters.getByRole('heading', { level: 2 })).toHaveText([
      'Projects.(6)',
      'Community.(1)',
      'Work experience.(7)'
    ])
    await expect(chapters.locator('[data-mono-head] .mono-label')).toHaveText(['React.js', 'React.js', 'React.js'])
    await expect(chapters.locator('[data-technology-chapter-count]')).toHaveText([
      '6 projects',
      '1 initiative',
      '7 roles'
    ])
    for (const width of [320, 390, 768, 1440]) {
      for (const size of [100, 200]) {
        await page.setViewportSize({ width, height: 1000 })
        await page.evaluate(async value => {
          document.documentElement.style.fontSize = `${value}%`
          await document.fonts.ready
        }, size)
        const overflow = await overflowingCopy(chapters, 'h2, p', { bottom: true })

        expect(overflow, `Chapter copy must fit at ${width}px and ${size}%`).toEqual([])
      }
    }
    const audit = await new AxeBuilder({ page })
      .include('[data-technology-chapter]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()

    expect(audit.violations).toEqual([])
    // Single-project technologies have no page since v6; the smallest archive has two entries.
    await page.goto('/technologies/design-systems/')
    await expect(page.locator('[data-technology-chapter-count]')).toHaveText('2 projects')
    await page.setViewportSize({ width: 320, height: 1000 })
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
    })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })

  test(`Technology evidence index is readable and keyboard usable in ${theme}`, async ({ page, browserName }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/technologies/react-js/')
    const hero = page.locator('[data-mono-stage]')
    const index = hero.getByRole('navigation', { name: 'Technology evidence' })
    const links = index.getByRole('link')

    await expect(hero.getByRole('heading', { level: 1 })).toHaveText('React.js In practice.')
    await expect(links).toHaveText(['(01)Work experience(7)7', '(02)Projects(6)6', '(03)Community(1)1'])
    await expect(hero.locator('[data-mono-stage-copy]')).toContainText(
      '14 entries across professional work, independent projects, and community.'
    )
    await hero.getByRole('link').first().focus()
    for (const link of await hero.getByRole('link').all()) {
      await expect(link).toBeFocused()
      await expect(link).toHaveCSS('outline-style', 'solid')
      await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
    }
    for (const width of [320, 390, 768, 1440]) {
      for (const size of [100, 200]) {
        await page.setViewportSize({ width, height: 1000 })
        await page.evaluate(async value => {
          document.documentElement.style.fontSize = `${value}%`
          await document.fonts.ready
        }, size)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        const overflowing = await hero.evaluate(element => {
          const bounds = element.getBoundingClientRect()

          // The scene's cards run past the edges by design, so only the copy has to fit.
          return [...element.querySelectorAll('h1, p, a:not([data-stage-card-face])')]
            .filter(copy => {
              const range = document.createRange()

              range.selectNodeContents(copy)
              return [...range.getClientRects()].some(
                rect =>
                  rect.width > 0 &&
                  (rect.left < bounds.left - 1 || rect.right > bounds.right + 1 || rect.bottom > bounds.bottom + 1)
              )
            })
            .map(copy => copy.textContent)
        })

        expect(overflowing, `Opening must fit at ${width}px and ${size}%`).toEqual([])
        for (const link of await hero.getByRole('link').all()) {
          expect(await link.evaluate(element => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44)
        }
      }
    }
    // Tabbing scrolled the page, and a link halfway under the fixed header reads as covered.
    await page.evaluate(() => window.scrollTo(0, 0))
    const audit = await new AxeBuilder({ page })
      .include('[data-mono-stage]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()

    expect(audit.violations).toEqual([])
  })
}

test('Technology counts match rendered groups and omit unavailable destinations', async ({ page }) => {
  for (const slug of ['react-js', 'node-js', 'swiftui', '3rd-party-apis', 'design-systems']) {
    await page.goto(`/technologies/${slug}/`)
    const index = page.getByRole('navigation', { name: 'Technology evidence' })
    const sections = page.locator('section[data-technology-chapter]')

    await expect(index.getByRole('link')).toHaveCount(await sections.count())
    for (const link of await index.getByRole('link').all()) {
      const href = (await link.getAttribute('href')) ?? ''

      expect(href).toMatch(/^#technology-(?:work|projects|community)-heading$/u)
      const heading = page.locator(href)
      const section = page.locator(`section[aria-labelledby="${href.slice(1)}"]`)
      const count = await section.locator('[data-technology-project]').count()

      await expect(heading).toHaveCount(1)
      expect(count).toBeGreaterThan(0)
      await expect(link.locator('.mono-count')).toHaveText(`(${count})`)
    }
    await expect(page.locator('[data-sculpted-stat]')).toHaveCount(0)
  }
  await expect(page.locator('[data-mono-stage-copy]')).toContainText('2 entries in independent projects.')
})

test('Evidence destinations jump to visible headings without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    reducedMotion: 'reduce',
    viewport: { width: 390, height: 900 }
  })

  try {
    const page = await context.newPage()

    for (const label of ['Work experience', 'Projects', 'Community']) {
      await page.goto('/technologies/react-js/')
      const link = page
        .getByRole('navigation', { name: 'Technology evidence' })
        .getByRole('link', { name: new RegExp(label, 'u') })
      const href = (await link.getAttribute('href')) ?? ''

      await link.focus()
      await page.keyboard.press('Enter')
      await expect.poll(() => new URL(page.url()).hash).toBe(href)
      const heading = page.locator(href)

      await expect(heading).toBeInViewport()
      expect(await heading.evaluate(element => element.getBoundingClientRect().top)).toBeGreaterThanOrEqual(80)
    }
  } finally {
    await context.close()
  }
})
