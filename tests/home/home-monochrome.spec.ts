import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

const prefixes = { en: '', es: '/es' } as const

test('the stage names Santiago and keeps the statement, disciplines, and actions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const hero = page.locator('[data-home-hero]')
  const heading = hero.getByRole('heading', { level: 1 })

  await expect(heading).toHaveAccessibleName('Santiago Molina')
  await expect(heading.locator('[data-mono-hero-line]')).toHaveText(['Santiago', 'Molina'])
  await expect(heading.locator('[data-mono-hero-line]').first()).toHaveAttribute('aria-hidden', 'true')
  await expect(hero.getByText('I build products. And the tools behind them.')).toBeVisible()
  await expect(hero.getByRole('list', { name: 'What I do' }).getByRole('listitem')).toHaveCount(5)
  await expect(hero.getByRole('link', { name: 'Let’s talk', exact: true })).toHaveAttribute('href', '/work-with-me/')
  await expect(hero.getByRole('link', { name: 'See selected work' })).toHaveAttribute('href', '/portfolio/')
  await expect(hero.getByRole('link', { name: 'Scroll down' })).toHaveAttribute('href', '#home-work')
  await expect(hero.getByRole('img', { name: /Portrait of Santiago Molina/u })).toBeVisible()
})

test('the sheet connects real work, writing, and contact destinations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const work = page.locator('[data-home-showcase="work"]')
  const workCards = work.locator('[data-showcase-row] a')

  await expect(work.getByRole('heading', { level: 2, name: 'Work' })).toBeVisible()
  await expect(workCards).toHaveCount(4)
  for (const card of await workCards.all()) {
    await expect(card).toHaveAttribute('href', /^\/portfolio\/[\w-]+\/$/u)
    await expect(card).toHaveAttribute('data-mono-cursor', 'View case study')
    expect((await card.textContent())?.trim().length).toBeGreaterThan(4)
  }
  await expect(work.getByRole('link', { name: 'View all work' })).toHaveAttribute('href', '/work/')

  await expect(page.locator('#home-stats > li')).toHaveCount(4)
  await expect(page.locator('#home-stats [data-ui-animated-number-output]')).toHaveText(['12+', '14', '-75%', '100+'])

  const builds = page.locator('[data-home-showcase="projects"] [data-showcase-row] a')

  await expect(builds).toHaveCount(4)
  await expect(
    page.locator('[data-home-showcase="projects"]').getByRole('link', { name: 'All projects' })
  ).toHaveAttribute('href', '/projects/')

  const services = page.locator('[data-home-services] ol a')

  await expect(services).toHaveCount(5)
  await expect(services.first()).toContainText('Technical leadership')

  const writing = page.locator('[data-writing-list] a')

  await expect(writing).toHaveCount(5)
  for (const row of await writing.all()) await expect(row).toHaveAttribute('href', /^\/blog\/[\w-]+\/$/u)

  const contact = page.locator('[data-home-contact]')

  await expect(contact.getByRole('heading', { level: 2, name: 'Let’s talk.' })).toBeVisible()
  await expect(contact.getByRole('link', { name: 'Start a conversation' })).toHaveAttribute(
    'href',
    '/work-with-me/#start'
  )
  await expect(contact.getByRole('link', { name: 'Book a call' })).toHaveAttribute('target', '_blank')
  await expect(contact.getByRole('link', { name: 'hi@santi020k.com' })).toHaveAttribute(
    'href',
    'mailto:hi@santi020k.com'
  )
})

test('section counts and labels stay out of accessible names', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('#work-heading')).toHaveAccessibleName('Work')
  await expect(page.locator('#projects-heading')).toHaveAccessibleName('Curiosity, made useful.')
  await expect(page.locator('#home-logos-heading')).toHaveAccessibleName('Trusted by')
  await expect(
    page.getByRole('navigation', { name: 'Main menu' }).first().getByRole('link', { name: 'Work', exact: true })
  ).toBeVisible()
})

