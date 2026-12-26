import { expect, test } from '@playwright/test'

import { getTravelVisitLabel, travelCountries } from '../../src/data/travel'
import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { requireValue } from '../helpers/assertions'
import { keyboardNavigationKeys } from '../helpers/keyboard'
import { waitForFonts } from '../helpers/rendering'
import { chooseTravelCountry, travelPicker } from '../helpers/travel'

const placeTotal = String(travelCountries.reduce((total, country) => total + country.places.length, 0))

const draftSlugs = [
  'how-i-became-a-digital-nomad',
  'working-from-a-city-everyday-life',
  'what-i-wish-i-had-known-before-working-while-traveling',
  'the-place-i-keep-thinking-about-and-why',
  'how-traveling-changed-what-i-want-from-everyday-life'
]

test('travel separates home, residence, countries, and repeat visits', async ({ page }) => {
  await page.goto('/travel/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'A life in more than one place.', exact: true })
  ).toBeVisible()
  await expect(page.locator('h1 .mono-count')).toHaveText(`(${travelCountries.length})`)
  await expect(page.locator('[data-travel-counts] dt')).toHaveText(['countries abroad', 'visits', 'places'])
  await expect(page.locator('[data-travel-counts] dd .ui-sr-only')).toHaveText(['14', '29', placeTotal])
  await expect(page.locator('[data-ui-world-map]')).toHaveAttribute('data-variant', 'dotted')
  await expect(page.locator('[data-travel-selection]')).toBeHidden()
  await expect(page.locator('#travel-countries article')).toHaveCount(15)
  await expect(page.locator('#country-co')).toContainText('Home country')
  await expect(page.locator('#country-py')).toContainText('7 visits · Country of residence')
  await expect(page.locator('#country-mx')).toContainText('there are more to add')
  await expect(page.locator('#country-ar')).toContainText('Patagonia is a region')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://santi020k.com/travel/')
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    /\/og\/pages\/travel\.webp\?v=[a-f0-9]{12}$/u
  )
})

test('Lumen country selection updates travel details and clears them for unlisted places', async ({ page }) => {
  await page.goto('/travel/')
  const details = page.locator('[data-travel-selection]')

  await chooseTravelCountry(page, 'PY')
  await expect(details.locator('[data-travel-place-name]')).toHaveText(['Asunción', 'Encarnación', 'Ciudad del Este'])
  await expect(details).toContainText('7 visits · Country of residence')
  await expect(travelPicker(page)).toHaveText('Paraguay')
  await chooseTravelCountry(page, 'JP')
  await expect(details.locator('[data-travel-place-name]')).toHaveText(['Tokyo', 'Osaka'])
  await expect(details).toContainText('1 visit')
  await chooseTravelCountry(page, 'CA')
  await expect(details).toContainText('No entry in my travel journal')
  await expect(details.locator('h2')).toHaveText('Canada')
  await expect(details).not.toContainText('Tokyo')
  await expect(travelPicker(page)).toHaveText('Choose…')
  await chooseTravelCountry(page, 'CO')
  await expect(details).toContainText('Home country')
  await expect(details).toBeVisible()
})

test('map supports pointer selection, keyboard zoom, and return navigation', async ({ page }) => {
  await page.goto('/travel/')
  await expect(page.locator('[data-ui-world-map-select]')).toBeEnabled()
  await expect(page.locator('[data-travel-explorer]')).toHaveAttribute('data-bound', 'true')
  await page.locator('[data-ui-world-map-country="BR"]').click()
  await expect(page.locator('[data-travel-place-name]')).toHaveText(['Rio de Janeiro', 'São Paulo', 'Iguazu'])
  const zoomIn = page.locator('button[aria-label="Zoom in"]')
  await zoomIn.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-ui-world-map-zoom-status]')).toHaveText('150%')
  await expect(zoomIn).toBeFocused()
  await page.locator('a').filter({ hasText: 'Read the blog' }).click()
  await expect(page).toHaveURL(/\/blog\/$/u)
  await page.getByRole('link', { name: 'Travel', exact: true }).last().click()
  await expect(page).toHaveURL(/\/travel\/$/u)
  await expect(page.locator('[data-travel-explorer]')).toHaveAttribute('data-bound', 'true')
  await chooseTravelCountry(page, 'MX')
  await expect(page.locator('[data-travel-selection]')).toContainText('7 visits')
})

