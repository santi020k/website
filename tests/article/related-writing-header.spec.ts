import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const examples = [
  { route: '/blog/run-repo-on-mac-with-silo-dxmt/', action: 'Browse all posts', href: '/blog/' },
  {
    route: '/blog/why-i-moved-my-eslint-library-to-eslint-config-basic/',
    action: 'Explore the developer experience guide',
    href: '/developer-experience/'
  }
]
const nextKeys = {
  chromium: 'Tab',
  firefox: 'Tab',
  webkit: process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'
}
const previousKeys = {
  chromium: 'Shift+Tab',
  firefox: 'Shift+Tab',
  webkit: process.platform === 'darwin' ? 'Alt+Shift+Tab' : 'Shift+Tab'
}

test.use({ reducedMotion: 'reduce' })

for (const locale of ['en', 'es'] as const) {
  test(`section labels keep complete words in ${locale}`, async ({ page }) => {
    await page.goto(`${locale === 'es' ? '/es' : ''}/blog/playwright-accessibility-checks-that-teams-keep-running/`)
    // v6 sets the section name as the MonoHeading title; its count is a decorative superscript.
    const label = page.locator('#related-writing')
    await expect(label).toHaveAccessibleName(locale === 'es' ? 'Artículos relacionados' : 'Related writing')

    for (const width of [320, 800, 1440]) {
      await page.setViewportSize({ width, height: 1000 })
      for (const textSize of ['100%', '200%']) {
        await page.evaluate(async size => {
          document.documentElement.style.fontSize = size
          await document.fonts.ready
        }, textSize)
        expect(
          await label.evaluate(element => {
            const bounds = element.getBoundingClientRect()
            // A split title paints each word as one box of letters; a plain title is a text node.
            const words = [...element.querySelectorAll('.ui-split-text__word')]
            const textWords = () => {
              const text = element.firstChild
              if (text?.nodeType !== Node.TEXT_NODE) throw new Error('Expected a section label')
              return [...(text.textContent ?? '').matchAll(/\S+/gu)].map(match => {
                const range = document.createRange()
                range.setStart(text, match.index)
                range.setEnd(text, match.index + match[0].length)
                return { rectangles: [...range.getClientRects()], word: match[0] }
              })
            }
            const boxes =
              words.length > 0
                ? words.map(word => ({
                    rectangles: [...word.getClientRects()],
                    word: [...word.querySelectorAll('[data-ui-split-value]')]
                      .map(item => item.getAttribute('data-ui-split-value'))
                      .join('')
                  }))
                : textWords()
            if (boxes.length === 0) throw new Error('Expected section label words')
            return boxes
              .filter(
                ({ rectangles }) =>
                  new Set(rectangles.map(rectangle => rectangle.top)).size !== 1 ||
                  rectangles.some(rectangle => rectangle.left < bounds.left - 1 || rectangle.right > bounds.right + 1)
              )
              .map(({ word }) => word)
          }),
          `${locale} label at ${width}px and ${textSize} text`
        ).toEqual([])
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      }
    }
  })
}

