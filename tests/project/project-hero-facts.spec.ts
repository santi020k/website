import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const theme of ['light', 'dark']) {
  for (const width of [320, 390, 1024, 1440]) {
    for (const textSize of [100, 200]) {
      test(`project hero keeps complete facts once at ${width}px, ${textSize}% in ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.addInitScript(value => {
          localStorage.setItem('theme', value)
        }, theme)
        for (const slug of ['smith-commerce', 'lumen-ui']) {
          await page.goto(`/portfolio/${slug}/`)
          await page.evaluate(size => {
            document.documentElement.style.fontSize = `${size}%`
          }, textSize)
          await page.evaluate(() => document.fonts.ready)
          // v6 opens the sheet with the facts as ruled rows (CaseFacts); the stage carries the type.
          const card = page.locator('[data-case-facts-grid]')
          const passive = card.locator(
            '[data-case-fact="client"], [data-case-fact="role"], [data-case-fact="timeline"], [data-case-fact="status"]'
          )

          await expect(card).toBeVisible()
          await expect(page.getByRole('region', { name: 'At a glance', exact: true })).toHaveCount(0)
          // The story's own ledgers have their own terms; the facts occur once.
          await expect(page.locator('dt').filter({ hasText: /^(?:Role|Timeline|Status)$/u })).toHaveCount(3)
          await expect(card.locator('dt')).toHaveText([
            slug === 'smith-commerce' ? 'Clients' : 'Type',
            'Role',
            'Timeline',
            'Status',
            /^Stack\(\d+\)$/u,
            'Links'
          ])
          await expect(card.locator('[data-case-fact="role"] dd')).toHaveText(
            slug === 'smith-commerce' ? 'Senior Front End Developer' : 'Creator'
          )
          // Work for more than one client lists each client on its own line.
          if (slug === 'smith-commerce') {
            await expect(card.locator('[data-case-fact="client"] [data-case-clients] li')).toHaveText([
              'Marcone',
              'F.W. Webb'
            ])
          }
          await expect(page.locator('[data-case-stage] [data-mono-stage-kicker]')).toHaveText(
            new RegExp(`^${slug === 'smith-commerce' ? 'Professional work' : 'Personal project'} \\d{4}`, 'u')
          )
          await expect(passive.locator('a, button, [tabindex]')).toHaveCount(0)
          const overflow = await card.evaluate(element => {
            const bounds = element.getBoundingClientRect()
            const clipped: string[] = []
            // Values end exactly on the grid's edge. Firefox reports each edge from 1/60px layout
            // units through single-precision floats, so a range's right edge can read a few
            // hundred-thousandths of a pixel past an identical box edge.
            const epsilon = 0.01
            // A closed "More technologies" disclosure keeps its list out of the layout, so only
            // read what is rendered: everything outside it, plus its summary.
            const rendered = (node: Node) => {
              const disclosure = node.parentElement?.closest('details')

              return !disclosure || disclosure.open || Boolean(node.parentElement?.closest('summary'))
            }

            for (const child of element.querySelectorAll('dt, dd, h2')) {
              const walker = document.createTreeWalker(child, NodeFilter.SHOW_TEXT)
              const rects: DOMRect[] = []

              for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                if (!rendered(node)) continue
                const range = document.createRange()

                range.selectNodeContents(node)
                rects.push(...range.getClientRects())
              }
              if (
                rects.some(
                  rect =>
                    rect.width &&
                    (rect.left < bounds.left - epsilon ||
                      rect.right > bounds.right + epsilon ||
                      rect.top < bounds.top - epsilon ||
                      rect.bottom > bounds.bottom + epsilon)
                )
              ) {
                clipped.push(child.textContent)
              }
            }
            return clipped
          })

          expect(overflow).toEqual([])
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        }
      })
    }
  }

  test(`project hero facts are passive and accessible in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(value => {
      localStorage.setItem('theme', value)
    }, theme)
    await page.goto('/portfolio/smith-commerce/')
    // The plain facts (client, role, timeline, status) are text, not controls.
    const card = page.locator('[data-case-fact="role"]')

    await card.scrollIntoViewIfNeeded()
    const appearance = () =>
      card.evaluate(element =>
        [element, ...element.querySelectorAll('*')].map(child => {
          const style = getComputedStyle(child)

          return [style.backgroundColor, style.color, style.transform, style.borderColor]
        })
      )
    const before = await appearance()

    await card.hover()
    expect(await appearance()).toEqual(before)
    const audit = await new AxeBuilder({ page })
      .include('[data-case-facts-grid]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()

    expect(audit.violations).toEqual([])
  })
}