for (const theme of ['light', 'dark']) {
  for (const width of [390, 1440]) {
    test(`travel is accessible and fits ${width}px in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/travel/')
      await page.evaluate(value => {
        document.documentElement.dataset.theme = `santi020k-${value}`
      }, theme)
      await expect(page.locator('[data-ui-world-map-viewport]')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
      await expectNoUnexpectedAccessibilityViolations(page)
      await travelPicker(page).click()
      await expect(page.locator('[data-travel-picker] [data-ui-select-list]')).toBeVisible()
      await expectNoUnexpectedAccessibilityViolations(page)
      await chooseTravelCountry(page, 'PY')
      await page.locator('[data-travel-next]').hover()
      await expectNoUnexpectedAccessibilityViolations(page)
    })
  }
}

for (const theme of ['light', 'dark'] as const) {
  test(`travel totals keep labels and values readable without JavaScript at 200% text in ${theme}`, async ({
    browser
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      colorScheme: theme,
      viewport: { width: 320, height: 844 }
    })
    const page = await context.newPage()
    await page.goto('/travel/')
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
    })
    await waitForFonts(page)
    const totals = page.locator('[data-travel-counts]')
    await expect(totals.locator('dt')).toHaveText(['countries abroad', 'visits', 'places'])
    await expect(totals.locator('dd .ui-sr-only')).toHaveText(['14', '29', placeTotal])
    const readable = await totals.evaluate(element => {
      const bounds = element.getBoundingClientRect()
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) {
        const node = walker.currentNode
        for (const match of (node.textContent ?? '').matchAll(/[^\s]+/gu)) {
          const range = document.createRange()
          range.setStart(node, match.index)
          range.setEnd(node, match.index + match[0].length)
          const rects = [...range.getClientRects()]
          const fits = rects.every(rect => rect.left >= bounds.left && rect.right <= bounds.right)
          // A capital set with ::first-letter has its own box, so count lines instead of boxes.
          const isOneLine = Math.max(...rects.map(rect => rect.top)) < Math.min(...rects.map(rect => rect.bottom))
          if (!isOneLine || !fits) return false
        }
      }
      return true
    })
    expect(readable).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await context.close()
  })

  test(`roots and returns story preserves complete words without JavaScript at 200% text in ${theme}`, async ({
    browser
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      colorScheme: theme,
      reducedMotion: 'reduce',
      viewport: { width: 320, height: 844 }
    })
    const page = await context.newPage()
    await page.goto('/travel/')
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
    })
    await waitForFonts(page)
    const story = page.getByRole('region', { name: 'Colombia, Paraguay, and the places between.' })
    await expect(story).toContainText('Colombia is where I’m from.')
    await expect(story).toContainText('Asunción, Encarnación, and Ciudad del Este.')
    await expect(story).toContainText('the memories I want to keep.')
    const splitWords = await story.evaluate(element => {
      const problems: string[] = []
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) {
        const node = walker.currentNode
        for (const match of (node.textContent ?? '').matchAll(/[^\s]+/gu)) {
          const range = document.createRange()
          range.setStart(node, match.index)
          range.setEnd(node, match.index + match[0].length)
          if (range.getClientRects().length > 1) problems.push(match[0])
        }
      }
      return problems
    })
    expect(splitWords).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await context.close()
  })

  test(`travel stories invitation stays readable and opens the blog without JavaScript in ${theme}`, async ({
    browser
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      colorScheme: theme,
      reducedMotion: 'reduce',
      viewport: { width: 320, height: 844 }
    })
    const page = await context.newPage()
    await page.goto('/travel/')
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
    })
    await waitForFonts(page)
    const invitation = page.getByRole('region', { name: 'More than places on a map.' })
    await expect(invitation).toContainText('Travel posts will join my blog as I finish writing them.')
    await expect(invitation.getByRole('link', { name: 'Residency in Paraguay' })).toHaveAttribute(
      'href',
      '/blog/how-i-got-my-paraguayan-residency/'
    )
    const blogLink = invitation.getByRole('link', { name: 'Read the blog' })
    await blogLink.focus()
    await expect(blogLink).toBeFocused()
    await expect(blogLink).toBeInViewport({ ratio: 1 })
    const layout = await invitation.evaluate(element => {
      const bounds = element.getBoundingClientRect()
      const text = [...element.querySelectorAll('p,h2,a')]
      return {
        fits: text.every(node => {
          const range = document.createRange()
          range.selectNodeContents(node)
          return [...range.getClientRects()].every(rect => rect.left >= bounds.left && rect.right <= bounds.right)
        }),
        overflows: document.documentElement.scrollWidth > window.innerWidth
      }
    })
    expect(layout).toEqual({ fits: true, overflows: false })
    const focusStyle = await blogLink.evaluate(element => getComputedStyle(element).outlineStyle)
    expect(focusStyle).not.toBe('none')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/blog\/$/u)
    await context.close()
  })

  test(`country notebook stays readable without JavaScript at 200% text in ${theme}`, async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      colorScheme: theme,
      viewport: { width: 320, height: 844 }
    })
    const page = await context.newPage()
    await page.goto('/travel/')
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
    })
    await waitForFonts(page)
    const notebook = page.locator('#travel-countries')
    await expect(notebook.getByRole('heading', { level: 2 })).toHaveAccessibleName('Places I’ve kept along the way.')
    await expect(notebook.locator('[data-travel-row]')).toHaveCount(travelCountries.length)
    const firstCountry = notebook.getByRole('link', { name: requireValue(travelCountries[0]).name, exact: true })
    await firstCountry.focus()
    await expect(firstCountry).toBeFocused()
    for (const country of travelCountries) {
      const entry = page.locator(`#country-${country.code.toLowerCase()}`)
      await expect(entry.getByRole('heading', { level: 3 })).toHaveText(country.name)
      await expect(entry).toContainText(getTravelVisitLabel(country))
      await expect(entry.getByRole('listitem')).toHaveText([...country.places])
      await expect(entry.locator('[data-travel-country-note]')).toHaveText(
        [country.note].filter((note): note is string => typeof note === 'string')
      )
    }
    await expect(page.locator('#country-co')).toContainText('Medellín is where I live.')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    const splitWords = await notebook.evaluate(element => {
      const problems: string[] = []
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) {
        const node = walker.currentNode
        if (node.parentElement?.closest('[aria-hidden="true"]')) continue
        for (const match of (node.textContent ?? '').matchAll(/[^\s]+/gu)) {
          const range = document.createRange()
          range.setStart(node, match.index)
          range.setEnd(node, match.index + match[0].length)
          if (range.getClientRects().length > 1) problems.push(match[0])
        }
      }
      return problems
    })
    expect(splitWords).toEqual([])
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/travel\/colombia\/$/u)
    await context.close()
  })
}