for (const width of [320, 1440]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`Topic context remains readable and keyboard usable at ${width}px in ${theme}`, async ({
      page,
      browserName
    }) => {
      await page.setViewportSize({ width, height: 1000 })
      await page.emulateMedia({ colorScheme: theme })
      for (const example of examples) {
        await page.goto(example.route)
        for (const size of ['100%', '200%']) {
          await page.evaluate(async textSize => {
            document.documentElement.style.fontSize = textSize
            await document.fonts.ready
          }, size)
          const header = page.locator('[data-post-related] [data-mono-head]')
          await expect(header.getByRole('heading', { level: 2 })).toHaveAccessibleName('Related writing')
          await expect(header.locator('[data-mono-head-aside] > p').first()).toHaveText(
            'Keep reading in the same thread.'
          )
          const browse = header.getByRole('link', { name: example.action, exact: true })
          await expect(browse).toHaveAttribute('href', example.href)
          const topics = header
            .getByRole('navigation', { name: 'Topics shared with these recommendations' })
            .getByRole('link')

          expect(await topics.count()).toBeGreaterThan(0)
          expect(await topics.count()).toBeLessThanOrEqual(2)
          await topics.last().focus()
          await page.keyboard.press(nextKeys[browserName])
          await expect(browse).toBeFocused()
          await page.keyboard.press(previousKeys[browserName])
          await expect(topics.last()).toBeFocused()
          await page.keyboard.press(nextKeys[browserName])
          expect(
            await browse.evaluate(element => {
              const style = getComputedStyle(element)
              return style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) > 0
            })
          ).toBe(true)
          expect(
            await header.evaluate(element => {
              const bounds = element.getBoundingClientRect()
              const gallery = element
                .closest('[data-post-related]')
                ?.querySelector('[data-post-related-list]')
                ?.getBoundingClientRect()
              return (
                bounds.left >= 0 &&
                bounds.right <= innerWidth + 1 &&
                gallery !== undefined &&
                gallery.top >= bounds.bottom &&
                [...element.querySelectorAll('h2, p, a')].every(item => item.scrollWidth <= item.clientWidth + 1) &&
                [...element.querySelectorAll('[data-related-topic-list] a')].every(
                  item => item.getBoundingClientRect().height >= 44
                )
              )
            })
          ).toBe(true)
          const audit = await new AxeBuilder({ page })
            .include('[data-post-related] [data-mono-head]')
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze()
          expect(audit.violations).toEqual([])
        }
      }
    })
  }
}

test.describe('Related writing without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  for (const example of examples) {
    test(`the header retains its native browse destination on ${example.route}`, async ({ page }) => {
      await page.goto(example.route)
      await page
        .locator('[data-post-related] [data-mono-head]')
        .getByRole('link', { name: example.action, exact: true })
        .press('Enter')
      await expect(page).toHaveURL(example.href)
    })
  }
})

for (const prefix of ['', '/es']) {
  test(`an article links back to its project on ${prefix}/blog/`, async ({ page }) => {
    await page.goto(`${prefix}/blog/coolstead-v2/`)
    const projects = page.getByRole('list', {
      name: prefix ? 'Detrás de este artículo' : 'Behind this article',
      exact: true
    })
    const link = projects.getByRole('link', { name: 'Coolstead', exact: true })

    await expect(projects.getByRole('link')).toHaveCount(1)
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44)
    // The other article about the same project leads the recommendations.
    await expect(page.locator('[data-post-related-link]').first()).toHaveAttribute(
      'href',
      `${prefix}/blog/coolstead-safety-first-mac-cooling/`
    )
    await link.press('Enter')
    await expect(page).toHaveURL(`${prefix}/portfolio/coolstead/`)
  })
}

test('topic context explains the displayed articles and follows its archive links', async ({ page }) => {
  await page.goto('/blog/playwright-accessibility-checks-that-teams-keep-running/')
  const topics = page
    .locator('[data-post-related] [data-mono-head]')
    .getByRole('navigation', { name: 'Topics shared with these recommendations' })

  await expect(topics.getByRole('link')).toHaveText(['Accessibility', 'Testing'])
  await expect(topics.getByRole('link', { name: 'Accessibility', exact: true })).toHaveAttribute(
    'href',
    '/blog/tags/accessibility/'
  )
  await expect(topics.getByRole('link', { name: 'Testing', exact: true })).toHaveAttribute(
    'href',
    '/blog/tags/testing/'
  )
  await topics.getByRole('link', { name: 'Accessibility', exact: true }).press('Enter')
  await expect(page).toHaveURL('/blog/tags/accessibility/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Accessibility')
})

test.describe('Topic context without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('shared topics are usable native destinations', async ({ page }) => {
    await page.goto('/blog/playwright-accessibility-checks-that-teams-keep-running/')
    await page
      .locator('[data-post-related] [data-mono-head]')
      .getByRole('link', { name: 'Testing', exact: true })
      .press('Enter')
    await expect(page).toHaveURL('/blog/tags/testing/')
  })
})
