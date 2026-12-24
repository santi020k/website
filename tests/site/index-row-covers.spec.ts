import { expect, test } from '@playwright/test'

for (const kind of ['blog', 'portfolio', 'work'] as const) {
  test(`${kind} previews stay outside the active row and still with reduced motion`, async ({ page, hasTouch }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`/${kind}/`)
    await page.evaluate(() => document.fonts.ready)

    const row = page.locator(`[data-${kind}-row]`).first()
    const cover = row.locator(`[data-${kind}-row-thumb]`)

    await page.keyboard.press('Tab')
    await row.evaluate(element => element.scrollIntoView({ block: 'center' }))
    await row.focus()
    await expect(row).toHaveCSS('outline-style', 'solid')
    if (hasTouch) {
      if (kind === 'portfolio') await expect(cover).toHaveCSS('position', 'relative')
      else await expect(cover).toBeHidden()
      return
    }
    await expect(cover).toHaveCSS('opacity', '1')
    const resting = await cover.boundingBox()

    expect(
      await cover.evaluate(element => {
        const preview = element.getBoundingClientRect()
        const link = element.closest('a')?.getBoundingClientRect()

        return (
          link &&
          preview.left >= link.left &&
          preview.right <= link.right &&
          (preview.bottom < link.top || preview.top > link.bottom)
        )
      })
    ).toBe(true)

    await page.keyboard.press('Escape')
    await expect(cover).toHaveCSS('opacity', '0')
    await expect(row).toBeFocused()
    await row.blur()
    await row.hover({ position: { x: 12, y: 12 } })
    await expect(cover).toHaveCSS('opacity', '1')
    expect(await cover.boundingBox()).toEqual(resting)
  })
}

test('the portfolio leaves one gutter before each project name', async ({ page, hasTouch }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/portfolio/')
  const row = page.locator('[data-portfolio-row]').first()
  const spacing = await row.evaluate((element, touch) => {
    const previous = element
      .querySelector(touch ? '[data-portfolio-row-thumb]' : '[data-portfolio-row-index]')
      ?.getBoundingClientRect()
    const title = element.querySelector('h3')?.getBoundingClientRect()

    if (!previous || !title) throw new Error('Missing portfolio column')

    return { actual: title.left - previous.right, gutter: Number.parseFloat(getComputedStyle(element).columnGap) }
  }, hasTouch)

  expect(spacing.actual).toBeCloseTo(spacing.gutter, 0)
})

test('the compact read action keeps enlarged dates in place', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/es/blog/')
  await page.evaluate(async () => {
    document.documentElement.style.fontSize = '200%'
    await document.fonts.ready
  })
  const row = page.locator('[data-blog-row]').first()
  const meta = row.locator('[data-blog-row-meta]')
  const geometry = () => meta.evaluate(element => [element.clientWidth, element.clientHeight])
  const before = await geometry()

  await row.focus()
  await expect(row).toBeFocused()
  expect(await geometry()).toEqual(before)
  expect(await meta.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true)
})

for (const width of [390, 1440]) {
  test(`writing, projects and experience use the same row grid at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: 900 })
    const layout = async (route: string) => {
      await page.goto(route)
      await page.evaluate(() => document.fonts.ready)
      const row = page.locator('[data-index-row]').first()

      return row.evaluate(element => {
        const title = element.querySelector('[data-index-title]')
        const arrow = element.querySelector('[data-index-arrow]')
        const copy = element.querySelector('[data-index-copy]')
        if (!title || !arrow || !copy) throw new Error('Missing index row content')

        return {
          arrowRight: arrow.getBoundingClientRect().right,
          arrowWidth: arrow.getBoundingClientRect().width,
          copyLeft: copy.getBoundingClientRect().left,
          grid: getComputedStyle(element).gridTemplateAreas,
          titleLeft: title.getBoundingClientRect().left,
          titleSize: getComputedStyle(title).fontSize
        }
      })
    }

    const blog = await layout('/blog/')
    expect(blog.arrowWidth).toBeGreaterThan(0)
    expect(await layout('/portfolio/')).toEqual(blog)
    expect(await layout('/work/')).toEqual(blog)
  })
}