test('title-only drafts stay out of production routes, feeds, search, and sitemaps', async ({ request }) => {
  for (const path of ['/blog/', '/search-index.json', '/feed.xml', '/feed.json', '/sitemap-0.xml', '/travel/']) {
    const response = await request.get(path)
    expect(response.ok()).toBe(true)
    const body = await response.text()
    for (const slug of draftSlugs) expect(body).not.toContain(slug)
  }
  for (const slug of draftSlugs) {
    const response = await request.get(`/blog/${slug}/`)
    expect(response.status()).toBe(404)
  }
})

test('country details close, reopen the same country, and cycle through places', async ({ page }) => {
  await page.goto('/travel/')
  const details = page.locator('[data-travel-selection]')
  await expect(page.locator('[data-ui-world-map-select]')).toBeEnabled()
  await expect(page.locator('[data-travel-explorer]')).toHaveAttribute('data-bound', 'true')
  await page.locator('[data-ui-world-map-country="BR"]').click()
  await expect(details).toBeVisible()
  await page.locator('[data-travel-next]').click()
  await expect(details).toContainText('Chile')
  await expect(details).toContainText('Santiago de Chile')
  await page.locator('[data-travel-close]').click()
  await expect(details).toBeHidden()
  await expect(page.locator('[data-ui-world-map-viewport]')).toBeFocused()
  await page.locator('[data-ui-world-map-country="BR"]').click()
  await expect(details).toContainText('Brazil')
  await page.locator('[data-travel-next]').focus()
  await page.keyboard.press('Escape')
  await expect(details).toBeHidden()
  await expect(page.locator('[data-ui-world-map-viewport]')).toBeFocused()
})

