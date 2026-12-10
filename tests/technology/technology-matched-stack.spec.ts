import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// Each archive row is one link: its facts end with the stack, the archive's technology first
// (marked) and up to two others, separated by middle dots.
const stackOf = (text: string) =>
  text
    .split('·')
    .map(label => label.trim())
    .filter(Boolean)

test('Archive rows put the selected technology first without duplicate aliases', async ({ page }) => {
  // Single-project technologies have no page since v6; design-systems is one of the smallest archives.
  for (const slug of ['typescript', 'react-js', 'ci-cd', 'design-systems']) {
    await page.goto(`/technologies/${slug}/`)
    const technology = ((await page.getByRole('heading', { level: 1 }).textContent()) ?? '')
      .replace(/\s*In practice\.\s*$/u, '')
      .trim()
    const cards = page.locator('[data-technology-projects] > li')

    expect(await cards.count()).toBeGreaterThan(0)
    for (const card of await cards.all()) {
      const stack = card.locator('[data-technology-project-facts] > span').last()

      await expect(stack.locator('mark')).toHaveCount(1)
      await expect(stack.locator('mark')).toHaveText(technology)
      const labels = stackOf((await stack.textContent()) ?? '')

      expect(labels[0]).toBe(technology)
      expect(labels.length).toBeLessThanOrEqual(3)
      const normalized = labels.map(label => label.toLowerCase().replace(/[^a-z0-9]/gu, ''))

      expect(new Set(normalized).size).toBe(normalized.length)
      await expect(card.getByRole('link')).toHaveCount(1)
    }
  }
})

for (const theme of ['light', 'dark'] as const) {
  test(`Matched stack remains readable and keyboard usable in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/technologies/design-systems/')
    const card = page.locator('[data-technology-projects] > li').first()

    for (const width of [320, 390, 768, 1440]) {
      for (const size of [100, 200]) {
        await page.setViewportSize({ width, height: 1000 })
        await page.evaluate(async value => {
          document.documentElement.style.fontSize = `${value}%`
          await document.fonts.ready
        }, size)
        const stack = card.locator('[data-technology-project-facts] > span').last()
        const overflow = await stack.evaluate(element => {
          const bounds = element.closest('[data-technology-project]')?.getBoundingClientRect()

          if (!bounds) throw new Error('The stack must sit inside its archive row')

          return [element, ...element.querySelectorAll('mark')]
            .filter(label => {
              const box = label.getBoundingClientRect()
              // An inline box has no client area: clientWidth is 0 in every engine, and Firefox
              // still reports the text's width as scrollWidth (99 for "Design Systems"), so only
              // a box with its own client area can clip its text. Inline labels keep the edge check.
              const clipsText =
                getComputedStyle(label).display !== 'inline' && label.scrollWidth > label.clientWidth + 1

              return box.left < bounds.left - 1 || box.right > bounds.right + 1 || clipsText
            })
            .map(label => label.textContent)
        })

        expect(overflow, `Stack must fit at ${width}px and ${size}%`).toEqual([])
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
    }
    const link = card.getByRole('link')

    await link.focus()
    await expect(link).toHaveCSS('outline-style', 'solid')
    await expect(link).toHaveAccessibleName(/Lumen UI.*Design Systems/u)
    const audit = await new AxeBuilder({ page })
      .include('[data-technology-projects]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()

    expect(audit.violations).toEqual([])
  })
}

test('Matched stack changes only the archive representation of a project', async ({ page }) => {
  await page.goto('/technologies/typescript/')
  const lumen = page
    .locator('[data-technology-projects] > li')
    .filter({ has: page.getByRole('heading', { name: 'Lumen UI', exact: true }) })

  await expect(lumen.locator('[data-technology-project-facts] > span').last()).toHaveText(
    'TypeScript · Astro · React.js'
  )
  await page.goto('/projects/')
  await expect(page.locator('main mark')).toHaveCount(0)
  const card = page.locator('[data-project-card][href="/portfolio/lumen-ui/"]')

  await expect(card.getByRole('heading', { name: 'Lumen UI', exact: true })).toBeVisible()
})

test('Matched archive rows retain their native destination without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })

  try {
    const page = await context.newPage()

    await page.goto('/technologies/typescript/')
    const lumen = page
      .locator('[data-technology-projects] > li')
      .filter({ has: page.getByRole('heading', { name: 'Lumen UI', exact: true }) })
    const link = lumen.getByRole('link')

    await expect(lumen.locator('mark')).toHaveText('TypeScript')
    await expect(link).toHaveAttribute('href', '/portfolio/lumen-ui/')
    await link.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/portfolio\/lumen-ui\/$/u)
  } finally {
    await context.close()
  }
})