for (const locale of ['en', 'es'] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`the home reflows without overflow or clipped names in ${locale}, ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await page.goto(`${prefixes[locale]}/`)

      for (const [width, textSize] of [
        [320, 100],
        [390, 200],
        [768, 100],
        [1024, 200],
        [1440, 100]
      ] as const) {
        await page.setViewportSize({ width, height: 900 })
        await page.evaluate(async size => {
          document.documentElement.style.fontSize = `${size}%`
          await document.fonts.ready
        }, textSize)

        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          `${width}px at ${textSize}%`
        ).toBeLessThanOrEqual(width)

        const clipped = await page
          .locator('[data-mono-hero-line]')
          .evaluateAll(lines => lines.some(line => line.scrollWidth > line.clientWidth + 1))

        expect(clipped, `name lines at ${width}px and ${textSize}%`).toBe(false)
      }

      await page.setViewportSize({ width: 1280, height: 900 })
      await page.evaluate(() => {
        document.documentElement.style.fontSize = ''
      })
      await expectNoUnexpectedAccessibilityViolations(page)
    })
  }
}

test('the Spanish home translates the studio labels', async ({ page }) => {
  await page.goto('/es/')

  await expect(page.locator('html')).toHaveAttribute('lang', /^es/u)
  await expect(page.locator('[data-home-hero]').getByRole('list', { name: 'Lo que hago' })).toBeVisible()
  await expect(page.locator('#work-heading')).toHaveAccessibleName('Experiencia')
  await expect(page.locator('[data-home-contact]').getByRole('heading', { level: 2 })).toHaveText('Conversemos.')
  await expect(page.locator('[data-home-showcase="work"] [data-showcase-row] a').first()).toHaveAttribute(
    'href',
    /^\/es\/portfolio\//u
  )
})

test('the name rises at full opacity and rests without motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')

  const keyframes = await page
    .locator('[data-mono-hero-line] > span')
    .first()
    .evaluate(letter =>
      letter
        .getAnimations()
        .flatMap(animation => (animation.effect instanceof KeyframeEffect ? animation.effect.getKeyframes() : []))
    )

  expect(keyframes.length).toBeGreaterThan(0)
  expect(keyframes.filter(frame => frame.opacity !== undefined)).toEqual([])

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  expect(
    await page
      .locator('[data-mono-hero-line] > span')
      .first()
      .evaluate(letter => letter.getAnimations().length)
  ).toBe(0)
  await expect(page.locator('[data-mono-reveal]').first()).toHaveCSS('opacity', '1')
})

test('sections ease in as they enter and are settled once read', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')

  const services = page.locator('[data-home-services] [data-mono-reveal]').first()
  // Scroll-driven entrances are progressive: browsers without view timelines paint at rest.
  const timelines = await page.evaluate(() => CSS.supports('animation-timeline: view()'))

  await expect(services).toHaveCSS('opacity', timelines ? '0' : '1')
  await services.evaluate(element => {
    element.scrollIntoView({ block: 'center' })
  })
  await expect(services).toHaveCSS('opacity', '1')
})

test('the fixed guides are decorative and never take input', async ({ page }) => {
  await page.goto('/')

  const guides = page.locator('[data-site-guides]')

  await expect(guides).toHaveAttribute('aria-hidden', 'true')
  for (const guide of await guides.locator('[data-site-guide]').all()) {
    await expect(guide).toHaveCSS('pointer-events', 'none')
    await expect(guide).toHaveCSS('position', 'fixed')
  }

  await page.goto('/blog/')
  await expect(page.locator('[data-site-guides]')).toHaveCount(0)
})

test('work frames show a pointer label that assistive technology never reads', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  const cursor = page.locator('mono-cursor')
  const card = page.locator('[data-home-showcase="work"] [data-showcase-row] a').first()

  await expect(cursor).toHaveAttribute('aria-hidden', 'true')
  await card.scrollIntoViewIfNeeded()
  await card.hover()
  await expect(cursor).toHaveAttribute('data-active', '')
  await expect(cursor).toHaveText('View case study')
  await page.mouse.move(4, 4)
  await expect(cursor).not.toHaveAttribute('data-active')
})

test.describe('the home without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })

  test('keeps every section painted and reachable', async ({ page }) => {
    await page.goto('/')

    for (const section of [
      '[data-home-hero]',
      '[data-home-logos]',
      '[data-home-showcase="work"]',
      '[data-home-about]',
      '[data-home-services]',
      '[data-home-writing]',
      '[data-home-testimonials]',
      '[data-home-faq]',
      '[data-home-contact]'
    ]) {
      await page.locator(section).scrollIntoViewIfNeeded()
      await expect(page.locator(section)).toBeVisible()
    }

    await page.locator('[data-home-showcase="work"] [data-showcase-row] a').first().click()
    await expect(page).toHaveURL(/\/portfolio\/[\w-]+\/$/u)
  })
})
