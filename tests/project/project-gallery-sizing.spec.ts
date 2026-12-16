import type { Locator } from '@playwright/test'
import { expect, test } from '@playwright/test'

type Layout = 'beside' | 'overlay' | 'stacked'

interface GalleryRoute {
  card: string
  copy: string
  image: string
  // How the copy meets the cover at each probed size.
  layouts: Record<'375' | '767' | '900', Layout>
  // The cover's rendered ratio wherever it keeps its own frame (not the narrow portrait cards).
  ratio: number
  route: string
}

const galleryRoutes: GalleryRoute[] = [
  {
    // Technology archives list their case studies as related-work rows with a 16:10 frame.
    card: '[data-technology-project]',
    copy: '[data-technology-project-main]',
    image: '[data-technology-project-frame] img',
    layouts: { 375: 'stacked', 767: 'beside', 900: 'stacked' },
    ratio: 16 / 10,
    route: '/technologies/react-js/'
  },
  {
    // /projects/ stacks full-width 16:9 covers; narrow cards stand portrait with the copy below.
    card: '[data-project-card]',
    copy: '[data-project-card-foot]',
    image: '[data-project-card-media] img',
    layouts: { 375: 'stacked', 767: 'overlay', 900: 'stacked' },
    ratio: 16 / 9,
    route: '/projects/'
  }
]

const getVisibleBounds = async (locator: Locator) => {
  await expect(locator).toBeVisible()
  return locator.evaluate(element => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return { x, y, width, height }
  })
}

for (const [route, width, height, size] of [
  ['/es/projects/', 320, 640, '200%'],
  ['/projects/', 568, 320, '100%'],
  ['/es/projects/', 800, 640, '200%']
] as const) {
  test(`project captions fit on ${route} at ${width}×${height} with ${size} text`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(route)
    const cards = page.locator('[data-project-stack-item]')

    expect(await cards.count()).toBeGreaterThan(1)
    await page.evaluate(async fontSize => {
      document.documentElement.style.fontSize = fontSize
      await document.fonts.ready
    }, size)
    const clipped = await cards.evaluateAll(items =>
      items.flatMap(item => {
        const frame = item.getBoundingClientRect()
        const image = item.querySelector('img')?.getBoundingClientRect()
        const foot = item.querySelector('[data-project-card-foot]')
        const bounds = foot?.getBoundingClientRect()
        const style = getComputedStyle(item)

        // Sticky cards must fit below the bar so the following card cannot cover their copy.
        if (
          image &&
          foot &&
          bounds &&
          bounds.top >= image.top + image.height * 0.72 - 1 &&
          bounds.bottom <= frame.bottom + 1 &&
          foot.scrollWidth <= foot.clientWidth + 1 &&
          (style.position !== 'sticky' || frame.height + Number.parseFloat(style.top) <= innerHeight + 1)
        )
          return []

        return [item.querySelector('a')?.getAttribute('href')]
      })
    )

    expect(clipped).toEqual([])
  })
}

for (const gallery of galleryRoutes) {
  for (const { width, fontSize } of [
    { width: 375, fontSize: '100%' },
    { width: 767, fontSize: '100%' },
    { width: 900, fontSize: '200%' }
  ] as const) {
    test(`project images fill their cards on ${gallery.route} at ${width}px with ${fontSize} text`, async ({
      page
    }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(gallery.route)
      await page.evaluate(size => {
        document.documentElement.style.fontSize = size
      }, fontSize)

      const layout = gallery.layouts[width]
      const cards = page.locator(gallery.card)

      expect(await cards.count()).toBeGreaterThan(1)
      for (const card of await cards.all()) {
        await card.scrollIntoViewIfNeeded()
        const cardBox = await getVisibleBounds(card)
        const imageBox = await getVisibleBounds(card.locator(gallery.image))
        const copyBox = await getVisibleBounds(card.locator(gallery.copy))
        const imageBottom = imageBox.y + imageBox.height
        const spansCard = Math.abs(imageBox.width - cardBox.width) < 1

        expect(imageBox.x).toBeCloseTo(cardBox.x, 0)
        expect(layout === 'beside' ? imageBox.width < cardBox.width / 2 : spansCard).toBe(true)
        expect(
          layout === 'beside' ? copyBox.x >= imageBox.x + imageBox.width : Math.abs(copyBox.x - cardBox.x) < 1
        ).toBe(true)
        expect(copyBox.x + copyBox.width).toBeLessThanOrEqual(cardBox.x + cardBox.width + 1)
        if (layout === 'stacked') {
          // Portrait covers fade out over their last 28% (projects.css), so the copy may rise
          // into the fade but never over the opaque artwork.
          expect(copyBox.y).toBeGreaterThanOrEqual(imageBox.y + imageBox.height * 0.72 - 0.02)
        } else {
          expect(imageBox.width / imageBox.height).toBeCloseTo(gallery.ratio, 2)
        }
        expect(
          layout === 'overlay'
            ? Math.abs(copyBox.y + copyBox.height - imageBottom) < 1
            : copyBox.y < cardBox.y + cardBox.height
        ).toBe(true)
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    })
  }

  test(`featured project keeps its horizontal composition on ${gallery.route} at desktop widths`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(gallery.route)

    const card = page.locator(gallery.card).first()

    await card.scrollIntoViewIfNeeded()
    const imageBox = await getVisibleBounds(card.locator(gallery.image))
    const copyBox = await getVisibleBounds(card.locator(gallery.copy))
    // Rows set the copy beside the cover; stacked covers carry it across the cover's foot.
    const copyBeside = copyBox.x > imageBox.x + imageBox.width
    const copyAcrossFoot = Math.abs(copyBox.x - imageBox.x) < 1

    expect(imageBox.width / imageBox.height).toBeCloseTo(gallery.ratio, 2)
    expect(gallery.layouts[767] === 'beside' ? copyBeside : copyAcrossFoot).toBe(true)
    expect(copyBox.y).toBeLessThan(imageBox.y + imageBox.height)
  })
}
