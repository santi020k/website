import { expect, type Page, test } from '@playwright/test'

import { YEARS_OF_EXPERIENCE } from '../../src/site.config'
import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { shouldRunVisualSnapshots, visualSnapshotSkipReason } from '../helpers/visual-regression'

const navigateFromMobileMenu = async (
  page: Page,
  options: {
    linkName: string
    urlPattern: RegExp
  }
) => {
  const menuToggle = page.locator('[data-mobile-nav-toggle]')
  const menuLink = page.locator('#mobile-nav').getByRole('link', { name: options.linkName })

  await menuToggle.click()
  await expect(menuToggle).toHaveAttribute('aria-expanded', /^true$/)
  await expect(menuLink).toBeVisible()

  await Promise.all([page.waitForURL(options.urlPattern), menuLink.click()])
}

test('homepage has branded search metadata and main sections', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  // v6 reveals frames and copy with scroll-scrubbed motion that the shared animation wait cannot
  // settle, so the audit measures the settled page under reduced motion.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  await expect(page).toHaveTitle('Santiago Molina — Lead Product Engineer | santi020k')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /Santiago Molina, known online as santi020k/
  )
  await expect(page.getByText(/Hey, I’m Santiago/)).toBeVisible()
  await expect(page.locator('[data-mono-hero-description]')).toContainText('Lead Product Engineer')

  const structuredData = await page.locator('script[type="application/ld+json"]').allTextContents()
  const homePageSchema = structuredData.find(schema => schema.includes('"@type":"WebPage"'))

  expect(homePageSchema).toContain('"name":"Santiago Molina | santi020k"')
  expect(homePageSchema).toContain('"alternateName":"santi020k"')
  expect(homePageSchema).toContain('"@id":"https://santi020k.com/#person"')

  const mainMenu = page.getByRole('navigation', { name: 'Main menu' }).first()

  await expect(mainMenu).toBeVisible()
  await expect(mainMenu.getByRole('link', { name: 'About' })).toBeVisible()
  await expect(mainMenu.getByRole('link', { name: 'Work' })).toBeVisible()
  await expect(mainMenu.getByRole('link', { name: 'Projects' })).toBeVisible()
  await expect(mainMenu.getByRole('link', { name: 'Blog' })).toBeVisible()
  await expect(page.locator('body')).toBeVisible()
  await expectNoUnexpectedAccessibilityViolations(page)
})

test('homepage exposes shared accessibility affordances', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  await page.goto('/')

  await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', /^#main$/)
  await expect(page.getByRole('button', { name: 'Open site search' })).toBeVisible()
  const themeToggle = page.getByRole('button', { name: 'Switch theme', exact: true })

  await expect(themeToggle).toBeVisible()
  await themeToggle.click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'santi020k-dark')
  await themeToggle.click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'santi020k-light')
  await expect(page.locator('header').getByRole('link', { name: 'santi020k — Santiago Molina home' })).toHaveAttribute(
    'href',
    /^\/$/
  )
})

test('homepage presents four readable impact measures', async ({ page }) => {
  await page.goto('/')

  const stats = page.locator('#home-stats > li')
  const values = [YEARS_OF_EXPERIENCE, '16', '60%', '100+']

  await expect(stats).toHaveCount(4)
  for (const [index, value] of values.entries()) {
    const stat = stats.nth(index)

    await stat.scrollIntoViewIfNeeded()
    await expect(stat.locator('[data-ui-animated-number-output]')).toHaveText(value)
  }
  await expect(stats.locator('[data-ui-animated-number-output]')).toHaveText(values)
  await expect(stats).toContainText([
    'Years building',
    'People, one team',
    'Faster deployments',
    'People learning together'
  ])
})

test('homepage keeps speaking out of the header and exposes it in the footer', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('header a[href="/speaking/"]')).toHaveCount(0)
  await expect(page.locator('[data-site-footer]').getByRole('link', { name: 'Speaking', exact: true })).toHaveAttribute(
    'href',
    '/speaking/'
  )
})

test('footer keeps technical XML endpoints out of user-facing resources', async ({ page }) => {
  await page.goto('/')

  const footer = page.locator('[data-site-footer]')

  await expect(footer.locator('a[href="/feed.xml"]')).toHaveCount(0)
  await expect(footer.locator('a[href="/sitemap.xml"]')).toHaveCount(0)
  await expect(footer.getByRole('link', { name: 'Terms', exact: true })).toHaveAttribute('href', /^\/terms\/$/)
})

test('homepage ships no analytics beacon unless a Cloudflare token is configured', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('script[src*="cloudflareinsights.com"]')).toHaveCount(0)
  await expect(page.locator('script[data-cf-beacon]')).toHaveCount(0)
})

