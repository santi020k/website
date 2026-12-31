import { expect, type Page, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { requireValue } from '../helpers/assertions'
import { placeOnPage } from '../helpers/scroll'
import { shouldRunVisualSnapshots } from '../helpers/visual-regression'

// Every post listing in v6: archive rows, series chapters, related stories, and profile rows.
const POST_CARD = '[data-blog-index-item], [data-post-gallery-card], li:has(> [data-profile-post])'

const revealSeriesForAccessibility = async (page: Page) => {
  const group = page.locator('[data-blog-series-list]')
  const cards = group.locator('[data-series-card]')

  // Lumen's RevealGroup reveals the rows in turn as they scroll in.
  // Reveal every row so the audit measures its painted text, not a hidden state.
  await expect(group).toHaveAttribute('data-ui-reveal-group')
  await cards.last().scrollIntoViewIfNeeded()
  await expect(cards.first()).toBeVisible()
  for (const card of await cards.all()) await expect(card).toHaveCSS('opacity', '1')
  await page.evaluate(() => {
    scrollTo({ top: 0, behavior: 'instant' })
  })
}

interface ArchivePage {
  canonical: string | null
  description: string | null
  path: string
}

/** Follows rel="next" from the first archive page so totals are never hard-coded. */
const collectArchivePages = async (page: Page, firstPath: string) => {
  const pages: ArchivePage[] = []
  let path: string | null = firstPath

  while (path) {
    if (pages.some(archivePage => archivePage.path === path)) throw new Error(`Archive pagination cycle at ${path}`)

    await page.goto(path)

    pages.push({
      canonical: await page.locator('link[rel="canonical"]').getAttribute('href'),
      description: await page.locator('meta[name="description"]').getAttribute('content'),
      path
    })

    const next = page.getByRole('navigation', { name: 'Pagination' }).locator('a[rel="next"]')

    path = (await next.count()) ? await next.getAttribute('href') : null
  }

  return pages
}

const findPagedTopic = async (page: Page, tagPaths: string[]): Promise<string> => {
  for (const tagPath of tagPaths) {
    const response = await page.request.get(tagPath)

    if ((await response.text()).includes('rel="next"')) return tagPath
  }

  throw new Error('No topic archive spans multiple pages')
}

const expectPagedDescriptions = (pages: ArchivePage[]) => {
  const [first, ...rest] = pages
  const baseDescription = requireValue(first?.description)

  expect(rest.length, 'archive should span more than one page').toBeGreaterThan(0)
  expect(baseDescription).not.toMatch(/Page \d+ of \d+/u)

  for (const archivePage of pages) {
    expect(archivePage.canonical).toBe(new URL(archivePage.path, 'https://santi020k.com').href)
  }

  for (const [index, archivePage] of rest.entries()) {
    expect(archivePage.description).toBe(`${baseDescription} Page ${index + 2} of ${pages.length}.`)
  }

  expect(new Set(pages.map(archivePage => archivePage.description)).size).toBe(pages.length)
}

test.describe('Blog page', () => {
  test('index should have the correct title and list posts', async ({ page }) => {
    await page.goto('/blog/')
    await expect(page).toHaveTitle(/Blog/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    // Ensure at least one blog post is listed
    const postLinks = page.locator('#posts [data-blog-row]')
    await expect(postLinks.first()).toBeVisible()
  })

  // v6 opens on the studio stage, so the latest post's cover sits below the fold: it loads
  // lazily from its responsive sources instead of competing with the stage for a preload.
  test('serves the latest post cover responsively without an image preload', async ({ page }) => {
    for (const path of ['/blog/', '/es/blog/']) {
      await page.goto(path)

      const preload = page.locator('head link[rel="preload"][as="image"]')
      const cover = page.locator('[data-blog-latest-frame] source[type="image/avif"]')
      await expect(preload).toHaveCount(0)
      await expect(cover).toHaveAttribute('srcset', /\.avif 1280w/u)
      await expect(cover).toHaveAttribute('sizes', '(min-width: 64rem) 56vw, 100vw')
    }

    await page.goto('/blog/')
    const next = page.getByRole('navigation', { name: 'Pagination' }).locator('a[rel="next"]')
    await page.goto(requireValue(await next.getAttribute('href')))
    await expect(page.locator('head link[rel="preload"][as="image"]')).toHaveCount(0)
  })

  test('latest preview and writing shortcut lead into the chronological feed', async ({ page }) => {
    await page.goto('/blog/')

    const latest = page.locator('[data-blog-latest] a')
    await expect(latest).toHaveCount(1)
    const latestDescription = requireValue(await latest.locator('[data-blog-latest-description]').textContent())
    await expect(latest.locator('[data-blog-latest-description]')).toHaveCSS('-webkit-line-clamp', 'none')
    const firstPost = page.locator('#posts [data-blog-row]').first()
    await expect(latest).toHaveAttribute('href', /^\/blog\/.+\/$/u)
    const latestHref = requireValue(await latest.getAttribute('href'))

    // The feed continues from the second-newest post rather than repeating the latest one.
    await expect(firstPost).not.toHaveAttribute('href', latestHref)
    await expect(firstPost.locator('[data-blog-row-index]')).toHaveText('(002)')
    await page.getByRole('link', { name: 'Explore the writing' }).press('Enter')
    await expect(page).toHaveURL(/#posts$/)
    await expect(page.locator('#posts')).toBeInViewport()

    await latest.focus()
    await expect(latest).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(new RegExp(`${latestHref}$`))
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    // The article opens with the previewed summary; search results get a version short enough to show whole.
    await expect(page.locator('[data-editorial-summary]')).toHaveText(latestDescription)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^.{50,160}$/u)
  })

  test('personal topics lead to their posts and preserve navigation back to the mixed feed', async ({ page }) => {
    await page.goto('/blog/')
    await expect(page).toHaveTitle('Santiago Molina’s Blog: Software, Tools and Life | santi020k')

    const filter = page.getByRole('group', { name: 'Filter by topic' })
    // The e-reader firmware post moved from the retired reading tag to hardware.
    await filter.getByRole('link', { name: /hardware/i }).click()
    await expect(page).toHaveURL(/\/blog\/tags\/hardware\//)
    await expect(page.locator('[data-blog-row]', { hasText: 'International Firmware' })).toHaveCount(1)
    // Topic archives reuse their visible note as the page description.
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      await page.locator('[data-topic-archive-description]').innerText()
    )

    await page.locator('[data-topic-archive-blog]').click()
    await expect(page).toHaveURL(/\/blog\/$/)
    await filter.getByRole('link', { name: /gaming/i }).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/blog\/tags\/gaming\//)
    await expect(page.locator('[data-blog-row]', { hasText: 'R.E.P.O.' })).toHaveCount(1)

    await page.locator('[data-topic-archive-blog]').click()
    await expect(page).toHaveURL(/\/blog\/$/)
    await expect(page.locator('[data-latest-link], #posts [data-blog-row]')).toHaveCount(12)
  })

  test('renders twelve posts consistently on every full archive page', async ({ page }) => {
    // The first page leads with the latest post and continues with eleven rows.
    await page.goto('/blog/')

    await expect(page.locator('[data-blog-latest]')).toHaveCount(1)
    await expect(page.locator('#posts [data-blog-row]')).toHaveCount(11)

    await page.goto('/blog/2/')

    await expect(page.locator('[data-blog-latest]')).toHaveCount(0)
    await expect(page.locator('#posts [data-blog-row]')).toHaveCount(12)
  })

  test('long mobile archives keep every article visible with motion enabled', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })

    for (const route of [
      '/blog/',
      '/blog/2/',
      '/blog/3/',
      '/blog/tags/developer-experience/',
      '/blog/tags/typescript/',
      '/blog/series/the-santi020k-way/'
    ]) {
      await page.goto(route)
      const cards = page.locator('[data-latest-link], [data-blog-row], [data-series-chapter]')

      expect(await cards.count()).toBeGreaterThanOrEqual(12)

      for (const card of await cards.all()) {
        await card.scrollIntoViewIfNeeded()
        await expect(card).toBeInViewport()
        await expect(card).toHaveCSS('opacity', '1')
      }
    }
  })

  test('mobile article headings wrap completely without clipping', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 812 })
    await page.goto('/blog/3/')

    const headings = page.locator('[data-blog-row] h3')
    await expect(headings).toHaveCount(12)

    for (const heading of await headings.all()) {
      const bounds = await heading.evaluate(element => ({
        available: element.clientHeight,
        content: element.scrollHeight
      }))

      expect(bounds.content).toBeLessThanOrEqual(bounds.available + 1)
      await expect(heading).toHaveCSS('-webkit-line-clamp', 'none')
    }

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  })

  test('editorial cards keep a single reading link and complete content in every gallery', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })

    for (const route of [
      '/blog/',
      '/blog/tags/typescript/',
      '/blog/series/the-santi020k-way/',
      '/developer-experience/',
      '/blog/atomic-module-component-structure-for-react/'
    ]) {
      await page.goto(route)
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '200%'
      })
      const cards = page.locator(POST_CARD)

      expect(await cards.count()).toBeGreaterThan(0)
      for (const card of await cards.all()) {
        const link = card.getByRole('link')
        const title = requireValue(await card.locator('h3').textContent()).trim()

        await expect(link).toHaveCount(1)
        await expect(link).toHaveAccessibleName(new RegExp(title.replaceAll(/[$()*+.?[\\\]^{|}]/gu, '\\$&'), 'u'))
        await expect(card.locator('time')).toHaveAttribute('datetime', /^\d{4}-/u)
        await expect(card).toContainText(/\d+ min read/u)
        for (const text of await card.locator('h3, p, [data-blog-row-excerpt], [data-blog-row-aside] > span').all()) {
          await expect(text).toHaveCSS('-webkit-line-clamp', 'none')
          const overflow = await text.evaluate(element => {
            const horizontal = element.scrollWidth > element.clientWidth + 1
            // Tight display leading lets glyphs overhang their line box; only a clipping box hides text.
            const vertical =
              element.scrollHeight > element.clientHeight + 1 && getComputedStyle(element).overflowY !== 'visible'

            return horizontal || vertical
          })

          expect(overflow).toBe(false)
        }
      }
      // v6 sets one frame per item and never nests cards: every listing stays open on the sheet.
      // Related posts under an article are story cards that stack over one another, so each
      // keeps an opaque surface to cover the card beneath it.
      for (const card of await cards.all()) {
        const stacked = (await card.getAttribute('data-post-related-card')) !== null

        if (stacked) await expect(card).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
        else await expect(card).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
      }
      for (const row of await page.locator('[data-blog-row], [data-series-chapter], [data-profile-post]').all()) {
        await expect(row).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    }
  })

  test('editorial artwork stays still on hover and card copy preserves the article description', async ({ page }) => {
    await page.goto('/blog/')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const latest = page.locator('[data-latest-link]')
    const image = latest.locator('[data-blog-latest-frame] img')
    const frame = latest.locator('[data-blog-latest-frame]')
    // Lumen's curtain settles the frame's media child, which is the <picture> around the image.
    const media = frame.locator(':scope > :is(picture, img)')
    // v6 frames lean their image in on hover (mono-frame's scale), inside a fixed crop. The crop
    // and the image's layout box are what must stay still.
    const imageLayout = () =>
      image.evaluate(element =>
        element instanceof HTMLElement
          ? [element.offsetLeft, element.offsetTop, element.offsetWidth, element.offsetHeight]
          : []
      )
    const card = page.locator('[data-blog-index-item]').filter({
      has: page.locator('a[href="/blog/open-sourcing-santi020k-auth-cloudflare/"]')
    })

    // The curtain reveal settles the cover from 1.08x; measure it once it rests.
    const untransformed = /^(?:none|matrix\(1, 0, 0, 1, 0, 0\))$/u
    const coverTransform = () => media.evaluate(element => getComputedStyle(element).transform)
    await latest.scrollIntoViewIfNeeded()
    await expect(image).toBeVisible()
    await expect.poll(coverTransform).toMatch(untransformed)
    const originalPlace = await placeOnPage(frame)
    const originalLayout = await imageLayout()

    expect(originalLayout).toHaveLength(4)
    await latest.hover()
    await expect(media).toHaveCSS('transform', untransformed)
    await expect(image).toHaveCSS('transform', untransformed)
    expect(await placeOnPage(frame)).toEqual(originalPlace)
    expect(await imageLayout()).toEqual(originalLayout)
    // The post with its own card copy sits on the second page of the archive.
    await page.goto('/blog/2/')
    await card.scrollIntoViewIfNeeded()
    await expect(card.locator('[data-blog-row-excerpt]')).toHaveText(
      'A reusable authentication foundation for Cloudflare apps, with email codes, passkeys, and separate accounts for every product.'
    )
    await card.getByRole('link').click()
    await expect(page).toHaveURL(/\/blog\/open-sourcing-santi020k-auth-cloudflare\/$/u)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /Why I made @santi020k\/auth-cloudflare public/u
    )
  })

  test('pagination links keep the trailing slash so no host redirect is needed', async ({ page }) => {
    for (const route of ['/blog/', '/blog/2/', '/blog/tags/typescript/']) {
      await page.goto(route)

      const pagination = page.getByRole('navigation', { name: 'Pagination' })
      const hrefs = await pagination
        .getByRole('link')
        .evaluateAll(links => links.map(link => link.getAttribute('href') ?? ''))

      expect(hrefs.length).toBeGreaterThan(0)
      expect(hrefs.filter(href => !href.endsWith('/'))).toEqual([])
    }
  })

  test('pagination exposes prev and next relationships and never hides a single page', async ({ page }) => {
    // On page three of six, a gap between pages four and six would hide only page five.
    await page.goto('/blog/3/')

    const pagination = page.getByRole('navigation', { name: 'Pagination' })

    await expect(pagination.locator('a[rel="prev"]')).toHaveAttribute('href', '/blog/2/')
    await expect(pagination.locator('a[rel="next"]')).toHaveAttribute('href', '/blog/4/')
    await expect(pagination.getByText('…')).toHaveCount(0)
    await expect(pagination.getByRole('link', { exact: true, name: 'Page 5' })).toBeVisible()
  })

  test('pagination endpoints keep placeholders decorative and links labelled', async ({ page }) => {
    const archivePages = await collectArchivePages(page, '/blog/')
    const lastPath = requireValue(archivePages.at(-1)?.path)

    await page.goto('/blog/')

    let pagination = page.getByRole('navigation', { name: 'Pagination' })

    await expect(pagination.locator('a[rel="prev"]')).toHaveCount(0)
    await expect(pagination.locator('[data-pagination-placeholder="previous"]')).toHaveAttribute('aria-hidden', 'true')
    await expect(pagination.locator('[data-pagination-placeholder] svg')).toHaveCount(1)
    await expect(pagination.locator('[data-pagination-placeholder]:not([aria-hidden="true"])')).toHaveCount(0)
    await expect(pagination.locator('[data-pagination-placeholder][aria-label]')).toHaveCount(0)
    await expect(pagination.locator('a[rel="next"]')).toHaveAccessibleName('Next page')
    await expect(pagination.getByRole('link', { exact: true, name: 'Page 1' })).toHaveAttribute('aria-current', 'page')

    await page.goto(lastPath)
    pagination = page.getByRole('navigation', { name: 'Pagination' })

    await expect(pagination.locator('a[rel="next"]')).toHaveCount(0)
    await expect(pagination.locator('[data-pagination-placeholder="next"]')).toHaveAttribute('aria-hidden', 'true')
    await expect(pagination.locator('[data-pagination-placeholder] svg')).toHaveCount(1)
    await expect(pagination.locator('[data-pagination-placeholder][aria-label]')).toHaveCount(0)
    await expect(pagination.locator('a[rel="prev"]')).toHaveAttribute('aria-label', 'Previous page')
    await expect(pagination.getByRole('link', { exact: true, name: `Page ${archivePages.length}` })).toHaveAttribute(
      'aria-current',
      'page'
    )
  })

  test('later blog archive pages describe their position without changing canonicals', async ({ page }) => {
    const pages = await collectArchivePages(page, '/blog/')

    expect(pages.length).toBeGreaterThan(1)
    expectPagedDescriptions(pages)
  })

  test('later topic archive pages describe their position without changing canonicals', async ({ page }) => {
    await page.goto('/blog/tags/')

    const tagPaths = await page
      .locator('main a[href^="/blog/tags/"]')
      .evaluateAll(links =>
        [...new Set(links.map(link => link.getAttribute('href') ?? ''))].filter(href =>
          /^\/blog\/tags\/[^/]+\/$/u.test(href)
        )
      )

    const pages = await collectArchivePages(page, await findPagedTopic(page, tagPaths))

    expect(pages.length).toBeGreaterThan(1)
    expectPagedDescriptions(pages)
  })

  test('topic and series archives reuse the dated post index', async ({ page }) => {
    await page.goto('/blog/tags/developer-experience/')

    await expect(page.locator('[data-blog-row]')).toHaveCount(12)
    await expect(page.locator('[data-post-card]')).toHaveCount(0)

    await page.goto('/blog/series/the-santi020k-way/')

    await expect(page.locator('[data-series-chapter]').first()).toBeVisible()
    await expect(page.locator('[data-series-chapter]').first()).toContainText('Part 1')
    await expect(page.locator('[data-post-card]')).toHaveCount(0)
  })

  test('index should pass accessibility audit', async ({ page }) => {
    await page.goto('/blog/')
    await expect(page.locator('body')).toBeVisible()
    await revealSeriesForAccessibility(page)
    await expectNoUnexpectedAccessibilityViolations(page)
  })

  test('index remains accessible in the dark theme on mobile', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('theme', 'dark')
    })
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/blog/')

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'santi020k-dark')
    await revealSeriesForAccessibility(page)
    await expectNoUnexpectedAccessibilityViolations(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  })

  test('index search should return matching content links', async ({ page }) => {
    await page.goto('/blog/')

    await page.getByRole('button', { name: 'Open site search' }).click()
    const input = page.locator('#site-search-input')
    await input.fill('eslint')

    const results = page.locator('#site-search-results li a')
    await expect(results.first()).toBeVisible()
    await expect(results.first()).toHaveAttribute('href', /\/blog\/|\/portfolio\//)
  })

  test('search arrow-key navigation announces the highlighted result to screen readers', async ({ page }) => {
    await page.goto('/blog/')

    await page.getByRole('button', { name: 'Open site search' }).click()
    const input = page.locator('#site-search-input')
    await input.fill('typescript')

    const results = page.locator('#site-search-results li a')
    await expect(results.nth(1)).toBeVisible()

    const resultCount = await results.count()
    expect(resultCount).toBeGreaterThanOrEqual(2)

    // Typing already auto-selects the first result; one ArrowDown moves to the second.
    const secondTitle = await results.nth(1).locator('[data-site-search-result-title]').innerText()

    await input.press('ArrowDown')

    const status = page.locator('#site-search-status')
    await expect(status).toHaveText(`${secondTitle}, 2 of ${resultCount}`)
    await expect(results.nth(1)).toHaveAttribute('data-site-search-active', 'true')
    await expect(input).toBeFocused()

    const firstTitle = await results.first().locator('[data-site-search-result-title]').innerText()

    await input.press('ArrowUp')
    await expect(status).toHaveText(`${firstTitle}, 1 of ${resultCount}`)
  })

  if (shouldRunVisualSnapshots) {
    test('index should match visual snapshot', async ({ page }) => {
      // The entrance motion renders at rest, so the capture never lands mid-rise.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/blog/')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      await expect(page).toHaveScreenshot('blog-index.png')
    })
  }

  test('single post page should load correctly', async ({ page }) => {
    // Navigating to a known post slug
    const slug = 'atomic-module-component-structure-for-react'
    await page.goto(`/blog/${slug}/`)

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('main article').first()).toBeVisible()

    // Post content accessibility audit
    await expect(page.locator('body')).toBeVisible()
    await expectNoUnexpectedAccessibilityViolations(page)
  })

  if (shouldRunVisualSnapshots) {
    test('single post page should match visual snapshot', async ({ page }) => {
      const slug = 'atomic-module-component-structure-for-react'
      // The entrance motion renders at rest, so the capture never lands mid-rise.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`/blog/${slug}/`)
      await expect(page).toHaveScreenshot('blog-post.png')
    })
  }
})
