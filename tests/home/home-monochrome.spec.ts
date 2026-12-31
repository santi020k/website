import { expect, type Page, test } from '@playwright/test'

import { YEARS_OF_EXPERIENCE } from '../../src/site.config'
import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

const prefixes = { en: '', es: '/es' } as const

test('the stage names Santiago and keeps the statement, disciplines, and actions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const hero = page.locator('[data-home-hero]')
  const heading = hero.getByRole('heading', { level: 1 })

  await expect(heading).toHaveAccessibleName('Santiago Molina')
  // The closing period takes the brand violet inside the second line.
  await expect(heading.locator('[data-mono-hero-line]')).toHaveText(['Santiago', 'Molina.'])
  await expect(heading.locator('[data-mono-hero-line]').first()).toHaveAttribute('aria-hidden', 'true')
  await expect(hero.getByText('I build products. And the tools behind them.')).toBeVisible()
  await expect(hero.getByRole('list', { name: 'What I do' }).getByRole('listitem')).toHaveCount(5)
  await expect(hero.getByRole('link', { name: 'Let’s talk', exact: true })).toHaveAttribute('href', '/work-with-me/')
  await expect(hero.getByRole('link', { name: 'See selected work' })).toHaveAttribute('href', '/portfolio/')
  await expect(hero.getByRole('img', { name: 'Santiago Molina holding his baby son.' })).toBeVisible()
  // The scroll cue is for wide stages: home.css removes it once the stage is narrower than 44rem,
  // where the phone layout stacks the name under the introduction.
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(hero.locator('[data-mono-hero-scroll]')).toBeHidden()
  await page.setViewportSize({ width: 1280, height: 720 })
  await expect(hero.getByRole('link', { name: 'Scroll down' })).toHaveAttribute('href', '#home-work')
})