for (const width of [320, 390, 768, 1440, 1920]) {
  test(`map controls follow the geography at ${width}px and selected details remain accessible`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    // The roots statement scrubs in word by word as it is scrolled to; audit it at rest.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/travel/')
    await expect(page.locator('[data-travel-controls]')).toBeVisible()
    // Lumen can finish enhancing the country picker after the map reveals its controls.
    await expect(travelPicker(page)).toBeVisible()
    const viewport = requireValue(await page.locator('[data-ui-world-map-viewport]').boundingBox())
    const controls = requireValue(await page.locator('.ui-world-map__zoom-controls').boundingBox())
    const picker = requireValue(await travelPicker(page).boundingBox())
    const hero = requireValue(await page.locator('[data-travel-explorer]').boundingBox())
    // The notebook sheet follows the atlas band.
    const introduction = requireValue(await page.locator('#travel-countries').boundingBox())
    expect(viewport.y + viewport.height).toBeLessThanOrEqual(introduction.y)
    expect(hero.x).toBeCloseTo(0, 0)
    expect(hero.width).toBeCloseTo(width, 0)
    expect(viewport.width).toBeCloseTo(width, 0)
    // The map is the page's one field of dots.
    await expect(page.locator('[data-ui-world-map]')).toHaveAttribute('data-animated', 'assemble')
    await expect(page.locator('.ui-particles, .ui-dot-field')).toHaveCount(0)
    await expect(page.locator('header a[href="/travel/"][aria-current="page"]').first()).toHaveCount(1)
    expect(controls.x).toBeGreaterThanOrEqual(viewport.x)
    expect(picker.y).toBeGreaterThanOrEqual(viewport.y + viewport.height)
    expect(controls.y).toBeGreaterThanOrEqual(picker.y + picker.height)
    expect(controls.x + controls.width).toBeLessThanOrEqual(viewport.x + viewport.width)
    expect(controls.y + controls.height).toBeLessThanOrEqual(introduction.y)
    await expect(page.locator('[data-ui-world-map-select]')).toBeEnabled()
    await expect(page.locator('[data-travel-explorer]')).toHaveAttribute('data-bound', 'true')
    await page.locator('[data-ui-world-map-country="BR"]').click()
    await expect(page.locator('[data-travel-selection]')).toBeVisible()
    await expectNoUnexpectedAccessibilityViolations(page)
  })
}

for (const locale of ['en', 'es'] as const) {
  const prefix = locale === 'es' ? '/es' : ''

  test(`${locale} map folio keeps selection, zoom, reset and keyboard order after return navigation`, async ({
    page,
    browserName
  }) => {
    await page.goto(`${prefix}/travel/`)
    const chooser = page.getByRole('combobox', {
      name: locale === 'es' ? 'Explora un país' : 'Explore a country',
      exact: true
    })
    const zoomIn = page.getByRole('button', { name: locale === 'es' ? 'Acercar' : 'Zoom in', exact: true })
    const zoomOut = page.getByRole('button', { name: locale === 'es' ? 'Alejar' : 'Zoom out', exact: true })
    const reset = page.getByRole('button', { name: locale === 'es' ? 'Restablecer' : 'Reset', exact: true })
    const tab = { chromium: 'Tab', firefox: 'Tab', webkit: 'Alt+Tab' }[browserName]
    await expect(chooser).toBeEnabled()
    await chooseTravelCountry(page, 'PY')
    await expect(chooser).toBeFocused()
    await page.keyboard.press(tab)
    await expect(zoomIn).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('[data-ui-world-map-zoom-status]')).toHaveText('150%')
    await chooser.focus()
    await page.keyboard.press(tab)
    await expect(zoomOut).toBeFocused()
    await page.keyboard.press(tab)
    await expect(zoomIn).toBeFocused()
    await page.keyboard.press(tab)
    await expect(reset).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('[data-ui-world-map-zoom-status]')).toHaveText('100%')
    await expect(page.locator('[data-travel-country]')).toHaveText('Paraguay')
    await page.getByRole('link', { name: locale === 'es' ? 'Leer el blog' : 'Read the blog', exact: true }).click()
    await expect(page).toHaveURL(url => url.pathname === `${prefix}/blog/`)
    await page
      .getByRole('link', { name: locale === 'es' ? 'Viajes' : 'Travel', exact: true })
      .last()
      .click()
    await expect(page).toHaveURL(url => url.pathname === `${prefix}/travel/`)
    await expect(page.locator('[data-travel-controls]')).toHaveCount(1)
    await expect(chooser).toBeEnabled()
    await chooseTravelCountry(page, 'MX')
    await zoomIn.click()
    await expect(page.locator('[data-ui-world-map-zoom-status]')).toHaveText('150%')
    await expect(page.locator('[data-travel-country]')).toHaveText(locale === 'es' ? 'México' : 'Mexico')
  })
}

