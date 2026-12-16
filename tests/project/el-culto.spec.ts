import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const { prefix, intro, motto, destination, visit } of [
  {
    prefix: '',
    intro: 'friends in Medellín',
    motto: 'More plans. More friends.',
    destination: 'https://cult.santi020k.com/en/',
    visit: 'Visit El Culto'
  },
  {
    prefix: '/es',
    intro: 'amigos en Medellín',
    motto: 'Más parches. Más parceros.',
    destination: 'https://cult.santi020k.com/',
    visit: 'Visitar El Culto'
  }
]) {
  const path = `${prefix}/portfolio/el-culto/`

  test(`${path} is a searchable community story with a localized public destination`, async ({ page, request }) => {
    const index = await request.get(`${prefix}/search-index.json`)
    const entries: unknown = await index.json()

    expect(entries).toContainEqual(
      expect.objectContaining({
        description: expect.stringContaining(intro),
        path,
        title: 'El Culto',
        type: 'community'
      })
    )
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(path)
    await expect(page.locator('[data-project-context-lead] h2')).toHaveText(motto)
    await expect(page.locator('[data-case-actions]').getByRole('link', { name: visit })).toHaveAttribute(
      'href',
      destination
    )
    await expect(page.locator('[data-case-close-destinations] a')).toHaveAttribute('href', destination)
    await expect(page.locator('[data-case] a[href*="chat.whatsapp.com"], [data-case] a[href*="wa.me"]')).toHaveCount(0)
    const artwork = page.locator('.prose-project img')

    await expect(artwork).toHaveAttribute('alt', /Fede, el Devoto.*Lito, el Diablito/u)
    await artwork.scrollIntoViewIfNeeded()
    await expect
      .poll(() => artwork.evaluate(image => image instanceof HTMLImageElement && image.naturalWidth > 0))
      .toBe(true)
    await page.locator('a[data-outcome-link][href="#two-familiar-faces"]').press('Enter')
    await expect(page.locator('#two-familiar-faces')).toBeInViewport()
    const audit = await new AxeBuilder({ page })
      .include('[data-case]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()

    expect(audit.violations).toEqual([])
  })
}
