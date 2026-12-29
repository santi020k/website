import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

// /projects/ stacks every independent project as one full-width product poster (ProjectStack.astro),
// grouped into purpose chapters that the stage's aside links to.
const categories = [
  { id: 'developer-tools', title: 'Developer tools', kicker: 'For builders' },
  { id: 'apps', title: 'Apps', kicker: 'For everyday life' },
  { id: 'personal-tools', title: 'Personal tools', kicker: 'For my own projects' }
] as const

for (const width of [320, 375, 768, 1440]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`projects remain usable at ${width}px in ${theme} mode`, async ({ page: screen }) => {
      await screen.setViewportSize({ height: 900, width })
      await screen.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await screen.goto('/projects/')

      await expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName('Built for the love of it.')
      await expect(screen.locator('html')).toHaveAttribute('data-theme', `santi020k-${theme}`)
      const projects = screen.locator('[data-project-stack-item]')
      expect(await projects.count()).toBeGreaterThan(1)

      const explore = screen
        .locator('[data-mono-stage]')
        .getByRole('navigation', { name: 'Browse projects by purpose' })
        .getByRole('link', { name: /Developer tools/u })
      await explore.focus()
      await expect(explore).toBeFocused()
      await screen.keyboard.press('Enter')
      await expect(screen).toHaveURL(/\/projects\/#developer-tools$/)

      const project = projects.first().getByRole('link', { name: /^Lumen UI 2026 /u })
      await project.focus()
      await expect(project).toBeFocused()
      await expect(project).toHaveAttribute('href', /\/portfolio\/.+\/$/)
      const image = projects.first().locator('[data-project-card-window] img')
      await expect
        .poll(() =>
          image.evaluate(element => element instanceof HTMLImageElement && element.complete && element.naturalWidth > 0)
        )
        .toBe(true)

      expect(await screen.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await expectNoUnexpectedAccessibilityViolations(screen)
      await screen.keyboard.press('Enter')
      await expect(screen).toHaveURL(/\/portfolio\/.+\/$/)
      await expect(screen.getByRole('heading', { level: 1 })).toBeVisible()
    })
  }
}