for (const [width, height] of [
  [768, 1024],
  [1280, 720]
] as const) {
  test(`the scroll link clears the curved sheet and reaches Work at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    await page.goto('/')

    await page.getByRole('link', { name: 'Scroll down' }).click()
    await expect(page).toHaveURL('/#home-work')
    await expect(page.locator('#work-heading')).toBeInViewport()
  })
}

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
  await expect(page.locator('#home-stats [data-ui-animated-number-output]')).toHaveText([
    YEARS_OF_EXPERIENCE,
    '16',
    '60%',
    '100+'
  ])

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

  const mainMenuWork = page
    .getByRole('navigation', { name: 'Main menu' })
    .first()
    .getByRole('link', { name: 'Work', exact: true })

  // Wide headers show the menu row; narrower ones fold it behind the Menu button (nav.css), so
  // open it there. Either way the count stays out of the link's name.
  await page.setViewportSize({ width: 1280, height: 720 })
  await expect(mainMenuWork).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Menu navigation', exact: true }).click()
  await expect(mainMenuWork).toBeVisible()
})

const measureHomeLayout = (page: Page, textSize: number) =>
  page.evaluate(async size => {
    document.documentElement.style.fontSize = `${size}%`
    await document.fonts.ready

    const displayText = document.querySelectorAll(
      '[data-mono-hero-line], [data-mono-home] :is(.mono-title, .mono-statement)'
    )
    const overflow = [...displayText]
      .filter(title => title.scrollWidth > Math.min(title.clientWidth, title.parentElement?.clientWidth ?? 0) + 1)
      .map(heading => heading.id || heading.textContent)
    const work = document.getElementById('work-heading')

    if (!work?.querySelector('.mono-count')) throw new Error('Missing Work heading or count')

    const workLines = work.clientHeight / Number.parseFloat(getComputedStyle(work).lineHeight)
    const rowTops = new Map<number, number>()
    const misplaced = [...document.querySelectorAll('#home-stats [data-ui-animated-number-output]')].flatMap(value => {
      const card = value.closest('li')?.getBoundingClientRect()
      const number = value.getBoundingClientRect()

      if (!card) throw new Error('Missing impact card')

      // Labels may wrap, but the numbers in each row should still line up.
      const top = rowTops.get(card.top) ?? number.top

      rowTops.set(card.top, top)

      return value.getClientRects().length !== 1 || number.right > card.right + 1 || Math.abs(number.top - top) > 1
        ? [value.textContent]
        : []
    })

    return { width: document.documentElement.scrollWidth, overflow, workLines, misplaced }
  }, textSize)

for (const locale of ['en', 'es'] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`home headings and figures reflow without clipping in ${locale}, ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await page.goto(`${prefixes[locale]}/`)

      for (const [width, textSize] of [
        [320, 100],
        [320, 200],
        [390, 200],
        [768, 100],
        [1024, 100],
        [1024, 200],
        [1440, 100]
      ] as const) {
        await page.setViewportSize({ width, height: 900 })
        const layout = await measureHomeLayout(page, textSize)
        const size = `${width}px at ${textSize}%`

        expect(layout.width, size).toBeLessThanOrEqual(width)
        expect(layout.overflow, `overflowing display text at ${size}`).toEqual([])
        expect(layout.workLines, `work title and count at ${size}`).toBeCloseTo(1, 1)
        expect(layout.misplaced, `wrapped or misaligned impact figures at ${size}`).toEqual([])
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
  await expect(page.locator('[data-home-contact]').getByRole('heading', { level: 2 })).toHaveAccessibleName(
    'Conversemos.'
  )
  await expect(page.locator('[data-home-showcase="work"] [data-showcase-row] a').first()).toHaveAttribute(
    'href',
    /^\/es\/portfolio\//u
  )
})

// The motion engine (GSAP) moves the letters with inline transforms rather than Web Animations,
// so sample the first letter while it rises: it moves up into place without ever fading.
const heroLetter = '[data-mono-hero-line] > span'

const letterState = (page: Page) =>
  page
    .locator(heroLetter)
    .first()
    .evaluate(letter => {
      const style = getComputedStyle(letter)

      return { offset: new DOMMatrixReadOnly(style.transform).m42, opacity: style.opacity }
    })

test('the name rises at full opacity and rests without motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  // The rise starts with the first render and lasts about a second, which a slow page load (the
  // phone profiles render at up to 3x) can outlast. Sample from the moment the document arrives.
  await page.goto('/', { waitUntil: 'commit' })

  const samples: { offset: number; opacity: string }[] = []
  const sample = async () => {
    const state = await letterState(page)

    samples.push(state)
    return state.offset
  }
  const isRising = async () => (await sample()) > 0

  await expect.poll(isRising, { intervals: [16] }).toBe(true)
  await expect.poll(sample, { intervals: [50] }).toBe(0)

  expect(samples.length).toBeGreaterThan(1)
  expect(samples.filter(state => state.opacity !== '1')).toEqual([])

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  expect(
    await page
      .locator(heroLetter)
      .first()
      .evaluate(letter => getComputedStyle(letter).transform)
  ).toBe('none')
  await expect(page.locator('[data-mono-home] [data-ui-reveal-group] > *').first()).toHaveCSS('opacity', '1')
})

test('the shrunken hero reveals a wall of full-frame illustrations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')

  const wall = page.locator('[data-hero-mosaic]')
  const columns = wall.locator('[data-hero-column]')

  await expect(wall).toBeVisible()
  await expect(wall).toHaveAttribute('aria-hidden', 'true')
  await expect(columns).toHaveCount(4)
  await expect(wall.locator('[data-hero-tile]:not(:has(> img:only-child[alt=""]))')).toHaveCount(0)
  await page.evaluate(() => window.scrollTo({ top: window.innerHeight, behavior: 'instant' }))

  // Sample the exposed edges as the tracks keep drifting behind the card.
  await expect
    .poll(() =>
      columns.evaluateAll(tracks => {
        const card = document.querySelector('[data-home-hero]')?.getBoundingClientRect()
        if (!card) return false

        return [tracks.at(0), tracks.at(-1)].every(track =>
          [...(track?.querySelectorAll('img') ?? [])].some(image => {
            const { left, right, top, bottom } = image.getBoundingClientRect()
            const exposed = Math.max(card.left - left, right - card.right)

            return image.naturalWidth > 0 && exposed > image.width / 2 && top < card.bottom && bottom > card.top
          })
        )
      })
    )
    .toBe(true)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(wall).toBeHidden()
})

