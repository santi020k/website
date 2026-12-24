import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations, waitForVisibleAnimations } from '../helpers/accessibility'

// v6 replaced the v5 card gallery (focused, grid, and chapter layouts) with one dated row index
// on every archive (`components/pages/blog/BlogPostIndex.astro`): the cover rises beside the
// hovered row on fine pointers, and the topics sit in the row's aside.
for (const locale of ['en', 'es'] as const) {
  const prefix = locale === 'es' ? '/es' : ''

  for (const theme of ['light', 'dark'] as const) {
    // v6 topics come from a fixed vocabulary and hold at least two posts; gaming is one of the smallest.
    test(`${locale} small topic row and its cover reflow accessibly in ${theme}`, async ({ page, hasTouch }) => {
      await page.addInitScript(value => {
        localStorage.setItem('theme', value)
      }, theme)
      // Reduced motion keeps the rows' rise still, so the box compares only the hover.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`${prefix}/blog/tags/gaming/`)
      const index = page.locator('[data-blog-index]')
      const link = index.locator(`[data-blog-row][href="${prefix}/blog/run-repo-on-mac-with-silo-dxmt/"]`)
      await expect(index).toHaveAttribute('aria-labelledby', 'topic-posts-heading')
      await expect(index.locator('[data-blog-row]')).toHaveCount(2)
      await expect(link).toHaveCount(1)
      await expect(link.locator('[data-blog-row-topics]')).toHaveText(
        locale === 'es' ? 'macOS · Videojuegos' : 'macOS · Gaming'
      )
      // Topic names follow the page language, so the caption needs no lang of its own.
      await expect(link.locator('[data-blog-row-topics]')).not.toHaveAttribute('lang')

      for (const [width, size, spread] of [
        [1440, '100%', true],
        [768, '100%', true],
        [390, '100%', false],
        [320, '200%', false]
      ] as const) {
        await page.setViewportSize({ width, height: 1100 })
        await page.evaluate(value => {
          document.documentElement.style.fontSize = value
        }, size)
        const geometry = await link.evaluate(element => {
          const meta = element.querySelector('[data-blog-row-meta]')?.getBoundingClientRect()
          const copy = element.querySelector('[data-blog-row-main]')?.getBoundingClientRect()
          if (!meta || !copy) throw new Error('Missing row meta or copy')

          return {
            spread: copy.left > meta.right,
            stacked: copy.top > meta.bottom,
            fits: [
              ...element.querySelectorAll(
                'h3,[data-blog-row-meta],[data-blog-row-main],[data-blog-row-excerpt],[data-blog-row-aside]'
              )
            ].every(child => {
              const rect = child.getBoundingClientRect()
              return child.scrollWidth <= child.clientWidth + 1 && rect.left >= 0 && rect.right <= innerWidth + 1
            })
          }
        })
        expect(geometry.spread).toBe(spread)
        expect(geometry.stacked).toBe(!spread)
        expect(geometry.fits).toBe(true)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
      }

      await page.evaluate(() => {
        document.documentElement.style.fontSize = '100%'
      })
      await page.setViewportSize({ width: 1440, height: 1100 })
      await link.scrollIntoViewIfNeeded()
      const rowBounds = await link.boundingBox()
      const thumb = link.locator('[data-blog-row-thumb]')
      await link.hover()
      if (hasTouch) {
        // The cover is a fine-pointer flourish (blog-indexes.css): touch screens keep the row plain.
        await expect(thumb).toBeHidden()
      } else {
        await expect(thumb).toHaveCSS('opacity', '1')
        const cover = await thumb.boundingBox()
        expect((cover?.width ?? 0) / (cover?.height ?? 1)).toBeCloseTo(16 / 10, 2)
      }
      expect(await link.boundingBox()).toEqual(rowBounds)
      await link.focus()
      await expect(link).toHaveCSS('outline-style', 'solid')
      await expect(link.locator('[data-blog-row-arrow]')).toHaveCSS('transition-property', 'none')
      await expectNoUnexpectedAccessibilityViolations(page)
      await link.press('Enter')
      await expect(page).toHaveURL(`${prefix}/blog/run-repo-on-mac-with-silo-dxmt/`)
      await expect(page.locator('#main')).toBeFocused()
    })
  }

  test(`${locale} two-post topics keep aligned rows on desktop and phones`, async ({ page }) => {
    await page.goto(`${prefix}/blog/tags/hardware/`)
    const rows = page.locator('[data-blog-row]')
    await expect(rows).toHaveCount(2)
    await page.setViewportSize({ width: 1440, height: 1100 })
    // The taller viewport brings the rows into view, and each rises on its own reveal transition.
    await waitForVisibleAnimations(page)
    const geometry = await rows.evaluateAll(elements =>
      elements.map(element => {
        const box = element.getBoundingClientRect()
        const arrow = element.querySelector('[data-blog-row-arrow]')?.getBoundingClientRect()
        return { x: box.x, top: box.top, bottom: box.bottom, width: box.width, arrow: arrow?.right }
      })
    )
    expect(geometry[0]?.x).toBe(geometry[1]?.x)
    expect(geometry[0]?.arrow).toBe(geometry[1]?.arrow)
    expect(geometry[0]?.width).toBeCloseTo(geometry[1]?.width ?? 0, 1)
    expect(geometry[0]?.width).toBeGreaterThan(500)
    expect(geometry[1]?.top).toBeGreaterThanOrEqual((geometry[0]?.bottom ?? Number.POSITIVE_INFINITY) - 1)
    await page.setViewportSize({ width: 390, height: 1100 })
    const positions = await rows.evaluateAll(elements => elements.map(element => element.getBoundingClientRect().x))
    expect(positions[0]).toBe(positions[1])
  })

  test(`${locale} larger archives and other post lists retain their layouts`, async ({ page }) => {
    for (const slug of ['macos/', 'developer-experience/', 'developer-experience/2/', 'typescript/2/']) {
      await page.goto(`${prefix}/blog/tags/${slug}`)
      await expect(page.locator('[data-blog-index]')).toHaveCount(1)
      await expect(page.locator('[data-blog-index]')).toHaveAttribute('aria-labelledby', 'topic-posts-heading')
    }
    await expect(page.locator('[data-blog-row]')).toHaveCount(1)
    await page.goto(`${prefix}/blog/`)
    await expect(page.locator('#posts [data-blog-index]')).toHaveAttribute('aria-labelledby', 'blog-archive-heading')
    await page.goto(`${prefix}/blog/series/eslint-in-practice/`)
    await expect(page.locator('[data-series-chapter-list] [data-series-chapter]').first()).toBeVisible()
  })

  const captionExamples = [
    { route: '/blog/2/', post: 'postlens-2-is-live', labels: locale === 'es' ? 'Móvil · IA' : 'Mobile · AI' },
    {
      route: '/blog/tags/developer-tools/',
      post: 'building-santi020k-developer-tool-ecosystem',
      labels:
        locale === 'es'
          ? 'Experiencia de desarrollo · Herramientas de desarrollo'
          : 'Developer experience · Developer tools'
    },
    {
      route: '/blog/tags/mobile/',
      post: 'postlens-private-on-device-content-studio',
      labels: locale === 'es' ? 'Móvil · IA' : 'Mobile · AI'
    },
    { route: '/blog/tags/macos/', post: 'coolstead-safety-first-mac-cooling', labels: 'macOS · Hardware' },
    {
      route: '/blog/tags/gaming/',
      post: 'run-repo-on-mac-with-silo-dxmt',
      labels: locale === 'es' ? 'macOS · Videojuegos' : 'macOS · Gaming'
    }
  ]

  test(`${locale} archive rows caption their topics without nested links`, async ({ page }) => {
    for (const example of captionExamples) {
      await page.goto(`${prefix}${example.route}`)
      const item = page.locator(`[data-blog-index-item]:has(a[href="${prefix}/blog/${example.post}/"])`)
      const topics = item.locator('[data-blog-row-topics]')
      await expect(topics).toHaveText(example.labels)
      await expect(topics.getByRole('link')).toHaveCount(0)
      await expect(item.getByRole('link')).toHaveCount(1)
      await expect(topics).not.toHaveAttribute('lang')
      const title = ((await item.locator('h3').textContent()) ?? '').trim().replaceAll(/[$()*+.?[\\\]^{|}]/gu, '\\$&')
      await expect(item.getByRole('link')).toHaveAccessibleName(new RegExp(title, 'u'))
      for (const [width, size] of [
        [390, '100%'],
        [320, '200%']
      ] as const) {
        await page.setViewportSize({ width, height: 1100 })
        await page.evaluate(value => {
          document.documentElement.style.fontSize = value
        }, size)
        expect(
          await topics.evaluate(element => {
            const aside = element.closest('[data-blog-row-aside]')?.getBoundingClientRect()
            const box = element.getBoundingClientRect()
            return element.scrollWidth <= element.clientWidth + 1 && aside !== undefined && box.right <= aside.right + 1
          })
        ).toBe(true)
      }
    }
  })

  const nativeReadingTitle =
    locale === 'es'
      ? 'Cómo logré ejecutar R.E.P.O. en Mac sin Whisky'
      : 'How I Got R.E.P.O. Running on Mac Without Whisky'

  test.describe(`${locale} small topic without JavaScript`, () => {
    test.use({ javaScriptEnabled: false })

    test('the complete article row remains a native reading destination', async ({ page }) => {
      await page.goto(`${prefix}/blog/tags/gaming/`)
      const link = page.locator(`[data-blog-index-item] > a[href="${prefix}/blog/run-repo-on-mac-with-silo-dxmt/"]`)
      await expect(link.locator('[data-blog-row-topics]')).toHaveText(
        locale === 'es' ? 'macOS · Videojuegos' : 'macOS · Gaming'
      )
      await expect(link).not.toHaveAttribute('target', '_blank')
      await link.press('Enter')
      await expect(page).toHaveURL(`${prefix}/blog/run-repo-on-mac-with-silo-dxmt/`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(nativeReadingTitle)
    })
  })
}