test('keyboard exploration reveals off-screen countries on mobile and Escape clears the selection', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/travel/')
  const chooser = travelPicker(page)
  await expect(page.locator('[data-ui-world-map-select]')).toBeEnabled()
  await chooser.focus()
  await page.keyboard.press('j')
  await expect(page.locator('[data-travel-picker] [data-ui-select-option][data-value="JP"]')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-travel-place-name]')).toHaveText(['Tokyo', 'Osaka'])
  await expect(chooser).toBeFocused()
  await expect
    .poll(() => page.locator('[data-ui-world-map-viewport]').evaluate(element => element.scrollLeft))
    .toBeGreaterThan(0)
  // Escape first closes an open list, then the country details.
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('[data-travel-picker] [data-ui-select-list]')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-travel-picker] [data-ui-select-list]')).toBeHidden()
  await expect(page.locator('[data-travel-selection]')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-travel-selection]')).toBeHidden()
  await expect(chooser).toHaveText('Choose…')
})

for (const width of [375, 1440]) {
  test(`editorial sections align with the notebook and the notebook works by keyboard at ${width}px`, async ({
    page,
    browserName
  }) => {
    await page.setViewportSize({ width, height: 900 })
    // The roots statement scrubs in word by word as it is scrolled to; audit it at rest.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/travel/')
    const introduction = requireValue(await page.locator('#travel-countries').boundingBox())
    const sections = page.locator('[data-travel-sheet] > section.mono-shell')
    await expect(sections).toHaveCount(4)
    for (const section of await sections.all()) {
      const bounds = requireValue(await section.boundingBox())
      expect(bounds.x).toBeCloseTo(introduction.x, 0)
      expect(bounds.width).toBeCloseTo(introduction.width, 0)
    }
    const totals = await page
      .locator('[data-travel-counts] dd')
      .evaluateAll(values => values.map(value => Math.round(value.getBoundingClientRect().top)))
    expect(new Set(totals).size).toBe(1)

    const photos = page.locator('[data-travel-photo] .mono-frame')
    const wide = requireValue(await photos.nth(0).boundingBox())
    const clouds = requireValue(await photos.nth(1).boundingBox())
    const night = requireValue(await photos.nth(2).boundingBox())
    expect(night.y).toBeCloseTo(clouds.y, 0)
    expect(night.height).toBeCloseTo(clouds.height, 0)
    if (width === 375) {
      expect(clouds.y).toBeGreaterThan(wide.y + wide.height)
      expect(night.x).toBeGreaterThan(clouds.x + clouds.width)
    } else {
      expect(wide.height).toBeCloseTo(clouds.height, 0)
    }

    const notebook = page.locator('#travel-countries')
    await expect(notebook.getByRole('heading', { level: 2 })).toHaveAccessibleName('Places I’ve kept along the way.')
    await expect(page.locator('#country-jp')).toBeVisible()
    const colombia = page.locator('#country-co').getByRole('link', { name: 'Colombia', exact: true })
    await colombia.focus()
    await page.keyboard.press(keyboardNavigationKeys(browserName).next)
    await expect(page.locator('#country-us').getByRole('link', { name: 'United States', exact: true })).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await expectNoUnexpectedAccessibilityViolations(page)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/travel\/united-states\/$/u)
  })
}