test('homepage exposes IndieAuth.com discovery and rel=me on silo links', async ({ page }) => {
  await page.goto('/')

  await expect(page.locator('link[rel="authorization_endpoint"]')).toHaveAttribute('href', 'https://indieauth.com/auth')
  await expect(page.locator('link[rel="token_endpoint"]')).toHaveAttribute('href', 'https://tokens.indieauth.com/token')

  const githubProfile = page.locator('[data-site-footer] a[href="https://github.com/santi020k"]')
  const githubRel = await githubProfile.getAttribute('rel')
  expect(githubRel?.split(/\s+/).filter(Boolean).sort()).toEqual(['me', 'noopener', 'noreferrer'].sort())

  for (const link of await page.locator('[data-site-footer] a[href^="https://wa.me/"]').all()) {
    const rel = await link.getAttribute('rel')
    expect(rel?.split(/\s+/).filter(Boolean).sort()).toEqual(['noopener', 'noreferrer'].sort())
  }
})

test('keyboard Ctrl+K opens site search dialog', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog', { name: 'Search' })
  const trigger = page.getByRole('button', { name: 'Open site search' })

  await expect(dialog).toBeVisible()
  await expect(page.locator('#site-search-input')).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('query param opens search with prefilled query and clears on close', async ({ page }) => {
  await page.goto('/?q=eslint')

  const dialog = page.getByRole('dialog', { name: 'Search' })
  const searchInput = page.locator('#site-search-input')
  const searchResults = page.locator('#site-search-results li a')

  await expect(dialog).toBeVisible()
  await expect(searchInput).toHaveValue('eslint')
  await expect(searchResults.first()).toBeVisible()

  await page.getByRole('button', { name: 'Close search' }).click()
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL('/')
})

test('search input clear button clears the query and returns focus', async ({ page }) => {
  await page.goto('/?q=eslint')

  const searchInput = page.locator('#site-search-input')
  const clearButton = page.getByRole('button', { name: 'Clear search' })

  await expect(clearButton).toBeVisible()
  await clearButton.click()

  await expect(searchInput).toHaveValue('')
  await expect(searchInput).toBeFocused()
  await expect(clearButton).toBeHidden()
  await expect(page).toHaveURL('/')
})

test('keyboard navigation opens selected search result', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Meta+k')

  const dialog = page.getByRole('dialog', { name: 'Search' })
  const searchInput = page.locator('#site-search-input')
  const firstResult = page.locator('#site-search-results li a').first()

  await expect(dialog).toBeVisible()
  await expect(searchInput).toBeFocused()

  await searchInput.fill('eslint')
  await expect(firstResult).toBeVisible()

  await page.keyboard.press('ArrowDown')
  const activeResult = page.locator('#site-search-results a[data-site-search-active="true"]').first()
  await expect(activeResult).toBeVisible()

  const expectedPath = await activeResult.evaluate(node => {
    if (!(node instanceof HTMLAnchorElement)) return '/'
    return new URL(node.href).pathname
  })
  expect(expectedPath).toBeTruthy()

  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(url => url.pathname === expectedPath)
})

test('homepage project cards have descriptive accessible names', async ({ page }) => {
  await page.goto('/')

  const cards = page.locator('[data-showcase-row] a')
  const cardCount = cards

  await expect(cardCount).toHaveCount(8)

  for (const card of await cards.all()) {
    const name = await card.evaluate(element => element.textContent.replace(/\s+/gu, ' ').trim())

    expect(name.length).toBeGreaterThan(3)
    await expect(card).toHaveAttribute('href', /^\/portfolio\/[\w-]+\/$/u)
  }
})

test('homepage project imagery has usable sources and readable titles', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const cards = page.locator('[data-showcase-row] a')

  await expect(cards).toHaveCount(8)
  // Client work is drawn (tests/home/home-scenes.spec.ts); every build shows its screens.
  await expect(page.locator('[data-home-showcase="work"] a [data-mono-scene-art]')).toHaveCount(4)
  expect(await cards.evaluateAll(links => links.filter(link => !link.querySelector('img')).length)).toBe(0)

  // The grid leaves out the shelf's spines, and the small marks on them.
  const artwork = page.locator('[data-showcase-row] a img:not([data-mono-shelf-spine] img)')

  for (const image of await artwork.all()) {
    await image.scrollIntoViewIfNeeded()
    await expect(image).toBeVisible()
    await expect
      .poll(() =>
        image.evaluate(element => element instanceof HTMLImageElement && element.complete && element.naturalWidth > 0)
      )
      .toBe(true)
  }
})

