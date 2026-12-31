import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { requireValue } from '../helpers/assertions'

const sectionRoutes = [
  '/projects/',
  '/portfolio/',
  '/speaking/',
  '/developer-experience/',
  '/technologies/',
  '/technologies/react-js/',
  '/technologies/3rd-party-apis/',
  '/blog/',
  // Later archive pages hold one section in their sheet, so the series index stands in for them.
  '/blog/series/',
  '/blog/tags/developer-experience/',
  '/blog/tags/developer-experience/2/',
  '/blog/series/building-a-production-nextjs-app/'
]

// v6 numbers: /work/ sets each figure in a counter tile (label, index, figure, caption, source);
// /about/ sets one row per counter with the figure beside its copy on wide screens. On phones and
// with enlarged text both stack the copy beneath the figure across the full measure.
const profileStats = [
  {
    route: '/work/',
    stat: '#career-at-a-glance [data-work-stat]',
    figure: '[data-work-stat-value]',
    copy: '[data-work-stat-description]',
    count: 4
  },
  {
    route: '/about/',
    stat: '#about-profile-highlights [data-about-number]',
    figure: ':scope > p',
    copy: ':scope > div',
    count: 3
  }
]

for (const theme of ['light', 'dark'] as const) {
  test(`profile statistics keep the figure with readable copy in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    for (const { route, stat: statSelector, figure: figureSelector, copy: copySelector, count } of profileStats) {
      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.goto(route)
      await page.evaluate(() => document.fonts.ready)
      const stats = page.locator(statSelector)

      await expect(stats).toHaveCount(count)
      for (const stat of await stats.all()) {
        const figure = requireValue(await stat.locator(figureSelector).boundingBox())
        const copy = requireValue(await stat.locator(copySelector).boundingBox())

        if (route === '/about/') {
          expect(copy.x).toBeGreaterThan(figure.x + figure.width)
          expect(copy.y).toBeCloseTo(figure.y, 0)
        } else {
          expect(copy.y).toBeGreaterThan(figure.y + figure.height)
          expect(copy.x).toBeCloseTo(figure.x, 0)
        }
      }
      for (const { width, size } of [
        { width: 390, size: 100 },
        { width: 320, size: 100 },
        { width: 390, size: 200 }
      ]) {
        await page.setViewportSize({ width, height: 1000 })
        await page.evaluate(async textSize => {
          document.documentElement.style.fontSize = `${textSize}%`
          await document.fonts.ready
        }, size)
        for (const stat of await stats.all()) {
          const row = requireValue(await stat.boundingBox())
          const figure = requireValue(await stat.locator(figureSelector).boundingBox())
          const copy = requireValue(await stat.locator(copySelector).boundingBox())

          expect(copy.y).toBeGreaterThan(figure.y + figure.height)
          // The copy starts on the figure's edge and stays inside its column (/work/ caps its measure).
          expect(copy.x).toBeCloseTo(figure.x, 0)
          expect(copy.x + copy.width).toBeLessThanOrEqual(figure.x + figure.width + 0.5)
          expect(copy.y + copy.height).toBeLessThanOrEqual(row.y + row.height + 0.5)
          expect(await stat.evaluate(element => element.scrollHeight - element.clientHeight)).toBeLessThanOrEqual(1)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
    }
  })
}

test('reading introductions use one responsive interval after the hero', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const route of [
    '/portfolio/smith-commerce/',
    '/blog/why-developer-experience-work-should-be-measured-like-product-work/'
  ]) {
    await page.goto(route)
    for (const width of [320, 390, 768, 1440]) {
      for (const size of [100, 200]) {
        await page.setViewportSize({ width, height: 1000 })
        await page.evaluate(async textSize => {
          document.documentElement.style.fontSize = `${textSize}%`
          await document.fonts.ready
        }, size)
        // v6 detail pages hang the stage into a cover band, and the white sheet rises over the
        // cover's foot. The sheet's opening padding is the one interval before the first content.
        const { interval, padding } = await page.locator('[data-mono-cover-sheet]').evaluate(sheet => {
          const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
          let first = [...sheet.children].find(child => child.checkVisibility())

          // Descend through wrappers that start on the same line as their first child.
          while (
            first?.firstElementChild &&
            getComputedStyle(first).paddingTop === '0px' &&
            first.getBoundingClientRect().top === first.firstElementChild.getBoundingClientRect().top
          )
            first = first.firstElementChild

          if (!first) throw new Error('The reading sheet has no visible content')

          return {
            interval: (first.getBoundingClientRect().top - sheet.getBoundingClientRect().top) / rem,
            padding: Number.parseFloat(getComputedStyle(sheet).paddingTop) / rem
          }
        })

        expect(padding, `${route}, ${width}px, ${size}%`).toBeGreaterThanOrEqual(3)
        // Parent gaps or extra prose insets must not accumulate.
        expect(interval, `${route}, ${width}px, ${size}%`).toBeGreaterThanOrEqual(padding - 0.01)
        expect(interval, `${route}, ${width}px, ${size}%`).toBeLessThanOrEqual(padding + 0.01)
      }
    }
  }
})

for (const width of [390, 768, 1440]) {
  test(`section introductions keep one spacing interval at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const route of sectionRoutes) {
      await page.goto(route)
      await page.evaluate(() => document.fonts.ready)
      // v6 studio pages stack their sections in white sheets, one shared interval apart:
      // clamp(5rem, 10vw, 9 × --mono-rem), with --mono-rem equal to 1rem up to 1920px.
      const spacing = await page.locator('[data-mono-page-sheet]').evaluateAll(sheets =>
        sheets.flatMap(sheet => {
          const sections = [...sheet.children].filter(child => child.checkVisibility())
          const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
          const expected = Math.min(Math.max(5 * rem, innerWidth / 10), 9 * rem)

          return sections.slice(1).map((section, index) => ({
            actual:
              section.getBoundingClientRect().top - (sections[index]?.getBoundingClientRect().bottom ?? Number.NaN),
            expected
          }))
        })
      )

      expect(spacing.length, route).toBeGreaterThan(0)
      for (const interval of spacing) expect(interval.actual, route).toBeCloseTo(interval.expected, 0)
    }
  })
}

