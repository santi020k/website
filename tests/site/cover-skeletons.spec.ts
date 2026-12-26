import { expect, test } from '@playwright/test'

const holdImages = () => {
  let release: (() => void) | undefined
  const pending = new Promise<void>(resolve => {
    release = resolve
  })

  return { pending, release: () => release?.() }
}

const covers = [
  { label: 'project thumbnail', path: '/projects/', frame: '[data-project-card-window]', loading: 'lazy' },
  { label: 'featured article', path: '/es/blog/', frame: '[data-blog-latest-frame]', loading: 'lazy' },
  { label: 'article cover', path: '/blog/postlens-2-is-live/', frame: '[data-post-cover]', loading: 'eager' }
]

for (const cover of covers) {
  test(`a slow ${cover.label} keeps its size and loading priority`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const images = holdImages()

    await page.route('**/*', async route => {
      const request = route.request()

      if (request.resourceType() === 'image' && new URL(request.url()).pathname.startsWith('/_')) await images.pending
      await route.continue()
    })

    const frame = page.locator(cover.frame).first()
    const image = frame.locator('img')
    const dots = frame.locator('[data-cover-skeleton]')

    try {
      await page.goto(cover.path, { waitUntil: 'domcontentloaded' })
      await frame.scrollIntoViewIfNeeded()
      await expect(image).toHaveAttribute('loading', cover.loading)
      if (cover.loading === 'eager') await expect(image).toHaveAttribute('fetchpriority', 'high')
      await expect(dots).toBeVisible()
      await expect(dots).toHaveAttribute('aria-hidden', 'true')
      await expect(dots).toHaveCSS('pointer-events', 'none')
      expect(await dots.evaluate(element => element.getAnimations({ subtree: true }).length)).toBe(0)

      const size = () => frame.evaluate(element => [element.clientWidth, element.clientHeight])
      const pending = await size()

      images.release()
      await expect(dots).toHaveCount(0)
      await expect.poll(() => image.evaluate(img => img instanceof HTMLImageElement && img.naturalWidth > 0)).toBe(true)
      expect(await size()).toEqual(pending)
    } finally {
      images.release()
    }
  })
}

test('a failed result thumbnail clears its dots and leaves the result usable', async ({ page }) => {
  const images = holdImages()

  await page.route('**/search-index.json', route =>
    route.fulfill({
      json: [
        {
          title: 'Lumen',
          path: '/projects/',
          description: 'Library',
          tags: [],
          type: 'project',
          coverUrl: '/slow.webp'
        }
      ]
    })
  )
  await page.route('**/slow.webp', async route => {
    await images.pending
    await route.abort()
  })

  try {
    await page.goto('/?q=lumen', { waitUntil: 'domcontentloaded' })
    const result = page.locator('[data-site-search-result]')
    const dots = result.locator('[data-cover-skeleton]')

    await expect(dots).toBeVisible()
    await expect(page.locator('[data-search-skeleton]')).toHaveCount(0)
    images.release()
    await expect(result.locator('img')).toHaveAttribute('data-site-search-thumb-state', 'error')
    await expect(dots).toHaveCount(0)
    await expect(result).toHaveAttribute('href', '/projects/')
    await expect(page.locator('#site-search-input')).toBeFocused()
  } finally {
    images.release()
  }
})
