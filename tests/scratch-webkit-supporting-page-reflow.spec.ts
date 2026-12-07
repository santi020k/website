import { readFileSync } from 'node:fs'
import { expect, type Locator, type Page, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from './helpers/accessibility'

const openPage = async (page: Page, route: string, textSize: number) => {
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
  await page.evaluate(() => document.fonts.ready)
}

const tabTo = async (page: Page, target: Locator, browserName: string, backwards = false) => {
  const modifiers = `${backwards ? 'Shift+' : ''}${browserName === 'webkit' ? 'Alt+' : ''}`

  for (let step = 0; step < 160; step++) {
    await page.keyboard.press(`${modifiers}Tab`)
    if (await target.evaluate(element => element === document.activeElement)) return
  }
  throw new Error('The control was not reachable through the page tab order')
}

const expectWholeWords = async (copy: Locator) => {
  const broken = await copy.evaluateAll(elements =>
    elements.flatMap(element => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      const words: string[] = []
      let node = walker.nextNode()

      while (node) {
        for (const match of (node.textContent ?? '').matchAll(/[A-Za-z0-9]+/gu)) {
          const range = document.createRange()

          range.setStart(node, match.index)
          range.setEnd(node, match.index + match[0].length)
          const lines = new Set(
            [...range.getClientRects()].filter(rect => rect.width > 0).map(rect => Math.round(rect.y))
          )

          if (lines.size > 1) words.push(match[0])
        }
        node = walker.nextNode()
      }
      return words
    })
  )

  expect(broken, 'Control labels and numbers should not break into narrow fragments').toEqual([])
}

const expectReadingWords = async (copy: Locator, width: number) => {
  if (width >= 390) await expectWholeWords(copy)
}

const expectOutline = async (control: Locator) => {
  const outline = await control.evaluate(element => {
    const style = getComputedStyle(element)

    return { width: Number.parseFloat(style.outlineWidth), color: style.outlineColor, style: style.outlineStyle }
  })

  expect(outline.width).toBeGreaterThanOrEqual(2)
  expect(outline.style).toBe('solid')
  expect(outline.color).not.toMatch(/transparent|rgba\([^)]*, 0\)$/u)
}

const expectLoadedLogos = async (logos: Locator) => {
  expect(await logos.count()).toBeGreaterThan(0)
  for (const logo of await logos.all()) {
    await logo.scrollIntoViewIfNeeded()
    await expect(logo).toBeVisible()
    await expect
      .poll(() =>
        logo.evaluate(element => {
          if (!(element instanceof HTMLImageElement)) return false
          return element.complete && element.naturalWidth > 0
        })
      )
      .toBe(true)
  }
}

const expectInside = async (elements: Locator) => {
  const outside = await elements.evaluateAll(items =>
    items.flatMap(element => {
      const rect = element.getBoundingClientRect()
      const parent = element.parentElement?.getBoundingClientRect()

      if (!parent) throw new Error('Expected a containing element')
      return rect.left < Math.max(0, parent.left) - 1 || rect.right > Math.min(innerWidth, parent.right) + 1
        ? [element.textContent || element.getAttribute('src') || element.tagName]
        : []
    })
  )

  expect(outside, 'Controls and logos must remain inside their containers and the viewport').toEqual([])
}

