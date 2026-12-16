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
  ['/es/projects/', 800, 640, '200%'],
  ['/es/projects/', 390, 844, '100%'],
  ['/projects/', 820, 1180, '100%'],
  ['/projects/', 1024, 768, '100%'],
  ['/es/projects/', 1280, 720, '100%'],
  ['/projects/', 1440, 900, '200%'],
  ['/projects/', 2560, 1440, '100%']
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
        const name = item.querySelector('[data-project-card-name]')?.getBoundingClientRect()
        const copy = item.querySelector('[data-project-card-copy]')
        const bounds = copy?.getBoundingClientRect()
        const media = item.querySelector('[data-project-card-media]')?.getBoundingClientRect()
        const style = getComputedStyle(item)

        // The name, the copy, and the product follow one another, and a sticky card fits below
        // the bar so the next card cannot cover its copy.
        if (
          name &&
          copy &&
          bounds &&
          media &&
          name.right <= frame.right + 1 &&
          bounds.top >= name.bottom - 1 &&
          (media.left >= bounds.right - 1 || media.top >= bounds.bottom - 1) &&
          media.height > 80 &&
          bounds.bottom <= frame.bottom + 1 &&
          copy.scrollWidth <= copy.clientWidth + 1 &&
          (style.position !== 'sticky' || frame.height + Number.parseFloat(style.top) <= innerHeight + 1)
        )
          return []

        return [item.querySelector('a')?.getAttribute('href')]
      })
    )

    expect(clipped).toEqual([])
  })
}

// Each poster pairs the website with a phone. Beside the window, the phone covers no more of it
// than a site's own margin, so the headline in the capture stays whole.
for (const { width, height } of [
  { width: 390, height: 844 },
  { width: 820, height: 1180 },
  { width: 1440, height: 900 },
  { width: 1600, height: 1300 }
]) {
  test(`every poster shows a website and a phone at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/projects/')
    const cards = page.locator('[data-project-stack-item]')
    const scenes = await cards.evaluateAll(items =>
      items.map(item => {
        const screen = item.querySelector('[data-project-card-window]')?.getBoundingClientRect()
        const phone = item.querySelector('[data-project-card-phone]')?.getBoundingClientRect()
        const card = item.getBoundingClientRect()

        return {
          covered: screen && phone ? (screen.right - phone.left) / screen.width : 1,
          whole: Boolean(screen && phone && screen.bottom <= card.bottom && phone.bottom <= card.bottom)
        }
      })
    )

    expect(scenes.length).toBeGreaterThan(1)
    expect(scenes.filter(scene => !scene.whole)).toEqual([])
    expect(Math.max(...scenes.map(scene => scene.covered))).toBeLessThan(width < 640 ? 0.3 : 0.06)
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

// By the end of a chapter every project is on one screen: the last poster open, and the ones
// before it as tabs that still show their name.
for (const { route, width, height } of [
  { route: '/projects/', width: 1440, height: 900 },
  { route: '/es/projects/', width: 1280, height: 720 },
  { route: '/es/projects/', width: 390, height: 844 }
]) {
  test(`covered posters fold into named tabs on ${route} at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto(route)
    // Browsers without scroll-driven animations cover each poster whole instead.
    const folds = await page.evaluate(() => CSS.supports('animation-timeline: view()'))
    const stack = page.locator('[data-project-stack]').first()

    await stack.evaluate(list => {
      scrollTo({ top: list.getBoundingClientRect().bottom + scrollY - innerHeight + 24, behavior: 'instant' })
    })

    const hidden = () =>
      stack.evaluate(list =>
        [...list.children].flatMap((item, index, items) => {
          const name = item.querySelector('[data-project-card-name]')
          const box = name?.getBoundingClientRect()
          const next = items[index + 1]?.getBoundingClientRect().top ?? innerHeight
          const top = item.getBoundingClientRect().top

          return box && box.top >= top - 1 && box.bottom <= next + 1 ? [] : [index]
        })
      )

    const covered = folds
      ? []
      : Array.from({ length: (await stack.locator(':scope > li').count()) - 1 }, (_, index) => index)

    await expect.poll(hidden).toEqual(covered)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}
