import { expect, test } from '@playwright/test'

const details = [
  {
    route: '/blog/responsive-design-standards-that-scale-across-components/',
    title: 'Responsive Design Standards That Scale Across Components',
    summary: 'Responsive work gets easier',
    collection: '/blog/',
    destination: '/about/'
  },
  {
    route: '/portfolio/lumen-ui/',
    title: 'Lumen UI.',
    summary: 'shared design foundations',
    collection: '/projects/',
    destination: 'https://lumen.santi020k.com/'
  },
  {
    route: '/portfolio/smith-commerce/',
    title: 'Smith Commerce.',
    summary: 'Built commerce experiences',
    collection: '/work/',
    destination: 'https://www.marcone.com/'
  }
]

test.use({ reducedMotion: 'reduce' })

for (const { route, title, summary, collection, destination } of details) {
  for (const width of [320, 390, 1024, 1440, 1600]) {
    const textSize = width === 320 ? '200%' : '100%'
    test(`detail opening on ${route} at ${width}px with ${textSize} text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(route)
      const stage = page.locator('[data-detail-stage]')

      await expect(stage.getByRole('heading', { level: 1 })).toHaveAccessibleName(title)
      await expect(stage.locator('[data-mono-stage-intro]')).toContainText(summary)
      await expect(stage.locator(`a[href="${collection}"]`)).toBeVisible()
      await expect(stage.locator(`a[href="${destination}"]`)).toBeVisible()

      await page.evaluate(async size => {
        document.documentElement.style.fontSize = size
        await document.fonts.ready
      }, textSize)
      const layout = await stage.evaluate((element, parent) => {
        const parts = [...element.querySelectorAll(`h1, [data-mono-stage-intro], a[href="${parent}"]`)]
        const boxes = parts.map(part => part.getBoundingClientRect())
        const clipped =
          boxes.some(box => box.left < -1 || box.right > innerWidth + 1) ||
          parts.some(part => part.scrollWidth > part.clientWidth + 1)
        const overlap = boxes.some((a, i) =>
          boxes.slice(i + 1).some(b => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)
        )

        return { clipped, overlap, overflow: document.documentElement.scrollWidth > innerWidth }
      }, collection)

      expect(layout).toEqual({ clipped: false, overlap: false, overflow: false })
    })
  }
}

for (const [slug, screens] of [
  ['aaronmgz', ['desktop', 'phone']],
  ['auth', ['desktop', 'phone']],
  ['between-contractions', ['desktop', 'phone']],
  ['commitprompt', ['desktop', 'phone']],
  ['coolstead', ['desktop', 'phone']],
  ['dep-beacon', ['desktop', 'phone']],
  ['doppel', ['desktop', 'phone']],
  ['el-culto', ['desktop', 'phone']],
  ['lumen-ui', ['desktop', 'phone']],
  ['og', ['desktop', 'phone']],
  ['pawl', ['desktop', 'phone']],
  ['postlens', ['desktop', 'phone']],
  ['quality', ['desktop', 'phone']],
  ['roadscore', ['desktop', 'phone']],
  ['stickers', ['desktop', 'phone']],
  ['tilde', ['desktop', 'phone']],
  ['vdiff', ['desktop', 'phone']]
] as const) {
  for (const width of [320, 1440]) {
    test(`case study uses the available product screens on ${slug} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 720 })
      await page.goto(`/es/portfolio/${slug}/`)
      const stage = page.locator('[data-case-stage]')
      const mark = stage.locator('[data-case-mark]')
      const cover = page.locator('[data-case-cover]')

      await expect(mark).toBeVisible()
      await expect(mark).toHaveAttribute('alt', '')
      await expect(cover).toHaveCount(1)
      await expect(cover.locator('img')).toHaveCount(screens.length)
      await expect(page.locator('[data-case-sheet]')).toBeVisible()

      await Promise.all(
        screens.map(async (type, index) => {
          const image = cover.locator('img').nth(index)
          await expect(image).toHaveAttribute('data-case-screen', type)
          await expect(image).toHaveAttribute('alt', /\S/u)
          await expect(image).toHaveAttribute('loading', index === 0 ? 'eager' : 'lazy')
          await expect(image).toHaveAttribute('fetchpriority', index === 0 ? 'high' : 'low')
          await expect(image).toHaveAttribute('srcset', /\.webp \d+w/u)
          await expect(image).toHaveAttribute('sizes', /\S/u)
        })
      )
      await cover.scrollIntoViewIfNeeded()
      const fits = await cover.evaluate(async element => {
        const images = [...element.querySelectorAll('img')]
        await Promise.all(images.map(image => image.decode()))
        const opening = document.querySelector('[data-case-stage]')?.getBoundingClientRect()
        const sheet = document.querySelector('[data-case-sheet]')?.getBoundingClientRect()
        return images.every(image => {
          const box = image.getBoundingClientRect()
          return (
            opening &&
            sheet &&
            box.width > 0 &&
            box.left >= 0 &&
            box.right <= innerWidth &&
            box.top >= opening.bottom &&
            box.bottom <= sheet.top
          )
        })
      })

      expect(fits).toBe(true)
    })
  }
}

for (const slug of ['datagran', 'justbit', 'nebular', 'optic-power', 'react-js-colombia', 'tedx-medellin']) {
  for (const [prefix, width] of [
    ['/es', 320],
    ['', 1440]
  ] as const) {
    test(`case study uses its own full-width illustration on ${slug} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`${prefix}/portfolio/${slug}/`)
      const mark = page.locator('[data-case-stage][data-mono-stage-hang] [data-case-mark]')
      const cover = page.locator('[data-case-cover="illustration"][data-mono-cover-band]')
      const image = cover.locator('[data-mono-cover-media] img')

      await expect(mark).toBeVisible()
      await expect(mark).toHaveAttribute('alt', '')
      await expect(page.locator('[data-case-sheet][data-mono-cover-sheet]')).toBeVisible()
      await expect(cover.locator('img')).toHaveCount(1)
      await expect(image).toHaveAttribute('alt', /\S/u)
      await expect(image).toHaveAttribute('loading', 'eager')
      await expect(image).toHaveAttribute('fetchpriority', 'high')
      await expect(image).toHaveAttribute('srcset', /\.webp \d+w/u)
      await expect(image).toHaveAttribute('sizes', /\S/u)

      const layout = await image.evaluate(async element => {
        if (!(element instanceof HTMLImageElement)) throw new TypeError('Expected a case study illustration')
        await element.decode()
        const box = element.getBoundingClientRect()
        return {
          source: new URL(element.currentSrc).pathname,
          fullWidth: box.height > 0 && box.left <= 1 && box.right >= document.documentElement.clientWidth - 1,
          overflow: document.documentElement.scrollWidth > innerWidth
        }
      })
      expect(layout.source).toContain(`/${slug}.`)
      expect(layout.fullWidth).toBe(true)
      expect(layout.overflow).toBe(false)
    })
  }
}