for (const width of [375, 390]) {
  test(`phone map fills its height and keeps country details below the geography at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/travel/')
    await expect(page.locator('[data-ui-world-map-select]')).toBeEnabled()
    await expect(page.locator('[data-travel-explorer]')).toHaveAttribute('data-bound', 'true')
    const viewport = page.locator('[data-ui-world-map-viewport]')
    // The atlas follows the stage; bring the map into view as a visitor scrolling to it would.
    await viewport.evaluate(element => {
      element.scrollIntoView({ block: 'center' })
    })
    const map = requireValue(await viewport.boundingBox())
    const plot = requireValue(await page.locator('.ui-world-map__plot').boundingBox())
    expect(map.height).toBeGreaterThanOrEqual(512)
    expect(plot.height).toBeGreaterThanOrEqual(map.height - 1)
    // Colombia opens fully inside the map's own view. IntersectionObserver reports this SVG path
    // a float short of 1 (0.9999995), so its box is compared with the map's bounds instead.
    const colombia = page.locator('[data-ui-world-map-country="CO"]')
    await expect(colombia).toBeInViewport()
    const home = requireValue(await colombia.boundingBox())
    expect(home.x).toBeGreaterThanOrEqual(map.x)
    expect(home.x + home.width).toBeLessThanOrEqual(map.x + map.width)
    expect(home.y).toBeGreaterThanOrEqual(map.y)
    expect(home.y + home.height).toBeLessThanOrEqual(map.y + map.height)
    await page.locator('[data-ui-world-map-country="BR"]').click()
    const details = page.locator('[data-travel-selection]')
    await expect(details).toBeVisible()
    await expect(details.locator('[data-travel-place-name]')).toHaveText(['Rio de Janeiro', 'São Paulo', 'Iguazu'])
    const placement = await details.evaluate(element => ({
      top: element.getBoundingClientRect().top,
      mapBottom: document.querySelector('[data-ui-world-map-viewport]')?.getBoundingClientRect().bottom
    }))
    expect(placement.top).toBeGreaterThanOrEqual(requireValue(placement.mapBottom))
    await expect(page.getByRole('button', { name: 'Close country details' })).toBeInViewport({ ratio: 1 })
    await page.getByRole('button', { name: 'Close country details' }).click()
    await expect(details).toBeHidden()
    await expect(viewport).toBeFocused()
  })
}

test('country notebook preserves partial lists, home copy, and matching silhouettes when switching destinations', async ({
  page
}) => {
  await page.goto('/travel/')
  const details = page.locator('[data-travel-selection]')
  await chooseTravelCountry(page, 'MX')
  await expect(details.locator('[data-travel-place-name]')).toHaveText([
    'Mexico City (DF)',
    'Cancún',
    'Puebla',
    'Querétaro'
  ])
  await expect(details.locator('[data-travel-note]')).toContainText('there are more to add')
  await expect(details.locator('[data-travel-silhouette] path')).toHaveAttribute(
    'd',
    requireValue(await page.locator('[data-ui-world-map-country="MX"]').getAttribute('d'))
  )
  await chooseTravelCountry(page, 'AR')
  await expect(details.locator('[data-travel-note]')).toContainText('Patagonia is a region')
  await chooseTravelCountry(page, 'CO')
  const colombia = requireValue(travelCountries.find(country => country.code === 'CO'))
  await expect(details.locator('[data-travel-place-name]')).toHaveText([...colombia.places])
  await expect(details.locator('[data-travel-places-heading]')).toBeVisible()
  await expect(details.locator('[data-travel-note]')).toContainText('Medellín is where I live.')
  await expect(details.locator('[data-travel-empty]')).toBeHidden()
  await expect(details.locator('[data-travel-visits]')).toHaveText('Home country')
  await chooseTravelCountry(page, 'CA')
  await expect(details.locator('[data-travel-empty]')).toContainText('Choose a highlighted country')
  await expect(details.locator('[data-travel-silhouette] path')).toHaveAttribute(
    'd',
    requireValue(await page.locator('[data-ui-world-map-country="CA"]').getAttribute('d'))
  )
  await expect(travelPicker(page)).toHaveText('Choose…')
})

for (const width of [390, 1440]) {
  test(`travel country picker stays visible and lists only notebook destinations at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/travel/')
    await expect(travelPicker(page)).toBeVisible()
    const chooser = page.getByRole('combobox', { name: 'Explore a country', exact: true })
    await expect(chooser).toBeEnabled()
    await expect(chooser).toBeVisible()
    const picker = requireValue(await chooser.boundingBox())
    const map = requireValue(await page.locator('[data-ui-world-map-viewport]').boundingBox())
    expect(picker.y).toBeGreaterThanOrEqual(map.y + map.height)
    expect(picker.height).toBeGreaterThanOrEqual(44)
    expect(picker.x).toBeGreaterThanOrEqual(0)
    expect(picker.x + picker.width).toBeLessThanOrEqual(width)
    await chooser.click()
    const options = page.getByRole('listbox', { name: 'Explore a country', exact: true }).getByRole('option')
    await expect(options).toHaveText(travelCountries.map(country => country.name))
    await expect(page.locator('[data-travel-picker] [data-ui-select-option][data-value="CA"]')).toHaveCount(0)
    await options.filter({ hasText: 'Paraguay' }).click()
    await expect(page.locator('[data-travel-country]')).toHaveText('Paraguay')
    await expect(page.locator('[data-travel-next-country]')).toHaveText('Uruguay')
  })
}

