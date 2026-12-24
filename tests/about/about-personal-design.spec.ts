import { expect, type Locator, test } from '@playwright/test'

import { getTestimonials } from '../../src/data/profile'
import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

const locales = [
  {
    route: '/about/',
    locale: 'en',
    lifeLabel: 'Outside work',
    lifeHeading: 'Life beyond the screen.',
    travel: '/travel/'
  },
  {
    route: '/es/about/',
    locale: 'es',
    lifeLabel: 'Fuera del trabajo',
    lifeHeading: 'La vida fuera de la pantalla.',
    travel: '/es/travel/'
  }
] as const
// v6 reveals the recommendations as a Lumen reveal group and the photographs under Lumen curtain
// reveals: each frame opens from below once it is in view while its image settles from a zoom.
const motionGroups = '[data-about-life-photos], [data-about-testimonials]'
const revealGroup = '[data-about-testimonials]'
const curtainFrames = '#about-life .ui-scroll-reveal-curtain'
const layouts = [
  { width: 1440, textSize: 100 },
  { width: 1024, textSize: 100 },
  { width: 768, textSize: 100 },
  { width: 390, textSize: 100 },
  { width: 320, textSize: 100 },
  { width: 320, textSize: 200 },
  { width: 390, textSize: 200 },
  { width: 1440, textSize: 200 }
]

const isPainted = (group: Locator) =>
  group.evaluate(element => [...element.children].every(child => getComputedStyle(child).opacity === '1'))

const isLoaded = (photograph: Locator) =>
  photograph.evaluate(image => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0)

const expectPainted = async (group: Locator) => {
  await expect.poll(() => isPainted(group)).toBe(true)
}

const isOpen = (frames: Locator) =>
  frames.evaluateAll(elements =>
    elements.every(frame => {
      const image = frame.querySelector(':scope > img')

      // Lumen's curtain hides a pending frame with a mask; an open frame carries none.
      return (
        getComputedStyle(frame).maskImage === 'none' && image !== null && getComputedStyle(image).transform === 'none'
      )
    })
  )

const expectOpen = async (frames: Locator) => {
  await expect.poll(() => isOpen(frames)).toBe(true)
}