test('homepage project cards stay in place on hover', async ({ page }) => {
  await page.goto('/')

  const card = page.locator('[data-showcase-row] a').first()

  await card.scrollIntoViewIfNeeded()
  await card.hover()
  await expect(card).toHaveCSS('transform', 'none')
})

test('mobile navigation toggle keeps its accessible name aligned with its visible label', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const menuToggle = page.locator('[data-mobile-nav-toggle]')

  await expect(menuToggle).toHaveAccessibleName('Menu navigation')

  await menuToggle.click()

  await expect(menuToggle).toHaveAccessibleName('Close navigation')
})

test('mobile navigation can open and close cleanly', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const menuToggle = page.locator('[data-mobile-nav-toggle]')
  const mobileNav = page.locator('#mobile-nav')

  await expect(menuToggle).toHaveAttribute('aria-expanded', /^false$/)
  await expect(mobileNav).toBeHidden()

  await menuToggle.click()
  await expect(menuToggle).toHaveAttribute('aria-expanded', /^true$/)
  await expect(mobileNav).toBeVisible()

  await menuToggle.click()
  await expect(menuToggle).toHaveAttribute('aria-expanded', /^false$/)
  await expect(mobileNav).toBeHidden()
})

test('mobile navigation closes immediately when reduced motion is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const menuToggle = page.locator('[data-mobile-nav-toggle]')
  const mobileNav = page.locator('#mobile-nav')

  await menuToggle.click()
  await expect(mobileNav).toBeVisible()

  const hiddenImmediately = await menuToggle.evaluate(button => {
    if (!(button instanceof HTMLButtonElement)) return false

    button.click()

    return document.getElementById('mobile-nav')?.hidden
  })

  expect(hiddenImmediately).toBe(true)
  await expect(menuToggle).toHaveAttribute('aria-expanded', 'false')
})

test('mobile navigation stays open when reopened during its closing animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.clock.install()

  const menuToggle = page.locator('[data-mobile-nav-toggle]')
  const mobileNav = page.locator('#mobile-nav')

  await menuToggle.click()
  await expect(mobileNav).toBeVisible()
  await menuToggle.evaluate(button => {
    if (!(button instanceof HTMLButtonElement)) return

    button.click()
    button.click()
  })
  await page.clock.runFor(400)

  await expect(menuToggle).toHaveAttribute('aria-expanded', 'true')
  await expect(mobileNav).toBeVisible()
  await expect(mobileNav).toHaveAttribute('aria-hidden', 'false')
})

test('mobile navigation resets after navigating to another page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  await navigateFromMobileMenu(page, {
    linkName: 'About',
    urlPattern: /\/about\/$/
  })

  await expect(page).toHaveURL(/\/about\/$/)
  await expect(page.locator('[data-mobile-nav-toggle]')).toHaveAttribute('aria-expanded', /^false$/)
  await expect(page.locator('#mobile-nav')).toBeHidden()
})

if (shouldRunVisualSnapshots) {
  test('homepage should match visual snapshot', async ({ page }) => {
    // The entrance motion renders at rest, so the capture never lands mid-rise.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page).toHaveScreenshot('home-page.png')
  })
} else {
  // Keep the configured reason discoverable when snapshots are disabled.
  console.info(visualSnapshotSkipReason)
}

test('desktop navigation to work works', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')

  await page.getByRole('navigation', { name: 'Main menu' }).first().getByRole('link', { name: 'Work' }).click()

  await expect(page).toHaveURL(/\/work\/$/)
  await expect(page.getByRole('heading', { level: 1, name: /Selected work/i })).toBeVisible()
})

test('mobile navigation to work works', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  await navigateFromMobileMenu(page, {
    linkName: 'Work',
    urlPattern: /\/work\/$/
  })

  await expect(page).toHaveURL(/\/work\/$/)
  await expect(page.getByRole('heading', { level: 1, name: /Selected work/i })).toBeVisible()
})

test('desktop navigation to blog works', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')

  await page.getByRole('navigation', { name: 'Main menu' }).first().getByRole('link', { name: 'Blog' }).click()

  await expect(page).toHaveURL(/\/blog\/$/)
  await expect(page.getByRole('heading', { level: 1, name: /Things I build/i })).toBeVisible()
})

test('mobile navigation to blog works', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  await navigateFromMobileMenu(page, {
    linkName: 'Blog',
    urlPattern: /\/blog\/$/
  })

  await expect(page).toHaveURL(/\/blog\/$/)
  await expect(page.getByRole('heading', { level: 1, name: /Things I build/i })).toBeVisible()
})