for (const width of [320, 390, 1440]) {
  for (const textSize of [100, 200]) {
    for (const theme of ['light', 'dark'] as const) {
      test.describe(`Supporting pages at ${width}px and ${textSize}% in ${theme}`, () => {
        test.use({ viewport: { width, height: width < 500 ? 844 : 900 }, colorScheme: theme, reducedMotion: 'reduce' })

        test('technology totals and links remain readable and operable', async ({ page, browserName }) => {
          await openPage(page, '/projects/', textSize)
          // v6 closes /projects/ on the shared toolkit lanes: a heading with the total as a
          // decorative count, the scope line, and two lanes of tool chips with project counts.
          const snapshot = page.locator('#technology-snapshot')
          const tools = snapshot.locator('[data-tool-chip]')

          await expect(snapshot.getByRole('heading', { name: 'Follow the stack', level: 2 })).toBeVisible()
          await expect(snapshot.locator('[data-mono-head-aside] p')).toHaveText(
            /^18 selected technologies from \d+ personal projects\. Each count shows how many of those projects use the tool\.$/u
          )
          await expect(snapshot.locator('h2 .mono-count')).toHaveAttribute('aria-hidden', 'true')
          await expect(snapshot.locator('h2 .mono-count')).toHaveText(/^\(\d+\)$/u)
          await expectWholeWords(snapshot.locator('h2, [data-tool-chip-count]'))
          await expectReadingWords(snapshot.locator('[data-toolkit-lane-head] h3'), width)
          await expectInside(snapshot.locator('[data-toolkit-lane-tags] > li, [data-tool-chip]'))
          await expectReadingWords(tools, width)
          await expect(tools).toHaveCount(18)
          await expect(snapshot.getByRole('list', { name: 'Top of mind' }).getByRole('link')).toHaveCount(6)
          await expect(snapshot.getByRole('list', { name: 'In rotation' }).getByRole('link')).toHaveCount(12)
          await expect(snapshot.getByRole('link', { name: 'React Native 1', exact: true })).toBeVisible()
          await expect(snapshot.getByRole('link', { name: 'All technologies', exact: true })).toHaveAttribute(
            'href',
            '/technologies/'
          )
          await expect(snapshot.locator('a[href="/technologies/"]')).toHaveCount(1)
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
          const react = snapshot.getByRole('link', { name: /^React\.js/ })

          await expect(react).toHaveAccessibleName('React.js 4')
          await tabTo(page, react, browserName)
          await expect(react).toBeFocused()
          await expectOutline(react)
          await page.keyboard.press('Enter')
          await expect(page).toHaveURL(/\/technologies\/react-js\/$/)
          await expect(page.getByRole('heading', { level: 1 })).toContainText('React.js')
        })

        test('organization chapters fit and keep keyboard focus', async ({ page, browserName }) => {
          await openPage(page, '/about/', textSize)
          // v6 sets each organization as a chapter panel (cover, year, span, name, role, context,
          // impact, and a case-study link); with reduced motion the band is a native scroller.
          const chapters = page.locator('[data-about-chapters]')
          const links = chapters.locator('[data-about-chapter] > a')
          const status = chapters.locator('[data-about-chapters-count]')
          const firstStatus = await status.textContent()

          await expectWholeWords(status)
          await expectInside(chapters.locator('[data-about-chapters-heading] > *'))
          await expectInside(chapters.locator('[data-about-chapters-heading] h2'))
          await expect(chapters.getByRole('heading', { level: 2 })).toBeVisible()
          await expect(links).toHaveCount(9)

          const expectReadableChapter = async (link: Locator) => {
            const copy = link.locator('[data-about-chapter-copy]')

            await expectReadingWords(copy.locator('h3, [data-about-chapter-role], [data-about-chapter-span]'), width)
            const clipped = await copy.evaluate(sheet => {
              const bounds = sheet.getBoundingClientRect()

              return [
                ...sheet.querySelectorAll(
                  'h3, p, [data-about-chapter-span], [data-about-chapter-role], [data-about-chapter-action]'
                )
              ].flatMap(child => {
                const range = document.createRange()

                range.selectNodeContents(child)
                return [...range.getClientRects()].some(
                  rect =>
                    rect.width > 0 &&
                    (rect.left < bounds.left - 1 || rect.right > bounds.right + 1 || rect.bottom > bounds.bottom + 1)
                )
                  ? [child.textContent]
                  : []
              })
            })

            expect(clipped, 'Organization names, context, and actions must fit their chapter panels').toEqual([])
          }

          for (const link of await links.all()) {
            await tabTo(page, link, browserName)
            await expect(link).toBeFocused()
            await expect(link).toHaveAttribute('href', /^\/portfolio\/[^/]+\/$/u)
            await expect(link).toBeInViewport()
            await expectOutline(link)
            await expectLoadedLogos(link.locator('[data-about-chapter-art]'))
            await expectInside(link.locator('[data-about-chapter-frame], [data-about-chapter-copy]'))
            await expectReadableChapter(link)
          }
          await expect(status).toHaveText(firstStatus ?? '')

          const firstCaseStudy = links.first()
          const href = await firstCaseStudy.getAttribute('href')

          await tabTo(page, firstCaseStudy, browserName, true)
          await expectOutline(firstCaseStudy)
          await page.keyboard.press('Enter')
          await expect(page).toHaveURL(href ?? '')
        })

        test('topic cards reflow and announce their count once', async ({ page, browserName }) => {
          await openPage(page, '/blog/tags/', textSize)
          const filter = page.getByRole('searchbox', { name: 'Find a topic' })

          // A single long topic word, so the reflow check covers a word that cannot break.
          await filter.fill('accessibility')
          const topic = page.locator('#tags-list a:visible')

          await expect(topic).toHaveCount(1)
          await expect(topic).toHaveAccessibleName(/^Accessibility \d+ posts?$/u)
          await expectInside(topic.locator('[data-topic-name], [data-topic-count]'))
          await expectReadingWords(topic.locator('[data-topic-name]'), width)
          await expect(page.locator('#tag-filter-status')).toContainText('1 topic')
          await tabTo(page, topic, browserName)
          await expect(topic).toBeFocused()
          await expectOutline(topic)
          await page.keyboard.press('Enter')
          await expect(page).toHaveURL(/\/blog\/tags\/accessibility\/$/)
          await expect(page.getByRole('heading', { level: 1 })).toContainText('Accessibility')
        })

        test('speaking actions and evidence labels keep readable words', async ({ page, browserName }) => {
          await openPage(page, '/speaking/', textSize)
          const actions = page.locator('[data-speaking-band-actions] a, [data-speaking-brief-channel] a')

          await expectWholeWords(actions)
          await expectInside(actions)
          const timeline = page.locator('[data-speaking-timeline]')
          const evidence = timeline.locator('[data-session-evidence]')
          await expect(evidence).toHaveCount(8)
          await expectReadingWords(evidence, width)
          await expectReadingWords(timeline.locator('[data-session-title], [data-session-tags]'), width)
          // Timeline rows sit on the sheet; tags and links stay inside their row.
          await expectInside(
            timeline.locator('[data-session-evidence], [data-session-tags] > li, [data-session-links] a')
          )
          const story = page.getByRole('link', { name: 'Read the community story' })

          await tabTo(page, story, browserName)
          await expect(story).toBeFocused()
          await expectOutline(story)
          await page.keyboard.press('Enter')
          await expect(page).toHaveURL(/\/portfolio\/react-js-colombia\/$/)
          await expect(page.getByRole('heading', { level: 1 })).toContainText('ReactJS Colombia')
        })
      })
    }
  }
}

for (const theme of ['light', 'dark'] as const) {
  test(`supporting surfaces pass accessibility checks with enlarged text in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await openPage(page, '/projects/', 200)
    await expect(page.locator('#technology-snapshot')).toBeVisible()
    await expectNoUnexpectedAccessibilityViolations(page)
    await page.goto('/about/')
    await expectNoUnexpectedAccessibilityViolations(page)
    await page.goto('/speaking/')
    await expectNoUnexpectedAccessibilityViolations(page)
    await page.goto('/blog/tags/')
    await expectNoUnexpectedAccessibilityViolations(page)
  })
}

test.beforeEach(async ({ page }) => {
  const css = readFileSync('/private/tmp/claude-501/s/812621929823/scratchpad/wk/inject.css', 'utf8')

  await page.addInitScript(content => {
    const add = () => {
      const style = document.createElement('style')

      style.dataset.scratch = ''
      style.textContent = content
      document.head.append(style)
    }

    if (document.head && document.readyState !== 'loading') add()
    else document.addEventListener('DOMContentLoaded', add, { once: true })
  }, css)
})
