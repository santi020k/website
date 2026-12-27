import { expect, test } from '@playwright/test'

// SplitText is for headings. Statements, banners and other body copy rise whole, so a reader can
// select them and a translator receives one run of text instead of a word or letter per span.
for (const { body, heading, path } of [
  { body: '[data-home-about] .mono-statement', heading: '#home-contact-heading', path: '/' },
  { body: '[data-mono-contact-banner] p', heading: '#home-contact-heading', path: '/' },
  { body: '[data-about-year-text] p', heading: '#about-story-heading', path: '/about/' },
  { body: '[data-travel-roots-lead]', heading: '#travel-story-heading', path: '/travel/' }
]) {
  test(`${body} on ${path} rises whole beside a split heading`, async ({ page }) => {
    await page.goto(path)
    const copy = page.locator(body)

    await expect(copy.first()).not.toBeEmpty()
    await expect(copy.locator('[data-ui-split-text]')).toHaveCount(0)
    await expect(
      copy.first().locator('xpath=ancestor-or-self::*[@data-ui-scroll-reveal or @data-ui-reveal-group]')
    ).not.toHaveCount(0)
    await expect(page.locator(`${heading} [data-ui-split-text]`).first()).toBeAttached()
  })
}

test('the contact period offers a keyboard ripple only when motion is available', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/es/')
  await page.locator('[data-mono-contact-period]').scrollIntoViewIfNeeded()
  const trigger = page.getByRole('button', { name: 'Crear una onda en los puntos' })

  await expect(trigger).toBeVisible()
  await trigger.focus()
  await expect(trigger).toBeFocused()
  await trigger.press('Enter')
  await expect(page.locator('#home-contact-heading .ui-split-text__visual').first()).toHaveCSS('pointer-events', 'none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('[data-ui-dot-ripple]')).toBeHidden()
})
