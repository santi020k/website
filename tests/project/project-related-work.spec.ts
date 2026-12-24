import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { highlight } from '../helpers/touch'

for (const theme of ['light', 'dark']) {
  // CaseRelated sets the two related case studies side by side, each a 4:3 cover with the title
  // and year mark under it, then the role or summary and the shared technologies; narrow pages (under 40rem) stack them.
  for (const { width, textSize, layout } of [
    { width: 320, textSize: 100, layout: 'stacked' },
    { width: 320, textSize: 200, layout: 'stacked' },
    { width: 390, textSize: 100, layout: 'stacked' },
    { width: 390, textSize: 200, layout: 'stacked' },
    { width: 430, textSize: 100, layout: 'stacked' },
    { width: 768, textSize: 100, layout: 'sideBySide' },
    { width: 768, textSize: 200, layout: 'stacked' },
    { width: 820, textSize: 100, layout: 'sideBySide' },
    { width: 1024, textSize: 100, layout: 'sideBySide' },
    { width: 1024, textSize: 200, layout: 'stacked' },
    { width: 1180, textSize: 100, layout: 'sideBySide' },
    { width: 1440, textSize: 100, layout: 'sideBySide' },
    { width: 1440, textSize: 200, layout: 'sideBySide' }
  ] as const) {
    test(`related project summaries fit at ${width}px and ${textSize}% in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript(value => {
        localStorage.setItem('theme', value)
      }, theme)

      for (const slug of ['smith-commerce', 'lumen-ui', 'roadscore']) {
        await page.goto(`/portfolio/${slug}/`)
        await page.evaluate(async size => {
          document.documentElement.style.fontSize = `${size}%`
          await document.fonts.ready
        }, textSize)
        const cards = page.locator('[data-case-related-list] > li')

        await expect(cards).toHaveCount(2)
        await expect(cards.locator('[data-case-related-meta] [data-year-mark]')).toHaveCount(2)
        for (const card of await cards.all()) {
          const title = await card.getByRole('heading', { level: 3 }).innerText()
          const link = card.getByRole('link', { name: new RegExp(`^${title} \\d{4} \\S`, 'u') })

          await expect(card.getByRole('link')).toHaveCount(1)
          await expect(link).toHaveAttribute('href', /^\/portfolio\/.+\/$/u)
          await expect(card.locator('[data-case-related-frame]')).toHaveAttribute('aria-hidden', 'true')
          const arrangement = await card.evaluate(element => {
            const artwork = element.querySelector('[data-case-related-frame]')?.getBoundingClientRect()
            const heading = element.querySelector('h3')?.getBoundingClientRect()
            const role = element.querySelector('[data-case-related-role]')?.getBoundingClientRect()
            const year = element.querySelector('[data-case-related-meta] [data-year-mark]')?.getBoundingClientRect()
            const bounds = element.getBoundingClientRect()

            if (!artwork || !heading || !role || !year) return null

            // The cover spans the card at 4:3, then the title and year, then the role.
            return (
              Math.abs(artwork.left - bounds.left) < 1 &&
              Math.abs(artwork.width - bounds.width) < 1 &&
              Math.abs(artwork.width / artwork.height - 4 / 3) < 0.01 &&
              heading.top >= artwork.bottom &&
              year.top >= artwork.bottom &&
              role.top >= heading.bottom - 1 &&
              Math.abs(heading.left - bounds.left) < 1
            )
          })

          expect(arrangement).toBe(true)
          const clipped = await card.evaluate(element => {
            const bounds = element.getBoundingClientRect()

            return [
              ...element.querySelectorAll('h3, [data-year-mark], [data-case-related-role], [data-case-related-shared]')
            ].some(child => {
              const rect = child.getBoundingClientRect()

              return (
                rect.left < bounds.left ||
                rect.right > bounds.right + 1 ||
                rect.bottom > bounds.bottom + 1 ||
                child.scrollWidth > child.clientWidth + 1 ||
                getComputedStyle(child).webkitLineClamp !== 'none'
              )
            })
          })

          expect(clipped).toBe(false)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
        const arrangedAs = await cards.evaluateAll(elements => {
          const first = elements[0]?.getBoundingClientRect()
          const second = elements[1]?.getBoundingClientRect()

          if (!first || !second) return null
          if (Math.abs(first.top - second.top) < 1 && second.left >= first.right - 1) return 'sideBySide'

          return Math.abs(first.left - second.left) < 1 &&
            Math.abs(first.width - second.width) < 1 &&
            second.top >= first.bottom - 1
            ? 'stacked'
            : null
        })

        expect(arrangedAs).toBe(layout)
      }
    })
  }

  for (const width of [390, 820, 1440]) {
    test(`related project hover and keyboard emphasis stay accessible at ${width}px in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript(value => {
        localStorage.setItem('theme', value)
      }, theme)
      await page.goto('/portfolio/smith-commerce/')
      await expect(page.locator('[data-case-related-card] h3')).toHaveText([/\S/u, /\S/u])
      for (const card of await page.locator('[data-case-related-list] > li').all()) {
        await card.scrollIntoViewIfNeeded()
        await page.mouse.move(0, 0)
        const bounds = await card.boundingBox()
        const title = card.getByRole('heading')
        const restingColor = await title.evaluate(element => getComputedStyle(element).color)
        const link = card.getByRole('link')

        const release = await highlight(link)

        expect(await card.boundingBox()).toEqual(bounds)
        await expect(title).not.toHaveCSS('color', restingColor)
        const hoverColor = await title.evaluate(element => getComputedStyle(element).color)

        await release()
        await page.mouse.move(0, 0)
        await page.keyboard.press('Tab')
        await link.focus()
        await expect(title).toHaveCSS('color', hoverColor)
        await expect(link).not.toHaveCSS('outline-style', 'none')
        const audit = await new AxeBuilder({ page })
          .include('[data-case-related-list]')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()

        expect(audit.violations).toEqual([])
        await link.evaluate(element => {
          element.blur()
        })
      }
    })
  }
}

