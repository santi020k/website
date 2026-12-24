import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { linkCursor } from '../helpers/assertions'
import { highlight } from '../helpers/touch'

for (const locale of ['en', 'es'] as const) {
  const prefix = locale === 'es' ? '/es' : ''
  const name = locale === 'es' ? 'Temas relacionados' : 'Related topics'
  const developerTools = locale === 'es' ? 'Herramientas de desarrollo' : 'Developer tools'
  const openSource = locale === 'es' ? 'Código abierto' : 'Open source'

  test(`${locale} articles lead the archive before pagination and related topics`, async ({ page, browserName }) => {
    for (const archive of [
      { path: 'gaming', posts: 2, continuation: '[data-topic-guide-catalog]', middle: [] },
      { path: 'open-source', posts: 12, continuation: '[data-topic-guide-catalog]', middle: [] },
      { path: 'developer-experience', posts: 12, continuation: '[data-pager-number]', middle: ['data-split-pager'] },
      { path: 'developer-experience/2', posts: 7, continuation: '[data-pager-number]', middle: ['data-split-pager'] },
      { path: 'typescript/2', posts: 1, continuation: '[data-pager-number]', middle: ['data-split-pager'] }
    ]) {
      await page.goto(`${prefix}/blog/tags/${archive.path}/`)
      const reading = page.locator('[data-topic-reading]')
      const order = await reading
        .locator('[data-mono-head], [data-blog-index], [data-split-pager], [data-blog-topic-guide]')
        .evaluateAll(elements =>
          elements.map(element =>
            element
              .getAttributeNames()
              .find(attribute =>
                ['data-mono-head', 'data-blog-index', 'data-split-pager', 'data-blog-topic-guide'].includes(attribute)
              )
          )
        )

      expect(order).toEqual(['data-mono-head', 'data-blog-index', ...archive.middle, 'data-blog-topic-guide'])
      await expect(page.locator('[data-blog-row]')).toHaveCount(archive.posts)
      await expect(page.getByRole('navigation', { name, exact: true })).toHaveCount(1)
      await page.locator('[data-blog-row]').last().focus()
      await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
      await expect(reading.locator(archive.continuation).first()).toBeFocused()
    }
  })

  test(`${locale} related topics use the full archive on every page and retain destination totals`, async ({
    page
  }) => {
    for (const suffix of ['', '2/']) {
      await page.goto(`${prefix}/blog/tags/developer-experience/${suffix}`)
      const related = page.getByRole('navigation', { name, exact: true })
      await expect(related.locator('[data-blog-chip-label]')).toHaveText([
        developerTools,
        openSource,
        'CI/CD',
        'ESLint'
      ])
      await expect(related.locator('[data-blog-chip-count]')).toHaveText(['13', '12', '8', '9'])
      await expect(related.locator('[aria-current]')).toHaveCount(0)
      await expect(related.locator('a[href$="/developer-experience/"]')).toHaveCount(0)
      expect(
        await related.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')))
      ).toEqual(['developer-tools', 'open-source', 'ci-cd', 'eslint'].map(slug => `${prefix}/blog/tags/${slug}/`))
      const catalog = page.locator('[data-topic-guide-catalog]')
      await expect(catalog).toHaveText(locale === 'es' ? 'Los 30 temas' : 'All 30 topics')
      await expect(catalog).toHaveAttribute('href', `${prefix}/blog/tags/`)
    }

    await page
      .getByRole('navigation', { name, exact: true })
      .getByRole('link', { name: new RegExp(openSource, 'u') })
      .press('Enter')
    await expect(page).toHaveURL(`${prefix}/blog/tags/open-source/`)
    await expect(page.locator('#main')).toBeFocused()
    await expect(page.locator('[data-topic-archive-count] dt').first()).toHaveText(
      locale === 'es' ? 'artículos' : 'posts'
    )
    await expect(page.locator('[data-topic-archive-count] dd').first()).toHaveText('12')
    await expect(page.locator('[data-blog-row]')).toHaveCount(12)
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`${locale} related topic chips keep stable feedback, pointer targets, and reflow in ${theme}`, async ({
      page,
      browserName
    }) => {
      await page.addInitScript(value => {
        localStorage.setItem('theme', value)
      }, theme)
      // Reduced motion keeps the chips' rise still, so the box compares only the hover.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`${prefix}/blog/tags/developer-experience/`)
      const related = page.getByRole('navigation', { name, exact: true })
      // The first related topic, so Tab from the catalog link lands on it.
      const link = related.getByRole('link', { name: new RegExp(developerTools, 'u') })
      const count = link.locator('[data-blog-chip-count]')
      const label = link.locator('[data-blog-chip-label]')
      await related.scrollIntoViewIfNeeded()
      await expect(link).toBeInViewport()
      const initialBox = await link.boundingBox()
      const initialShadow = await link.evaluate(element => getComputedStyle(element).boxShadow)
      const initialSurface = await link.evaluate(element => getComputedStyle(element).backgroundColor)

      const release = await highlight(link)

      for (const target of [link, label, count]) await expect(target).toHaveCSS('cursor', linkCursor(browserName))
      // Hover draws the chip's ring in ink but never fills it, so it can't pass for the current topic.
      await expect(link).not.toHaveCSS('box-shadow', initialShadow)
      await expect(link).not.toHaveCSS('box-shadow', 'none')
      await expect(link).toHaveCSS('background-color', initialSurface)
      expect(await link.boundingBox()).toEqual(initialBox)
      await release()
      await page.locator('[data-topic-guide-catalog]').focus()
      await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
      await expect(link).toBeFocused()
      await expect(link).toHaveCSS('outline-style', 'solid')
      await expect(link).toHaveCSS('transition-property', 'none')
      await expect(count).toHaveCSS('transition-property', 'none')

      for (const [width, text] of [
        [390, '100%'],
        [1440, '100%'],
        [320, '200%']
      ] as const) {
        await page.setViewportSize({ width, height: 1100 })
        await page.evaluate(value => {
          document.documentElement.style.fontSize = value
        }, text)
        const boxes = await related.getByRole('link').evaluateAll(links =>
          links.map(element => {
            const rect = element.getBoundingClientRect()
            return (
              rect.height >= 44 &&
              rect.left >= 0 &&
              rect.right <= innerWidth + 1 &&
              element.scrollWidth <= element.clientWidth + 1
            )
          })
        )
        expect(boxes.every(Boolean)).toBe(true)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
      }
      await expectNoUnexpectedAccessibilityViolations(page)
    })
  }

  test.describe(`${locale} related topics without JavaScript`, () => {
    test.use({ javaScriptEnabled: false })

    test('native links reach the full topic archive and catalog', async ({ page }) => {
      await page.goto(`${prefix}/blog/tags/developer-experience/2/`)
      const link = page
        .getByRole('navigation', { name, exact: true })
        .getByRole('link', { name: new RegExp(openSource, 'u') })
      await expect(link).not.toHaveAttribute('target', '_blank')
      await link.press('Enter')
      await expect(page).toHaveURL(`${prefix}/blog/tags/open-source/`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(`${openSource}.`)
      await page.locator('[data-topic-guide-catalog]').press('Enter')
      await expect(page).toHaveURL(`${prefix}/blog/tags/`)
    })
  })
}