for (const { route, locale, lifeLabel, lifeHeading, travel } of locales) {
  test(`the mobile profile introduces Santiago before the section guide in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(route)
    await page.evaluate(() => document.fonts.ready)

    const heading = page.locator('[data-about-hero] h1')
    const guide = page.locator('[data-about-hero] [data-stage-index]')
    const actions = page.locator('[data-about-hero] [data-mono-stage-actions]')

    await expect(heading).toBeInViewport({ ratio: 1 })
    await expect(actions).toBeInViewport({ ratio: 1 })
    await expect(guide.getByRole('link')).toHaveCount(7)
    const position = (locator: Locator) => locator.evaluate(element => element.getBoundingClientRect().top)

    expect(await position(heading)).toBeLessThan(await position(actions))
    expect(await position(actions)).toBeLessThan(await position(guide))
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`About personal chapters keep photos, full quotes and links readable in ${locale}, ${theme}`, async ({
      page
    }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await page.goto(route)
      const portrait = page.locator('[data-about-stage-portrait]')
      const life = page.locator('#about-life')

      await expect(life.getByRole('heading', { level: 2 })).toHaveText(lifeHeading)
      await expect(
        page.locator('[data-about-hero] [data-stage-index]').getByRole('link', { name: lifeLabel, exact: true })
      ).toHaveAttribute('href', '#about-life')
      await expect(life.getByRole('link')).toHaveAttribute('href', travel)
      const photographs = page.locator('[data-about-stage-portrait], #about-life img')

      await expect(photographs).toHaveCount(4)
      for (const photograph of await photographs.all()) {
        await expect(photograph).not.toHaveAttribute('alt', '')
        await photograph.scrollIntoViewIfNeeded()
        await expect.poll(() => isLoaded(photograph)).toBe(true)
      }

      await expect(portrait).toHaveAttribute('src', /^\//u)
      // The stage portrait is small and eager, so it needs no preload hint; the profile schema
      // names the portrait with his son, which the approach column shows.
      await expect(portrait).toHaveAttribute('loading', 'eager')
      await expect(page.locator('head link[rel="preload"][as="image"]')).toHaveCount(0)
      const profileSchemas = await page.locator('script[type="application/ld+json"]').allTextContents()

      expect(profileSchemas.find(schema => schema.includes('"@type":"ProfilePage"'))).toMatch(
        /"image":"https:\/\/santi020k\.com\/_astro\/santiago-with-son-smiling\.[\w-]+\.webp"/u
      )
      const recommendations = page.locator('#about-recommendations [data-testimonial]')
      const expected = getTestimonials(locale)

      await expect(recommendations).toHaveCount(expected.length)
      for (const [index, testimonial] of expected.entries()) {
        const article = recommendations.nth(index)

        await expect(article.locator('blockquote')).toHaveAttribute('lang', 'en')
        await expect(article.locator('blockquote')).toHaveText(`“${testimonial.quote}”`)
        await expect(article.locator('[data-testimonial-author]')).toHaveText(testimonial.name)
        await expect(article.locator('[data-testimonial-role]')).toHaveText(testimonial.role)
        await expect(article.locator('[data-testimonial-relationship]')).toHaveText(testimonial.relationship)
      }

      for (const { width, textSize } of layouts) {
        await page.setViewportSize({ width, height: 1000 })
        await page.evaluate(async size => {
          document.documentElement.style.fontSize = `${size}%`
          await document.fonts.ready
        }, textSize)
        const clipped = await page
          .locator(
            '[data-about-hero], #about-life, #about-recommendations, #about-story, #about-collaboration, #about-principles, #about-speaking'
          )
          .evaluateAll(sections =>
            sections.flatMap(section => {
              const bounds = section.getBoundingClientRect()

              return [...section.querySelectorAll('h1, h2, p, figcaption, a')]
                .filter(element => {
                  // Visually hidden copies (the split title's name, animated figures) are clipped, so skip them.
                  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
                  const rects: DOMRect[] = []

                  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                    if (node.parentElement?.closest('.sr-only, .ui-sr-only')) continue
                    const range = document.createRange()

                    range.selectNodeContents(node)
                    rects.push(...range.getClientRects())
                  }

                  return rects.some(
                    rect =>
                      rect.width > 0 &&
                      (rect.left < Math.max(0, bounds.left) - 1 ||
                        rect.right > Math.min(innerWidth, bounds.right) + 1 ||
                        rect.bottom > bounds.bottom + 1)
                  )
                })
                .map(element => element.textContent)
            })
          )

        const splitWords = await page.locator('[data-about-hero] h1').evaluate(heading => {
          const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
          const broken: string[] = []
          let node = walker.nextNode()

          while (node) {
            for (const match of (node.textContent ?? '').matchAll(/\S+/gu)) {
              const range = document.createRange()

              range.setStart(node, match.index)
              range.setEnd(node, match.index + match[0].length)
              if (new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size > 1) broken.push(match[0])
            }
            node = walker.nextNode()
          }
          return broken
        })

        expect(splitWords, `Hero words stay whole at ${width}px, ${textSize}%`).toEqual([])
        expect(clipped, `${width}px, ${textSize}%`).toEqual([])
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
      await expectNoUnexpectedAccessibilityViolations(page)
      await life.getByRole('link').focus()
      await expect(life.getByRole('link')).toHaveCSS('outline-style', 'solid')
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(travel)
    })
  }
}

for (const { width, textSize } of [
  { width: 1440, textSize: 100 },
  { width: 390, textSize: 200 }
]) {
  test(`About entrances reveal every child at ${width}px and ${textSize}% text`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/about/')
    await page.evaluate(size => {
      document.documentElement.style.fontSize = `${size}%`
    }, textSize)
    const groups = page.locator(motionGroups)
    const group = page.locator(revealGroup)
    const frames = page.locator(curtainFrames)

    await expect(groups).toHaveCount(2)
    await expect(frames).toHaveCount(3)
    // The photographs come before the recommendations, so read both pending states first.
    await expect(frames.first()).toHaveAttribute('data-ui-scroll-reveal-bound', 'true')
    await expect(frames.first()).toHaveCSS('mask-size', '100% 0%')
    await expect(group).toHaveAttribute('data-ui-scroll-reveal-bound', 'true')
    await expect(group.locator(':scope > *').first()).toHaveCSS('opacity', '0')
    await group.locator(':scope > *').last().scrollIntoViewIfNeeded()
    await expectPainted(group)
    // Each frame opens when it intersects, so visit each one rather than jumping past it.
    for (const frame of await frames.all()) {
      await frame.scrollIntoViewIfNeeded()
      await expect(frame).toHaveClass(/is-revealed/u)
    }
    await expectOpen(frames)
    await expectPainted(page.locator('[data-about-life-photos]'))
  })
}

test('turning on reduced motion reveals all pending About content', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/about/')
  const groups = page.locator(motionGroups)

  await expect(page.locator(revealGroup).locator(':scope > *').first()).toHaveCSS('opacity', '0')
  await expect(page.locator(curtainFrames).first()).toHaveCSS('mask-size', '100% 0%')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const group of await groups.all()) {
    await expectPainted(group)
    await expect(group.locator(':scope > *').first()).toHaveCSS('transform', 'none')
  }
  await expectOpen(page.locator(curtainFrames))
})

test.describe('About personal chapter without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })

  for (const { route, locale, lifeLabel, travel } of locales) {
    test(`keeps complete quotes and native photo-chapter navigation in ${locale}`, async ({ page }) => {
      await page.goto(route)
      for (const group of await page.locator(motionGroups).all()) await expectPainted(group)
      await expect(page.locator('#about-recommendations blockquote')).toHaveText(
        getTestimonials(locale).map(({ quote }) => `“${quote}”`)
      )
      const chapterLink = page
        .locator('[data-about-hero] [data-stage-index]')
        .getByRole('link', { name: lifeLabel, exact: true })

      // Complete the setup scroll before native activation starts its own smooth scroll.
      await chapterLink.scrollIntoViewIfNeeded()
      await chapterLink.focus()
      await expect(chapterLink).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(`${route}#about-life`)
      await expect(page.locator('#about-life-heading')).toBeInViewport()
      await page.locator('#about-life').getByRole('link').focus()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(travel)
    })
  }
})