test('continuation shelf links navigate by pointer and keyboard without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  const page = await context.newPage()

  try {
    await page.goto('/portfolio/smith-commerce/')
    // Professional work introduces itself by role, then by what it shares with this project.
    const cards = page.getByRole('region', { name: 'More professional work.' }).getByRole('link', {
      name: /^.+ \d{4} .+ In common: \S/u
    })
    const [first, second] = await cards.evaluateAll(links => links.map(link => link.getAttribute('href') ?? ''))

    expect([first, second]).toEqual([
      expect.stringMatching(/^\/portfolio\//u),
      expect.stringMatching(/^\/portfolio\//u)
    ])
    await cards.first().click()
    await expect(page).toHaveURL(first ?? '')
    await page.goto('/portfolio/smith-commerce/')
    await cards.nth(1).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(second ?? '')
  } finally {
    await context.close()
  }
})

for (const { prefix, heading, browse } of [
  { prefix: '', heading: 'More from the archive.', browse: 'Browse the archive' },
  { prefix: '/es', heading: 'Más del archivo.', browse: 'Ver el archivo' }
]) {
  for (const slug of ['unsaid', 'nomad-counter', 'eslint-config-santi020k']) {
    test(`${prefix}/portfolio/${slug}/ continues through the archive`, async ({ page }) => {
      const path = `${prefix}/portfolio/${slug}/`

      await page.goto(path)
      const region = page.getByRole('region', { name: heading })
      const related = await region
        .locator('[data-case-related-card]')
        .evaluateAll(links => links.map(link => link.getAttribute('href')))

      expect(related).toHaveLength(2)
      expect(related).not.toContain(path)
      await region.getByRole('link', { name: browse, exact: true }).press('Enter')
      await expect(page).toHaveURL(`${prefix}/projects/#archive`)
      const archive = await page
        .locator('#archive [data-portfolio-row]')
        .evaluateAll(links => links.map(link => link.getAttribute('href')))

      expect(archive).toEqual(expect.arrayContaining([path, ...related]))
    })
  }
}

for (const prefix of ['', '/es']) {
  test(`community stories link to one another and back to ${prefix}/portfolio/#community`, async ({ page }) => {
    await page.goto(`${prefix}/portfolio/react-js-colombia/`)
    const related = page.locator('[data-case-related-card]')
    const back = page.locator('[data-case-back]')

    await expect(related).toHaveAttribute('href', `${prefix}/portfolio/el-culto/`)
    await expect(back).toHaveAttribute('href', `${prefix}/portfolio/#community`)
    await related.press('Enter')
    await expect(page).toHaveURL(`${prefix}/portfolio/el-culto/`)
    await expect(related).toHaveAttribute('href', `${prefix}/portfolio/react-js-colombia/`)
    await expect(back).toHaveAccessibleName(prefix ? 'Volver a Comunidad' : 'Back to Community')
    await expect(page.locator('[data-case-close-back]')).toHaveAttribute('href', `${prefix}/portfolio/#community`)
    await back.press('Enter')
    await expect(page).toHaveURL(`${prefix}/portfolio/#community`)
    await expect(page.locator('#community-heading')).toBeInViewport()
  })
}
