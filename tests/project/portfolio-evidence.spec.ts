import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

// Each portfolio row includes the first outcome in the visible text and accessible name.
for (const width of [320, 768, 1440]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`Portfolio evidence retains claims and navigation at ${width}px in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 })
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await page.goto('/portfolio/')
      const rows = page.locator('[data-portfolio-row]')
      const voidRow = rows.filter({ has: page.getByRole('heading', { name: 'Void.GG', exact: true }) })
      const smithRow = rows.filter({ has: page.getByRole('heading', { name: 'Smith Commerce', exact: true }) })
      const postlensRow = rows.filter({ has: page.getByRole('heading', { name: 'PostLens', exact: true }) })
      const xgamesRow = rows.filter({ has: page.getByRole('heading', { name: 'X Games', exact: true }) })

      await expect(rows).toHaveCount(31)
      await expect(page.locator('[href="/portfolio/vdiff/"] [data-portfolio-row-outcome]')).toHaveText(
        'Traces a Git change to the Astro pages it affects'
      )
      await expect(rows.filter({ hasText: /ESLint Config (Basic|Santi020k)/u })).toHaveCount(0)
      await expect(voidRow.locator('[data-portfolio-row-outcome]')).toHaveText('Launched within 6 months')
      await expect(voidRow.locator('[data-portfolio-row-role]')).toHaveText('Technical Lead')
      await expect(voidRow).toHaveAccessibleName('Void.GG Technical Lead Launched within 6 months 2023')
      await expect(xgamesRow.locator('[data-portfolio-row-outcome]')).toHaveText(
        '56+ pull requests merged across two codebases'
      )
      await expect(smithRow.locator('[data-portfolio-row-outcome]')).toHaveText(
        'Marcone: Lighthouse score improved from 35 to 98'
      )
      await expect(smithRow.locator('[data-portfolio-row-role]')).toHaveText('Senior Front End Developer')
      await expect(postlensRow.locator('[data-portfolio-row-outcome]')).toHaveCount(1)
      await expect(postlensRow.locator('[data-portfolio-row-outcome]')).toHaveText(
        'Keeps core photo analysis, scoring, editing, and caption preparation on the device'
      )

      for (const fontSize of ['100%', '200%']) {
        await page.evaluate(size => {
          document.documentElement.style.fontSize = size
        }, fontSize)
        for (const row of await rows.all()) {
          await expect(row.locator('[data-portfolio-row-title]')).toBeVisible()
          await expect(row.locator('[data-portfolio-row-outcome]')).toBeVisible()
          await expect(row).toHaveAttribute('href', /^\/portfolio\/.+\/$/u)
          await expect(row).toHaveAccessibleName(/\S \d{4}$/u)
          await row.focus()
          await expect(row).toBeFocused()
          await expect(row).toHaveCSS('outline-style', 'solid')
          const evidenceFits = await row.evaluate(element => {
            const items = [...element.querySelectorAll('[data-portfolio-row-outcome], [data-portfolio-row-role]')]

            return items.every(item => item.scrollWidth <= item.clientWidth + 1)
          })

          expect(evidenceFits).toBe(true)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }

      await expectNoUnexpectedAccessibilityViolations(page)
      await voidRow.focus()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/\/portfolio\/void\/$/u)
    })
  }
}
