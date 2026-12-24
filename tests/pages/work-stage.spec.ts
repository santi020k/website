import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

for (const route of ['/work/', '/es/work/']) {
  test(`the Selected work stage leads to each role once at ${route}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(route)

    const heading = page.getByRole('heading', { level: 1 })
    const rows = page.locator('[data-work-timeline] [data-work-row]')
    const count = await rows.count()

    await expect(heading).toHaveAccessibleName(route.startsWith('/es/') ? 'Trabajo destacado.' : 'Selected work.')
    await expect(heading.locator('.mono-count')).toHaveText(`(${count})`)
    await expect(heading.locator('.mono-count')).toHaveAttribute('aria-hidden', 'true')
    expect(count).toBeGreaterThan(0)

    // The rows are the only list of roles: outside the toolkit, whose chips cite a technology's
    // one project, and the stage's cards, nothing else on the page repeats a link to a case study.
    const destinations = await rows.evaluateAll(links => links.map(link => link.getAttribute('href')))
    const everyCaseStudy = await page
      .locator('#main a[href*="/portfolio/"]:not([href*="#"])')
      .evaluateAll(links =>
        links
          .filter(link => !link.closest('[data-work-toolkit], [data-stage-fan]'))
          .map(link => link.getAttribute('href'))
      )

    expect(new Set(destinations).size).toBe(count)
    expect(everyCaseStudy).toEqual(destinations)
    for (const destination of destinations)
      expect(destination).toMatch(new RegExp(`^${route.replace('work/', '')}portfolio/[\\w-]+/$`, 'u'))

    // The cards are a picture of the rows: a pointer can open one, and nothing else reaches it.
    const scene = page.locator('[data-mono-stage] [data-stage-fan]')
    const cards = await scene.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href')))

    await expect(scene).toHaveAttribute('aria-hidden', 'true')
    await expect(scene.locator('a:not([tabindex="-1"])')).toHaveCount(0)
    expect(cards.length).toBeGreaterThan(0)
    expect(destinations).toEqual(expect.arrayContaining(cards))

    await expect(page.locator('site-guides')).toHaveCount(1)
    await expectNoUnexpectedAccessibilityViolations(page)
  })
}

test('the opening index leads to both chapters', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/work/')
  const index = page.getByRole('navigation', { name: 'Browse the work page' })

  await expect(index.getByRole('link')).toHaveCount(2)
  await index.getByRole('link', { name: 'Experience' }).press('Enter')
  await expect(page).toHaveURL(/#experience$/u)
  await expect(page.getByRole('heading', { exact: true, name: 'The work, over time' })).toBeInViewport()
  await index.getByRole('link', { name: 'Toolkit' }).press('Enter')
  await expect(page).toHaveURL(/#toolkit$/u)
  await expect(page.getByRole('heading', { exact: true, name: 'The tools behind the work' })).toBeInViewport()
})

test('each row carries the mark its role has in the replay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/work/')
  const sources = (selector: string) =>
    page.locator(selector).evaluateAll(images => images.map(image => image.getAttribute('src')))
  const replay = await sources('[data-work-playback-mark] img')
  const rows = await sources('[data-work-row-mark] img')

  expect(rows.length).toBeGreaterThan(0)
  // The replay runs forward and the rows run back.
  expect(rows).toEqual([...replay].reverse())
  // The row already names the company, so its artwork stays silent.
  await expect(page.locator('[data-work-row] img:not([alt=""])')).toHaveCount(0)
})

for (const [width, textSize] of [
  [320, 100],
  [390, 200],
  [1440, 100]
] as const) {
  test(`the sheet never overflows at ${width}px with ${textSize}% text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/work/')
    await page.evaluate(async size => {
      document.documentElement.style.fontSize = `${size}%`
      await document.fonts.ready
    }, textSize)

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}
