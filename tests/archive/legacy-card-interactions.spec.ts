import AxeBuilder from '@axe-core/playwright'
import { expect, type Locator, type Page, test } from '@playwright/test'

import { waitForVisibleAnimations } from '../helpers/accessibility'

const setTextSize = async (page: Page, textSize: number) => {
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
}

const expectWholeWords = async (copy: Locator) => {
  const broken = await copy.evaluateAll(elements =>
    elements.flatMap(element => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      const words: string[] = []
      let node = walker.nextNode()

      while (node) {
        for (const match of (node.textContent ?? '').matchAll(/[A-Za-z]+/gu)) {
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

  expect(broken, 'Card padding must leave room for ordinary words at enlarged text sizes').toEqual([])
}

// v6 sets these as numbered rows: an (nn) index, a heading, and copy, with no card chrome.
// The entrance reveal reaches full opacity before its rise finishes easing, so wait until the card
// stops moving before reading its resting appearance.
const isAtRest = (card: Locator) =>
  card.evaluate(async element => {
    const start = getComputedStyle(element).transform

    await new Promise(resolve => setTimeout(resolve, 120))

    return getComputedStyle(element).transform === start
  })

const hoverAppearance = (card: Locator) =>
  card.evaluate(element =>
    [
      element,
      ...element.querySelectorAll(
        '[data-about-principle-index], [data-speaking-index], [data-profile-manifesto-index], h3, :scope > p, [data-testimonial-quote], [data-slot="avatar"], blockquote'
      )
    ].map(node => {
      const style = getComputedStyle(node)

      return { color: style.color, transform: style.transform, spacing: style.letterSpacing, shadow: style.boxShadow }
    })
  )

const expectNewsletterLayout = async (newsletter: Locator, stacked: boolean) => {
  const button = newsletter.getByRole('button', { name: 'Subscribe' })
  // Native focus can still be scrolling; read all boxes in the same frame.
  const { field, action, controls } = await newsletter.evaluate(element => {
    const input = element.querySelector('input[type="email"]')
    const submit = element.querySelector('button')
    const controls = element.querySelector('[data-newsletter-controls]')
    const bounds = (node: Element) => {
      const rect = node.getBoundingClientRect()

      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
    }

    if (!input || !submit || !controls) throw new Error('Newsletter controls need rendered boxes')
    return { field: bounds(input), action: bounds(submit), controls: bounds(controls) }
  })

  expect(field.width).toBeGreaterThan(150)
  await expect(button.locator('[data-newsletter-submit-label]')).toBeVisible()
  if (stacked) {
    expect(field.width).toBeGreaterThanOrEqual(controls.width - 1)
    expect(action.y).toBeGreaterThanOrEqual(field.y + field.height)
  } else {
    expect(action.x).toBeGreaterThanOrEqual(field.x + field.width)
    expect(Math.abs(action.y - field.y)).toBeLessThan(1)
  }
}

test('engineering principles preserve complete accessible headings', async ({ page }) => {
  await page.goto('/developer-experience/')
  // v6 sets the principles as the operating-model manifesto lines.
  const cards = page.locator('[data-profile-manifesto-line]')
  const titles = [
    'Measure friction before choosing tools',
    'Turn repeated judgment into clear defaults',
    'Keep feedback close to the change',
    'Protect the flow, not just the code'
  ]

  await expect(cards).toHaveCount(titles.length)
  await expect(cards.getByRole('link')).toHaveCount(0)
  for (const title of titles) {
    await expect(cards.getByRole('heading', { level: 3, name: title, exact: true })).toBeVisible()
  }
})

for (const width of [390, 1440]) {
  for (const textSize of [100, 200]) {
    test.describe(`Legacy cards at ${width}px and ${textSize}% text`, () => {
      test.use({ viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: 'no-preference' })

      for (const theme of ['light', 'dark'] as const) {
        test(`passive cards keep their typography and decoration still in ${theme}`, async ({ page }) => {
          await page.emulateMedia({ colorScheme: theme })
          await setTextSize(page, textSize)
          for (const [route, selector] of [
            ['/about/', '[data-about-principle], [data-testimonial]'],
            ['/developer-experience/', '[data-profile-manifesto-line]'],
            ['/speaking/', '[data-speaking-topic], [data-speaking-format]']
          ] as const) {
            await page.goto(route)
            await page.evaluate(() => document.fonts.ready)
            const cards = page.locator(selector)

            expect(await cards.count()).toBeGreaterThan(0)
            await expectWholeWords(cards.locator('h3'))
            for (const card of await cards.all()) {
              await card.scrollIntoViewIfNeeded()
              await expect(card).toHaveCSS('opacity', '1')
              await expect.poll(() => isAtRest(card)).toBe(true)
              await page.mouse.move(0, 0)
              const before = await hoverAppearance(card)

              await card.hover()
              await card.evaluate(async element => {
                await Promise.all(element.getAnimations({ subtree: true }).map(animation => animation.finished))
              })
              expect(await hoverAppearance(card)).toEqual(before)
            }
          }
        })

        test(`series and newsletter remain readable and keyboard usable in ${theme}`, async ({ page, browserName }) => {
          await page.emulateMedia({ colorScheme: theme })
          await setTextSize(page, textSize)
          await page.goto('/blog/')
          await page.evaluate(() => document.fonts.ready)
          const series = page.locator('[data-series-card]')

          expect(await series.count()).toBeGreaterThan(0)
          await expectWholeWords(series.locator('h3, ul'))
          await page.keyboard.press('Tab')
          // v6 draws one ring around the whole series row when its title link has keyboard focus.
          for (const row of await series.all()) {
            const title = row.locator('h3 > a')

            await title.focus()
            await expect(row).toHaveCSS('outline-style', 'solid')
            expect(
              await row.evaluate(element => element.getClientRects().length),
              'Wrapped titles retain one continuous focus border'
            ).toBe(1)
          }
          const newsletter = page.locator('[data-newsletter]')
          const email = newsletter.getByRole('textbox', { name: 'Email address' })
          const button = newsletter.getByRole('button', { name: 'Subscribe' })

          await expectWholeWords(newsletter.getByRole('heading', { level: 2 }))
          await page.keyboard.press('Tab')
          for (const forcedColors of ['none', 'active'] as const) {
            await page.emulateMedia({ forcedColors })
            for (const control of [
              newsletter.getByRole('link', { name: 'RSS' }),
              email,
              button,
              newsletter.getByRole('link', { name: 'Privacy' })
            ]) {
              await control.focus()
              await expect(control).toBeFocused()
              await expect(control).toHaveCSS('outline-style', 'solid')
              // v6 sets the newsletter flush with the sheet, without card padding, so the ring may
              // pass its edge; it must stay inside the viewport and every clipping ancestor.
              const metrics = await control.evaluate(element => {
                const bounds = element.getBoundingClientRect()
                const style = getComputedStyle(element)
                const outset = Number.parseFloat(style.outlineOffset) + Number.parseFloat(style.outlineWidth)
                const clips = [{ left: 0, right: document.documentElement.clientWidth }]

                for (let parent = element.parentElement; parent; parent = parent.parentElement) {
                  if (['hidden', 'clip', 'auto', 'scroll'].includes(getComputedStyle(parent).overflowX)) {
                    clips.push(parent.getBoundingClientRect())
                  }
                }

                return {
                  outline: Number.parseFloat(style.outlineWidth),
                  contained:
                    element.closest('[data-newsletter]') !== null &&
                    clips.every(clip => bounds.left - outset >= clip.left && bounds.right + outset <= clip.right)
                }
              })

              expect(metrics.outline).toBeGreaterThanOrEqual(2)
              expect(metrics.contained).toBe(true)
            }
          }
          await email.focus()
          await email.fill('synthetic-audit-test@example.invalid')
          await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
          await expect(button).toBeFocused()
          await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
          await expect(newsletter.getByRole('link', { name: 'Privacy' })).toBeFocused()
          await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
          await expect(newsletter.getByRole('link', { name: 'RSS' })).toBeFocused()
          await expectNewsletterLayout(newsletter, width === 390)
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
          await page.emulateMedia({ forcedColors: 'none' })
          // Restoring authored colors can resume the submit button's transition.
          await waitForVisibleAnimations(page)
          expect((await new AxeBuilder({ page }).include('[data-newsletter]').analyze()).violations).toEqual([])
        })
      }

      test('tall reveal groups show every card with animation enabled', async ({ page }) => {
        test.setTimeout(60_000)
        await setTextSize(page, textSize)
        for (const route of [
          '/speaking/',
          '/blog/series/',
          '/blog/',
          '/developer-experience/',
          '/portfolio/',
          '/portfolio/lumen-ui/',
          '/privacy/',
          '/terms/',
          '/accessibility/'
        ]) {
          await page.goto(route)
          await page.evaluate(() => document.fonts.ready)
          // v6 reveals lists through the motion engine's stagger and reveal groups as well.
          const groups = page
            .locator('[data-ui-reveal-group], [data-motion-stagger], [data-mono-reveal]')
            .filter({ visible: true })

          expect(await groups.count()).toBeGreaterThan(0)
          for (const group of await groups.all()) {
            const children = group.locator(':scope > *').filter({ visible: true })

            // Jump to the last item, as a keyboard or in-page navigation can do.
            // Keep the explicit zero thresholds: enlarged groups can be too tall to
            // reach Lumen's default ratio. reveal-entry.spec.ts guards that boundary.
            // The v6 engine starts a group as its top crosses 90% of the viewport, so bring the
            // last item to the middle rather than leaving a short group on the bottom edge.
            await children.last().evaluate(element => {
              element.scrollIntoView({ block: 'center' })
            })
            for (const child of await children.all()) {
              await expect(child, `${route}: card must be painted, not just have a box`).toHaveCSS('opacity', '1')
            }
          }
        }
      })
    })
  }
}

test('newsletter submit label stays inside the button at 320px with enlarged text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await setTextSize(page, 200)
  await page.goto('/blog/')
  await page.evaluate(() => document.fonts.ready)
  const newsletter = page.locator('[data-newsletter]')
  const button = newsletter.getByRole('button', { name: 'Subscribe' })

  await expectNewsletterLayout(newsletter, true)
  const fits = await button.evaluate(element => {
    const bounds = element.getBoundingClientRect()

    return [...element.querySelectorAll('span')].every(span => {
      const child = span.getBoundingClientRect()

      // Optional decoration is hidden when the enlarged label needs the space.
      if (child.width === 0 && child.height === 0) return true
      return (
        child.left >= bounds.left &&
        child.right <= bounds.right &&
        child.top >= bounds.top &&
        child.bottom <= bounds.bottom
      )
    })
  })

  expect(fits).toBe(true)
})
