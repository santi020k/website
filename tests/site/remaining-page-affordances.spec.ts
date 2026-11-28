import { expect, type Locator, type Page, test } from '@playwright/test'

import { requireValue } from '../helpers/assertions'

const openWithTextSize = async (page: Page, route: string, textSize: number) => {
  // Apply the reading preference before layout, as in the other responsive suites.
  // Changing the root after load can keep reflowing beyond two animation frames.
  await page.addInitScript(size => {
    const apply = () => {
      const root = document.querySelector('html')

      if (!root) return false
      root.style.fontSize = `${size}%`
      return true
    }

    if (!apply()) {
      const observer = new MutationObserver(() => {
        if (apply()) observer.disconnect()
      })

      observer.observe(document, { childList: true })
    }
  }, textSize)
  await page.goto(route)
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise<void>(resolve =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          resolve()
        })
      )
    )
  })
}

const expectWholeText = async (locator: Locator, pattern: RegExp) => {
  const split = await locator.evaluateAll(
    (elements, expression) =>
      elements.flatMap(element => {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
        const failures: string[] = []
        let node = walker.nextNode()

        while (node) {
          for (const match of (node.textContent ?? '').matchAll(new RegExp(expression.source, expression.flags))) {
            const range = document.createRange()

            range.setStart(node, match.index)
            range.setEnd(node, match.index + match[0].length)
            if (range.getClientRects().length > 1) failures.push(match[0])
          }
          node = walker.nextNode()
        }
        return failures
      }),
    { source: pattern.source, flags: `${pattern.flags}g` }
  )

  expect(split).toEqual([])
}