test('the map shows one label, beside the hovered or the selected country', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/travel/')
  await chooseTravelCountry(page, 'PY')
  const label = page.locator('[data-ui-world-map-inspection]')
  // Browser-drawn SVG titles would be a second tooltip.
  await expect(page.locator('[data-ui-world-map-country] title')).toHaveCount(0)
  await expect(label).toHaveText('Paraguay')
  await expect(label).toBeVisible()
  const paraguay = requireValue(await page.locator('[data-ui-world-map-country="PY"]').boundingBox())
  const resting = requireValue(await label.boundingBox())
  expect(Math.abs(resting.x + resting.width / 2 - (paraguay.x + paraguay.width / 2))).toBeLessThan(paraguay.width)
  expect(resting.y + resting.height).toBeLessThanOrEqual(paraguay.y + paraguay.height)
  const brazil = page.locator('[data-ui-world-map-country="BR"]')
  await brazil.hover()
  const pointer = requireValue(await brazil.boundingBox())
  await expect(label).toHaveText('Brazil')
  const following = requireValue(await label.boundingBox())
  expect(Math.abs(following.x + following.width / 2 - (pointer.x + pointer.width / 2))).toBeLessThanOrEqual(2)
  expect(following.y + following.height).toBeLessThan(pointer.y + pointer.height / 2)
  await page.mouse.move(4, 4)
  await expect(label).toHaveText('Paraguay')
})

test('on a wide, short screen the whole map is centred and the picker shares its screen', async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1080 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/travel/')
  await expect(page.locator('[data-travel-explorer]')).toHaveAttribute('data-bound', 'true')
  await page.locator('[data-ui-world-map-viewport]').evaluate(element => {
    element.scrollIntoView({ block: 'start' })
  })
  const viewport = requireValue(await page.locator('[data-ui-world-map-viewport]').boundingBox())
  const plot = requireValue(await page.locator('.ui-world-map__plot').boundingBox())
  const left = plot.x - viewport.x
  const right = viewport.x + viewport.width - plot.x - plot.width
  expect(left).toBeGreaterThan(0)
  expect(Math.abs(left - right)).toBeLessThanOrEqual(1)
  expect(plot.y + plot.height).toBeLessThanOrEqual(viewport.y + viewport.height + 1)
  await expect(travelPicker(page)).toBeInViewport({ ratio: 1 })
})

test('travel notebook navigation names destinations, wraps in both directions, and retains focus', async ({ page }) => {
  await page.goto('/travel/')
  const heading = page.locator('[data-travel-country]')
  const previous = page.locator('[data-travel-previous]')
  const next = page.locator('[data-travel-next]')
  await chooseTravelCountry(page, 'CO')
  await expect(previous).toHaveAccessibleName('Previous country: Japan')
  await previous.focus()
  await page.keyboard.press('Enter')
  await expect(heading).toHaveText('Japan')
  await expect(previous).toBeFocused()
  await expect(next).toHaveAccessibleName('Next country Colombia')
  await next.click()
  await expect(heading).toHaveText('Colombia')
  await expect(travelPicker(page)).toHaveText('Colombia')
  await next.focus()
  await page.keyboard.press('Enter')
  await expect(heading).toHaveText('United States')
  await expect(next).toBeFocused()
  await expect(travelPicker(page)).toHaveText('United States')
  await chooseTravelCountry(page, 'CA')
  await expect(previous).toHaveAccessibleName('Previous country: Japan')
  await expect(next).toHaveAccessibleName('Next country Colombia')
})

test('closing travel details on a phone returns to the map without losing zoom or horizontal position', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/travel/')
  const viewport = page.locator('[data-ui-world-map-viewport]')
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  await chooseTravelCountry(page, 'JP')
  await expect(page.locator('[data-travel-country]')).toHaveText('Japan')
  const scrollLeft = await viewport.evaluate(element => element.scrollLeft)
  await page.locator('[data-travel-close]').click()
  await expect(page.locator('[data-travel-selection]')).toBeHidden()
  await expect(viewport).toBeFocused()
  await expect(viewport).toBeInViewport({ ratio: 0.8 })
  await expect(page.locator('[data-ui-world-map-zoom-status]')).toHaveText('150%')
  expect(await viewport.evaluate(element => element.scrollLeft)).toBeCloseTo(scrollLeft, 0)
})

test('a pointer choice in the travel picker reveals the phone card and returns focus to the picker', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/travel/')
  await chooseTravelCountry(page, 'PY')
  await expect(page.locator('[data-travel-selection]')).toBeInViewport({ ratio: 1 })
  await expect(travelPicker(page)).toBeFocused()
})

test('travel desktop cards leave the selected country visible on either side of the map', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/travel/')
  const details = page.locator('[data-travel-selection]')
  for (const code of ['PY', 'JP']) {
    await chooseTravelCountry(page, code)
    const card = requireValue(await details.boundingBox())
    const country = requireValue(await page.locator(`[data-ui-world-map-country="${code}"]`).boundingBox())
    expect(card.x + card.width <= country.x || card.x >= country.x + country.width).toBe(true)
  }
})