test('field guides keep the title wide beside their description and their fragment clears the navbar', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/developer-experience/')
  await page.getByRole('link', { name: 'Read the field guides', exact: true }).click()
  const section = page.locator('#field-guides')
  // v6 MonoHeading: a statement title across most of the measure, the description and action in its aside.
  const heading = section.locator('[data-mono-head]')

  await expect(section).toBeInViewport()
  await expect(heading).toBeInViewport({ ratio: 1 })
  const sectionBounds = requireValue(await section.boundingBox())
  const bounds = requireValue(await heading.boundingBox())
  const title = requireValue(await heading.getByRole('heading').boundingBox())
  const description = requireValue(await heading.locator('[data-mono-head-aside] p').boundingBox())
  const action = requireValue(await heading.getByRole('link').boundingBox())
  const nav = requireValue(await page.locator('header').first().boundingBox())

  expect(title.width).toBeGreaterThan(bounds.width * 0.45)
  expect(description.x).toBeGreaterThanOrEqual(title.x + title.width)
  expect(action.y).toBeGreaterThanOrEqual(description.y + description.height)
  expect(action.x).toBeCloseTo(description.x, 0)
  // Native fragment scrolling rounds the offset to a physical pixel.
  expect(sectionBounds.y).toBeGreaterThanOrEqual(nav.y + nav.height - 0.5)
})

for (const route of ['/404/', '/offline/']) {
  for (const theme of ['light', 'dark'] as const) {
    test(`recovery page ${route} preserves clear actions and readable cards in ${theme}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: theme })
      for (const width of [320, 390, 768, 1024, 1440]) {
        for (const size of [100, 200]) {
          await page.setViewportSize({ width, height: 1000 })
          await page.goto(route)
          await page.evaluate(async textSize => {
            document.documentElement.style.fontSize = `${textSize}%`
            await document.fonts.ready
          }, size)
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
          const card = page.locator('[data-recovery], [data-offline-folio]')

          await expect(card).toBeVisible()
          // v6 replaced the orbit illustration with the error code and the connection indicator.
          const illustrationFits = await page
            .locator('[data-not-found-code], [data-connection-indicator]')
            .evaluateAll(illustrations =>
              illustrations.every(illustration => {
                const status = illustration.parentElement
                const bounds = illustration.getBoundingClientRect()

                return status !== null && bounds.right <= status.getBoundingClientRect().right + 0.5
              })
            )

          expect(illustrationFits, `${route} at ${width}px and ${size}% text`).toBe(true)
          for (const link of await page.locator('main a, main button').all()) {
            await link.focus()
            await expect(link).toBeFocused()
            await expect(link).toBeInViewport()
            await link.scrollIntoViewIfNeeded()
            const bounds = requireValue(await link.boundingBox())
            const state = `${route} at ${width}px and ${size}% text`

            // Browsers scroll in whole pixels while line boxes retain fractional pixels.
            expect(bounds.x, state).toBeGreaterThanOrEqual(-0.5)
            expect(bounds.x + bounds.width, state).toBeLessThanOrEqual(width + 0.5)
            expect(bounds.y, state).toBeGreaterThanOrEqual(-0.5)
            expect(bounds.y + bounds.height, state).toBeLessThanOrEqual(1000.5)
          }
        }
      }
      await expectNoUnexpectedAccessibilityViolations(page)
    })
  }
}

test('offline support shares the desktop introduction and stacks beneath it on mobile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/offline/')
  await page.setViewportSize({ width: 1440, height: 1000 })
  // The MonoStage lead opens the page; its introduction column carries the retry action.
  const intro = page.locator('[data-mono-stage-lead]')
  const support = page.locator('[data-mono-stage-intro]')
  const desktopIntro = requireValue(await intro.boundingBox())
  const desktopSupport = requireValue(await support.boundingBox())

  expect(desktopSupport.x).toBeGreaterThan(desktopIntro.x + desktopIntro.width)
  expect(desktopSupport.y).toBeLessThan(desktopIntro.y + desktopIntro.height)
  await page.setViewportSize({ width: 390, height: 1000 })
  // One column places the lead's label and aside separately, so its label marks the start of the page.
  const mobileIntro = requireValue(await intro.locator('.mono-kicker').boundingBox())
  const mobileSupport = requireValue(await support.boundingBox())

  expect(mobileSupport.y).toBeGreaterThan(mobileIntro.y + mobileIntro.height)
  expect(mobileSupport.x).toBeCloseTo(mobileIntro.x, 0)
  await expect(page.getByRole('button', { name: 'Try again', exact: true })).toBeEnabled()
})