for (const javaScriptEnabled of [true, false]) {
  test.describe(`Project chapter links with JavaScript ${javaScriptEnabled ? 'enabled' : 'disabled'}`, () => {
    test.use({ javaScriptEnabled })

    test('connect category headings with accurate counts and keyboard-operable fragments', async ({ page }) => {
      await page.setViewportSize({ height: 900, width: 320 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/projects/#developer-tools')
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '200%'
      })

      const navigation = page.getByRole('navigation', { name: 'Browse projects by purpose' })
      await expect(navigation.getByRole('link')).toHaveCount(categories.length)
      for (const category of categories) {
        const count = await page.locator(`#${category.id} [data-project-card]`).count()
        const link = navigation.getByRole('link', {
          name: `${category.title} ${count} ${count === 1 ? 'project' : 'projects'}, ${category.kicker}`,
          exact: true
        })
        await expect(link).toHaveAttribute('href', `#${category.id}`)
        await expect(link).not.toHaveAttribute('target', '_blank')
        expect(await link.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true)
        await expect(page.locator(`#${category.id} h2 .mono-count`)).toHaveText(`(${count})`)
      }

      for (const to of ['apps', 'personal-tools', 'developer-tools'] as const) {
        const link = navigation.locator(`a[href="#${to}"]`)
        await link.focus()
        await expect(link).toBeFocused()
        await expect(link).toHaveCSS('outline-style', 'solid')
        await page.keyboard.press('Enter')
        await expect(page).toHaveURL(new RegExp(`/projects/#${to}$`, 'u'))
        await expect(page.locator(`#${to}`)).toBeFocused()
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    })
  })
}

test('product-first cards keep concise copy and lead to the case study', async ({ page: screen }) => {
  await screen.goto('/projects/')
  const postlens = screen.locator('[data-project-stack-item]').filter({
    has: screen.getByRole('heading', { name: 'PostLens', exact: true })
  })
  const project = postlens.getByRole('link')
  await expect(project).toHaveCount(1)
  await expect(project).toHaveAccessibleName(
    'PostLens 2026 A private photo studio for iPhone and iPad. Choose your best shots, refine them, and compose layouts ready to share.'
  )
  await expect(project).toHaveAttribute('href', '/portfolio/postlens/')
  await expect(project).toHaveAttribute('data-mono-cursor', 'View case study')
  await expect(postlens.locator('[data-project-card-description]')).toHaveText(
    'A private photo studio for iPhone and iPad. Choose your best shots, refine them, and compose layouts ready to share.'
  )
  await expect(postlens.locator('h3[data-project-card-name]')).toHaveAttribute('lang', 'en')
  await expect(postlens.locator('[data-project-card-index]')).toHaveAttribute('aria-hidden', 'true')
  await expect(postlens).toHaveAttribute('style', /--poster: #[\da-f]{6}; --poster-ink: #/u)
  // Keep titles and descriptions in accessible HTML, outside the artwork.
  // The poster shows the website in a window and the app on a phone.
  await expect(postlens.locator('[data-project-card-window] img[alt=""]')).toHaveCount(1)
  await expect(postlens.locator('[data-project-card-phone] img[alt=""]')).toHaveCount(1)
  await expect(postlens.locator('img:not([alt=""])')).toHaveCount(0)

  // The case study's search description is written separately from its card copy.
  await project.click()
  await expect(screen.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'A private photo studio for iPhone and iPad: pick strong photos, apply on-device enhancements, compose layouts, and prepare work to share.'
  )
})

test('editorial project cards retain their full text and link at enlarged mobile text sizes', async ({
  page: screen
}) => {
  await screen.setViewportSize({ width: 390, height: 844 })
  await screen.emulateMedia({ reducedMotion: 'reduce' })
  await screen.goto('/projects/')
  await screen.evaluate(() => {
    document.documentElement.style.fontSize = '200%'
  })

  const card = screen.locator('[data-project-stack-item]').filter({
    has: screen.getByRole('heading', { name: 'Between Contractions', exact: true })
  })
  const project = card.getByRole('link', { name: /^Between Contractions \d{4} /u })
  await project.focus()
  await expect(project).toBeFocused()
  await expect(card.getByRole('heading')).toHaveText('Between Contractions')
  await expect(card.locator('p')).toHaveText(
    'A calm, private contraction timer. Track each contraction, review your rhythm, and share the moment with your partner.'
  )
  const layout = await project.evaluate(element => {
    const box = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    return {
      outlineStyle: style.outlineStyle,
      outlineWidth: Number.parseFloat(style.outlineWidth),
      overflows: element.scrollWidth > element.clientWidth,
      right: box.right,
      viewport: document.documentElement.clientWidth
    }
  })
  expect(layout.overflows).toBe(false)
  expect(layout.right).toBeLessThanOrEqual(layout.viewport)
  expect(layout.outlineStyle).toBe('solid')
  expect(layout.outlineWidth).toBeGreaterThanOrEqual(2)
  expect(await screen.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await screen.keyboard.press('Enter')
  await expect(screen).toHaveURL(/\/portfolio\/between-contractions\/$/)
})

test('cards stay single internal links and the GitHub destination opens a protected new tab', async ({
  page,
  context
}) => {
  await page.goto('/projects/')
  // v6 cards carry no per-project destination links: each card is one link to its case study.
  const cards = page.locator('[data-project-card]')
  // 21 personal projects and the two community stories.
  await expect(cards).toHaveCount(23)
  for (const card of await cards.all()) {
    await expect(card).not.toHaveAttribute('target', '_blank')
    await expect(card).toHaveAttribute('href', /^\/portfolio\/[\da-z-]+\/$/u)
  }
  // The page's own external destination is the stage's GitHub link (the closing contact panel
  // is shared with every route).
  const external = page.locator('[data-mono-stage] a[target="_blank"], [data-projects-page] a[target="_blank"]')
  await expect(external).toHaveCount(1)
  for (const destination of await external.all()) {
    const rel = (await destination.getAttribute('rel'))?.split(/\s+/u) ?? []
    expect(rel).toEqual(expect.arrayContaining(['noopener', 'noreferrer']))
  }
  await expect(page.locator('[data-project-card] a')).toHaveCount(0)
  const coolstead = page.locator('[data-project-stack-item]').filter({
    has: page.getByRole('heading', { name: 'Coolstead', exact: true })
  })
  await expect(coolstead.getByRole('link')).toHaveCount(1)
  await expect(coolstead.getByRole('link')).toHaveAttribute('href', '/portfolio/coolstead/')

  await context.route('https://github.com/santi020k', route =>
    route.fulfill({
      contentType: 'text/html',
      body: '<title>GitHub destination test</title>'
    })
  )
  const visit = page.getByRole('link', { name: 'View GitHub', exact: true })
  await visit.focus()
  await expect(visit).toHaveCSS('outline-style', 'solid')
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.keyboard.press('Enter')])
  await popup.waitForLoadState('domcontentloaded')
  await expect(popup).toHaveURL('https://github.com/santi020k')
  expect(await popup.evaluate(() => window.opener === null)).toBe(true)
  await popup.close()
  await expect(page).toHaveURL(/\/projects\/$/u)
})

for (const { prefix, label } of [
  { prefix: '', label: 'Community' },
  { prefix: '/es', label: 'Comunidad' }
]) {
  test(`${prefix}/projects/ links to Way under developer tools`, async ({ page }) => {
    await page.goto(`${prefix}/projects/`)
    const way = page.locator('#developer-tools [data-project-card]').filter({
      has: page.getByRole('heading', { name: 'Way', exact: true })
    })
    await expect(way).toHaveAttribute('href', `${prefix}/portfolio/way/`)
  })

  test(`${prefix}/projects/ leads from the stage to both community stories`, async ({ page }) => {
    await page.goto(`${prefix}/projects/`)
    const jump = page.locator('[data-mono-stage]').getByRole('link', { name: label, exact: true })
    await jump.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(`${prefix}/projects/#community`)

    const section = page.getByRole('region', { name: label, exact: true })
    await expect(section).toBeFocused()
    const posters = section.locator('a[data-project-card]')
    await expect(posters).toHaveCount(2)
    // Both communities show their website on a desktop and on a phone, like every other project.
    await expect(posters.locator('[data-project-card-window] img')).toHaveCount(2)
    await expect(posters.locator('[data-project-card-phone] img')).toHaveCount(2)
    await expect(section.getByRole('link', { name: /^ReactJS Colombia /u })).toHaveAttribute(
      'href',
      `${prefix}/portfolio/react-js-colombia/`
    )

    const elCulto = section.getByRole('link', { name: /^El Culto /u })
    await expect(elCulto).toHaveAttribute('href', `${prefix}/portfolio/el-culto/`)
    await elCulto.press('Enter')
    await expect(page).toHaveURL(`${prefix}/portfolio/el-culto/`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('El Culto.')
  })
}

test('project cards end at their product when motion is reduced on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/projects/')

  const cards = page.locator('a[data-project-card]')
  const emptySpace = await cards.evaluateAll(items =>
    items.map(card => {
      const screens = [...card.querySelectorAll('[data-project-card-window], [data-project-card-phone]')]
      const foot = Math.max(...screens.map(screen => screen.getBoundingClientRect().bottom))

      return card.getBoundingClientRect().bottom - foot
    })
  )

  expect(emptySpace.length).toBeGreaterThan(0)
  expect(Math.max(...emptySpace)).toBeLessThan(80)
})