test('passport folio preserves all notebook counts and places when changing countries', async ({ page }) => {
  await page.goto('/travel/')
  const details = page.locator('[data-travel-selection]')
  for (const country of travelCountries) {
    await chooseTravelCountry(page, country.code)
    await expect(details.locator('h2')).toHaveText(country.name)
    await expect(details.locator('[data-travel-visits]')).toHaveText(getTravelVisitLabel(country))
    await expect(details.locator('[data-travel-visit-total]')).toHaveText(country.visits?.toString() ?? '')
    await expect(details.locator('[data-travel-visit-total]')).toBeVisible({ visible: country.visits !== null })
    await expect(details.locator('[data-travel-place-name]')).toHaveText([...country.places])
    await expect(details.locator('[data-travel-place-number][aria-hidden="true"]')).toHaveText(
      country.places.map((_, index) => String(index + 1).padStart(2, '0'))
    )
  }
  await chooseTravelCountry(page, 'CA')
  await expect(details.locator('[data-travel-visit-total]')).toBeHidden()
  await expect(details.locator('[data-travel-visit-total]')).toBeEmpty()
  await expect(details.locator('[data-travel-visits]')).toHaveText('No entry in my travel journal')
  await expect(details.locator('li')).toHaveCount(0)
})

for (const theme of ['light', 'dark']) {
  test(`map folio keeps controls usable at 200% text in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/travel/')
    const folio = page.locator('[data-travel-controls]')
    await expect(folio).toBeVisible()
    await page.evaluate(value => {
      document.documentElement.dataset.theme = `santi020k-${value}`
      document.documentElement.style.fontSize = '200%'
    }, theme)
    await chooseTravelCountry(page, 'GT')
    await folio.getByRole('button', { name: 'Zoom in', exact: true }).click()
    await expect(folio.getByLabel('Zoom level', { exact: true })).toHaveText('150%')
    expect(
      await folio.evaluate(element => {
        const box = element.getBoundingClientRect()
        const controls = [
          ...element.querySelectorAll<HTMLButtonElement>(
            '[data-ui-select-trigger], [data-slot="world-map-zoom-controls"] button:not([data-ui-world-map-zoom="fit"])'
          )
        ]
        return (
          element.scrollWidth <= element.clientWidth &&
          controls.every(control => {
            const rect = control.getBoundingClientRect()
            return (
              rect.width >= 44 &&
              rect.height >= 44 &&
              rect.left >= box.left &&
              rect.right <= box.right &&
              rect.top >= box.top &&
              rect.bottom <= box.bottom
            )
          })
        )
      })
    ).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await folio.getByRole('button', { name: 'Reset', exact: true }).click()
    await expect(folio.getByLabel('Zoom level', { exact: true })).toHaveText('100%')
    await expect(page.locator('[data-travel-country]')).toHaveText('Guatemala')
  })

  test(`passport folio reflows at 200% text and remains usable by keyboard in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/travel/')
    const regularHeadingSize = await page
      .locator('[data-travel-country]')
      .evaluate(element => Number.parseFloat(getComputedStyle(element).fontSize))
    await page.evaluate(value => {
      document.documentElement.dataset.theme = `santi020k-${value}`
      document.documentElement.style.fontSize = '200%'
    }, theme)
    const details = page.locator('[data-travel-selection]')
    for (const code of ['GT', 'MX', 'PY', 'CO', 'CA']) {
      await chooseTravelCountry(page, code)
      expect(
        await details.locator('h2').evaluate(element => Number.parseFloat(getComputedStyle(element).fontSize))
      ).toBeGreaterThan(regularHeadingSize)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
      expect(await details.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true)
      const splitWords = await details.evaluate(element => {
        const problems: string[] = []
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
        while (walker.nextNode()) {
          const node = walker.currentNode
          const parent = node.parentElement
          if (!parent || parent.closest('[aria-hidden="true"], .sr-only') || !parent.checkVisibility()) continue
          for (const match of (node.textContent ?? '').matchAll(/[^\s]+/gu)) {
            const range = document.createRange()
            range.setStart(node, match.index)
            range.setEnd(node, match.index + match[0].length)
            if (range.getClientRects().length > 1) problems.push(match[0])
          }
        }
        return problems
      })
      expect(splitWords).toEqual([])
    }
    const next = page.locator('[data-travel-next]')
    await next.focus()
    await page.keyboard.press('Enter')
    await expect(details.locator('h2')).toHaveText('Colombia')
    await expect(next).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(details).toBeHidden()
    await expect(page.locator('[data-ui-world-map-viewport]')).toBeFocused()
  })
}