test('sections ease in as they enter and are settled once read', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')

  // Lumen's RevealGroup fades its children in as the group enters, not the group itself.
  const services = page.locator('[data-home-services] [data-mono-section-heading] > *').first()

  await expect(services).toHaveCSS('opacity', '0')
  await services.evaluate(element => {
    element.scrollIntoView({ block: 'center' })
  })
  await expect(services).toHaveCSS('opacity', '1')
})

test('one field of dots drifts behind the closing contact panel, on home only', async ({ page }) => {
  const field = page.locator('[data-mono-contact] [data-mono-contact-dots]')

  await page.goto('/')
  await expect(page.locator('[data-slot="dot-field"]')).toHaveCount(1)
  await expect(field).toHaveAttribute('data-interactive', 'false')
  await field.scrollIntoViewIfNeeded()
  await expect(field).toHaveAttribute('data-dots', 'live')
  await expect(field).toHaveCSS('pointer-events', 'none')

  await page.goto('/work/')
  await expect(page.locator('[data-mono-contact]')).toHaveCount(1)
  await expect(page.locator('[data-slot="dot-field"], [data-ui-particles]')).toHaveCount(0)
})

test('the fixed guides are decorative and never take input', async ({ page }) => {
  await page.goto('/')

  const guides = page.locator('site-guides')

  await expect(guides).toHaveAttribute('aria-hidden', 'true')
  for (const guide of await guides.locator('[data-site-guide]').all()) {
    await expect(guide).toHaveCSS('pointer-events', 'none')
    await expect(guide).toHaveCSS('position', 'fixed')
  }

  // Studio pages opt in to the guides; reading and utility pages such as the legal ones do not.
  await page.goto('/privacy/')
  await expect(page.locator('site-guides')).toHaveCount(0)
})

test.describe('touch-first studio pages', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  for (const route of ['/', '/work/']) {
    test(`crosshair guides stay hidden after rotating on ${route}`, async ({ page }) => {
      await page.goto(route)
      const guides = page.locator('site-guides [data-site-guide]')
      const visibleGuides = guides.filter({ visible: true })

      await expect(guides).toHaveCount(3)
      await expect(visibleGuides).toHaveCount(0)
      await page.setViewportSize({ width: 844, height: 390 })
      await expect(visibleGuides).toHaveCount(0)
    })
  }
})

test.describe('the pointer label', () => {
  // The crosshair follows only a fine pointer that hovers (SiteGuides.astro); touch screens never
  // get it, so phone projects take a desktop mouse here.
  test.use({ isMobile: false, hasTouch: false })

  test('work frames show a pointer label that assistive technology never reads', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    // The crosshair's dot opens into the label pill and types the label in behind a caret.
    const cursor = page.locator('site-guides')
    const card = page.locator('[data-home-showcase="work"] [data-showcase-row] a').first()

    await expect(cursor).toHaveAttribute('aria-hidden', 'true')
    await card.scrollIntoViewIfNeeded()
    await card.hover()
    await expect(cursor).toHaveAttribute('data-label', '')
    await expect(cursor.locator('[data-site-guide-text]')).toHaveText('View case study')
    await page.mouse.move(4, 4)
    await expect(cursor).not.toHaveAttribute('data-label')
  })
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

    // The cards stack, so later ones cover the first on the way back up. Reach it from the top.
    await page.goto('/')
    await page.locator('[data-home-showcase="work"] [data-showcase-row] a').first().click()
    await expect(page).toHaveURL(/\/portfolio\/[\w-]+\/$/u)
  })
})
