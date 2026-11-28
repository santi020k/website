import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

test.describe('Accessibility states', () => {
  test('homepage passes a11y when mobile navigation is open', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    // v6 reveals copy, covers and the footer with scroll-scrubbed motion that the shared
    // animation wait cannot settle, so the audit measures the settled page under reduced motion.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')

    const menuToggle = page.locator('[data-mobile-nav-toggle]')
    await menuToggle.click()
    await expect(menuToggle).toHaveAttribute('aria-expanded', /^true$/)
    await expect(page.locator('body')).toBeVisible()
    await expectNoUnexpectedAccessibilityViolations(page)
  })

  test('theme toggle updates and persists its visual and accessible state', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/')

    const root = page.locator('html')
    const toggle = page.getByRole('button', { name: 'Switch theme' })

    await toggle.click()

    await expect(root).toHaveAttribute('data-theme', 'santi020k-dark')
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await page.reload()
    await expect(root).toHaveAttribute('data-theme', 'santi020k-dark')
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('body')).toBeVisible()
    await expectNoUnexpectedAccessibilityViolations(page)
  })

  test('theme toggle ignores a stale Lumen theme preference', async ({ page }) => {
    await page.addInitScript(() => {
      if (sessionStorage.getItem('theme-seeded') !== 'true') {
        localStorage.setItem('lumen-theme', 'lumen-light')
        localStorage.setItem('theme', 'dark')
        sessionStorage.setItem('theme-seeded', 'true')
      }
    })
    await page.goto('/')

    const root = page.locator('html')
    const toggle = page.getByRole('button', { name: 'Switch theme' })

    await expect(root).toHaveAttribute('data-theme', 'santi020k-dark')
    await expect(root).toHaveClass(/dark/)
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')

    await toggle.click()

    await expect(root).toHaveAttribute('data-theme', 'santi020k-light')
    await expect(root).not.toHaveClass(/dark/)
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')

    await page.reload()

    await expect(root).toHaveAttribute('data-theme', 'santi020k-light')
    await expect(root).not.toHaveClass(/dark/)
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  })

  test('topic sort toggles keep one authoritative pressed state', async ({ page }) => {
    await page.goto('/blog/tags/')

    const byCount = page.getByRole('button', { name: 'By count' })
    const alphabetical = page.getByRole('button', { name: 'A → Z' })
    const topics = page.locator('#tags-list > [data-label]')

    // v6 opens the index alphabetically, like a directory; "By count" restores frequency order.
    await expect(alphabetical).toHaveAttribute('aria-pressed', 'true')
    await expect(byCount).toHaveAttribute('aria-pressed', 'false')

    await byCount.press('Enter')

    await expect(alphabetical).toHaveAttribute('aria-pressed', 'false')
    await expect(byCount).toHaveAttribute('aria-pressed', 'true')
    await expect(topics.first()).toHaveAttribute('data-label', 'developer-experience')

    await byCount.press('Space')

    await expect(byCount).toHaveAttribute('aria-pressed', 'true')

    await alphabetical.click()

    await expect(alphabetical).toHaveAttribute('aria-pressed', 'true')
    await expect(byCount).toHaveAttribute('aria-pressed', 'false')
    await expect(topics.first()).toHaveAttribute('data-label', 'accessibility')
  })
})