for (const width of [390, 1440]) {
  for (const textSize of [100, 150, 200]) {
    for (const theme of ['light', 'dark'] as const) {
      test.describe(`Remaining affordances at ${width}px, ${textSize}% text, ${theme}`, () => {
        test.use({ viewport: { width, height: 844 }, colorScheme: theme, reducedMotion: 'reduce' })

        test('home statistics stay inside their columns and discovery rows remain readable', async ({
          page,
          browserName
        }) => {
          await openWithTextSize(page, '/', textSize)
          const stats = page.locator('[data-mono-stat]')

          await expect(stats).toHaveCount(4)
          const outside = await stats.evaluateAll(elements =>
            elements.flatMap(element => {
              const bounds = element.getBoundingClientRect()
              const value = element.querySelector('[data-mono-stat-value]')
              const rect = value?.getBoundingClientRect()

              return !rect || rect.left < bounds.left - 1 || rect.right > bounds.right + 1 ? [value?.textContent] : []
            })
          )

          expect(outside).toEqual([])
          await expectWholeText(page.locator('[data-writing-row] h3'), /authentication|without|sharing|accounts/u)
          await expectWholeText(page.locator('[data-mono-writing-index]'), /\(00[1-5]\)/u)
          await expectWholeText(page.locator('[data-home-showcase="projects"] h3'), /RoadScore|Between/u)
          const rows = page.locator('[data-writing-row]')
          const first = rows.first()
          const href = requireValue(await first.getAttribute('href'))

          await first.focus()
          await expect(first).toBeFocused()
          await expect(first).toHaveCSS('outline-style', 'solid')
          await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
          await expect(rows.nth(1)).toBeFocused()
          await first.focus()
          await page.keyboard.press('Enter')
          await expect(page).toHaveURL(href)
        })

        if (width === 390 && textSize > 100) {
          test('home project captions span the full card width at enlarged text sizes', async ({ page }) => {
            await openWithTextSize(page, '/', textSize)
            // Each independent build is a framed cover with a caption (title and year mark) beneath it.
            const cramped = await page
              .locator('[data-home-showcase="projects"] [data-mono-grid-card]')
              .evaluateAll(elements =>
                elements.flatMap(element => {
                  const caption = element.querySelector('[data-mono-grid-caption]')?.getBoundingClientRect()
                  const frame = element.querySelector('[data-mono-grid-frame]')?.getBoundingClientRect()

                  return !caption || !frame || caption.right < frame.right - 1 ? [element.textContent] : []
                })
              )

            expect(cramped).toEqual([])
          })
        }

        test('supporting headings, history chapters, and speaker facts fit enlarged reading columns', async ({
          page
        }) => {
          for (const route of [
            '/developer-experience/',
            '/technologies/',
            '/blog/tags/',
            '/speaking/',
            '/offline/',
            '/privacy/',
            '/terms/',
            '/accessibility/',
            '/history/'
          ]) {
            await openWithTextSize(page, route, textSize)
            await expectWholeText(page.getByRole('heading', { level: 1 }), /\b[a-z]{4,}\b/iu)
          }

          const chapters = page.getByRole('navigation', { name: 'Jump to a design era' })
          const outside = await chapters.evaluate(element => {
            const bounds = element.getBoundingClientRect()

            return [...element.querySelectorAll('li')]
              .filter(child => {
                const rect = child.getBoundingClientRect()

                return rect.left < bounds.left - 1 || rect.right > bounds.right + 1
              })
              .map(child => child.textContent)
          })

          expect(outside).toEqual([])
          const thirdChapter = chapters.locator('a[href="#v3"]')

          await thirdChapter.focus()
          await expect(thirdChapter).toBeFocused()
          await expect(thirdChapter).toBeInViewport()
          await page.keyboard.press('Enter')
          await expect(page).toHaveURL(/#v3$/u)
          await expect(page.locator('#v3')).toBeInViewport()
          await openWithTextSize(page, '/speaking/', textSize)
          const facts = page.getByRole('complementary', { name: 'Speaker profile' }).locator('dl')

          await expect(facts.locator('dt')).toHaveCount(2)
          await expectWholeText(facts, /Community|Medellín/u)
        })

        test('technology labels and counts remain legible while filtering with the keyboard', async ({
          page,
          browserName
        }) => {
          await openWithTextSize(page, '/technologies/', textSize)
          for (const name of ['Core', 'Regular', 'Selective']) {
            const group = page.locator('[data-technology-intro]').filter({
              has: page.getByRole('heading', { name, exact: true })
            })

            await expect(group.locator('[data-technology-group-count]')).toHaveText(/^\d+ tools? · /u)
          }
          const items = page.locator('[data-technology-item]')

          expect(await items.count()).toBeGreaterThan(100)
          await expectWholeText(items, /^\d+$/u)
          await expectWholeText(page.locator('[data-technology-label]'), /React\.js|TypeScript/u)
          // The stage's actions follow its search shortcut in the tab order.
          const actions = page.locator('[data-mono-stage-actions]')

          await actions.getByRole('link', { name: 'Find a technology' }).focus()
          await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
          await expect(actions.getByRole('link', { name: 'Browse work' })).toBeFocused()
          await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
          await expect(actions.getByRole('link', { name: 'Portfolio', exact: true })).toBeFocused()
          const search = page.getByRole('searchbox', { name: 'Find a technology' })

          await search.fill('typescript')
          await expect(page.locator('[data-technology-item]:visible')).toHaveCount(1)
          await expect(page.locator('#technology-filter-status')).toHaveText('1 technology found.')
          await expect(page.getByRole('region', { name: 'Matches for “typescript”', exact: true })).toBeVisible()
          await expect(page.getByRole('heading', { name: 'Matches for “typescript”', exact: true })).toBeVisible()
          await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
          const result = page.locator('[data-technology-item]:visible a')
          const href = requireValue(await result.getAttribute('href'))

          await expect(result).toBeFocused()
          await expect(result).toBeInViewport()
          await expect(result).toHaveCSS('outline-style', 'solid')
          await page.keyboard.press('Enter')
          await expect(page).toHaveURL(href)
        })
      })
    }
  }
}

// History lists six eras (v1–v6). The v6 stage keeps them as one indexed column at every width.
const historyChapterColumns = [
  [640, 1],
  [768, 1],
  [840, 1],
  [959, 1]
] as const

for (const [width, columns] of historyChapterColumns) {
  test(`history arranges its six chapter links in ${columns} column at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openWithTextSize(page, '/history/', 100)
    const chapters = page.getByRole('navigation', { name: 'Jump to a design era' })
    const links = chapters.getByRole('link')

    await expect(links).toHaveCount(6)
    const layout = await links.evaluateAll((elements, count) => {
      const bounds = elements.map(element => element.getBoundingClientRect())
      const rows = Array.from({ length: Math.ceil(bounds.length / count) }, (_, index) =>
        bounds.slice(index * count, (index + 1) * count)
      )
      // The centered links have different heights when a date wraps. Each row must
      // share a band, but its top edges need not match.
      const bands = rows.map(row => ({
        bottom: Math.max(...row.map(rect => rect.bottom)),
        overlap: Math.min(...row.map(rect => rect.bottom)) - Math.max(...row.map(rect => rect.top)),
        top: Math.min(...row.map(rect => rect.top))
      }))

      return {
        columnStarts: new Set(bounds.map(rect => Math.round(rect.left))).size,
        right: Math.max(...bounds.map(rect => rect.right)),
        rowOverlap: Math.min(...bands.map(band => band.overlap)),
        rowsStack: bands.every((band, index) => band.top >= (bands[index - 1]?.bottom ?? band.top) - 1)
      }
    }, columns)
    const bounds = requireValue(await chapters.boundingBox())

    expect(layout.columnStarts).toBe(columns)
    expect(layout.rowOverlap).toBeGreaterThan(0)
    expect(layout.rowsStack).toBe(true)
    // Index rows hug their labels and never run past the navigation.
    expect(layout.right).toBeLessThanOrEqual(bounds.x + bounds.width + 1)
  })
}
