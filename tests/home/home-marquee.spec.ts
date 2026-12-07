import { expect, test } from '@playwright/test'

// The home band moves for longer than five seconds, so it needs its own pause control
// (WCAG 2.2.2). Lumen's Marquee also pauses on hover and focus, so each check moves the pointer
// and focus away first: only the control may hold the band still.
test.describe('Home marquee pause control', () => {
  test.use({ hasTouch: false, isMobile: false, reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } })

  for (const { label, path } of [
    { label: 'Pause animation', path: '/' },
    { label: 'Pausar animación', path: '/es/' }
  ]) {
    test(`the moving band pauses and resumes from its own control on ${path}`, async ({ page }) => {
      await page.goto(path)
      const marquee = page.locator('[data-mono-marquee]')
      const control = marquee.getByRole('checkbox', { name: label, exact: true })
      const track = marquee.locator('.ui-marquee__track')
      const release = async () => {
        await control.blur()
        await page.mouse.move(0, 0)
      }

      await marquee.scrollIntoViewIfNeeded()
      await expect(control).toBeVisible()
      await expect(control).not.toBeChecked()
      await release()
      await expect(track).toHaveCSS('animation-play-state', 'running')

      await control.check()
      await expect(control).toBeChecked()
      await release()
      await expect(track).toHaveCSS('animation-play-state', 'paused')

      await control.focus()
      await page.keyboard.press('Space')
      await expect(control).not.toBeChecked()
      await release()
      await expect(track).toHaveCSS('animation-play-state', 'running')
    })
  }
})
