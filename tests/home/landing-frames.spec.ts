import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

// /work/ opens on the full-bleed Monochrome stage instead (tests/pages/work-stage.spec.ts).
// In v6 each landing opens on the shared MonoStage, which runs under the transparent bar.
const routes = ['/about/', '/projects/', '/blog/']
const stage = '[data-mono-stage]'
const viewports = [
  { width: 320, fontSize: 16 },
  { width: 375, fontSize: 16 },
  { width: 768, fontSize: 16 },
  { width: 1440, fontSize: 16 },
  { width: 320, fontSize: 20 },
  { width: 768, fontSize: 20 }
]

for (const route of routes) {
  for (const theme of ['light', 'dark']) {
    for (const { width, fontSize } of viewports) {
      const prepareFrame = async (page: Page) => {
        await page.setViewportSize({ width, height: 900 })
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.addInitScript(value => {
          localStorage.setItem('theme', value)
        }, theme)
        await page.goto(route)
        await page.evaluate(async size => {
          document.documentElement.style.fontSize = `${size}px`
          await document.fonts.ready
          await new Promise<void>(resolve => {
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                resolve()
              })
            )
          })
        }, fontSize)

        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
        await expect(page.locator('[data-header-shell]')).toHaveAttribute('data-header-frame', '')

        const geometry = await page
          .locator(stage)
          .first()
          .evaluate(frame => {
            const header = document.querySelector('[data-header-shell]')
            const heading = frame.querySelector('h1')
            const portrait = frame.querySelector('[data-about-stage-portrait]')

            if (!header || !heading) throw new Error('Missing landing header or heading')

            const bounds = (element: Element) => {
              const { bottom, height, left, right, top } = element.getBoundingClientRect()

              return { bottom, height, left, right, top }
            }

            return {
              header: bounds(header),
              frame: bounds(frame),
              heading: bounds(heading),
              portrait: portrait ? bounds(portrait) : null,
              overflows: frame.scrollWidth > frame.clientWidth || heading.scrollWidth > heading.clientWidth,
              // The scene's cards are a picture of the page, outside the tab order.
              controls: [...frame.querySelectorAll('a, button')]
                .filter(control => !control.closest('[data-stage-fan]'))
                .map(bounds)
            }
          })

        return geometry
      }

      test(`${route} opens its stage under the studio bar at ${width}px with ${fontSize}px text in ${theme}`, async ({
        page
      }) => {
        const geometry = await prepareFrame(page)

        // The stage starts at the top of the page behind the transparent bar and reaches past
        // its gutters, while the title clears the bar.
        expect(Math.abs(geometry.frame.top)).toBeLessThanOrEqual(1)
        expect(geometry.heading.top).toBeGreaterThanOrEqual(geometry.header.bottom)
        expect(geometry.frame.left).toBeLessThanOrEqual(geometry.header.left)
        expect(geometry.frame.right).toBeGreaterThanOrEqual(geometry.header.right)
        expect(geometry.overflows).toBe(false)

        for (const control of geometry.controls) {
          expect(control.left).toBeGreaterThanOrEqual(geometry.frame.left)
          expect(control.right).toBeLessThanOrEqual(geometry.frame.right)
          expect(control.height).toBeGreaterThanOrEqual(44)
        }
      })

      if (route === '/about/' && width <= 768) {
        // The title leads; the portrait introduces Santiago in the facts under it at every width.
        test(`about portrait stays clear of the title at ${width}px with ${fontSize}px text in ${theme}`, async ({
          page
        }) => {
          const geometry = await prepareFrame(page)
          expect(geometry.portrait?.top).toBeGreaterThanOrEqual(geometry.heading.bottom)
        })
      }

      if (width === 375) {
        test(`${route} frame is accessible in ${theme}`, async ({ page }) => {
          await prepareFrame(page)
          expect((await new AxeBuilder({ page }).include(stage).analyze()).violations).toEqual([])
        })
      }
    }
  }
}

for (const width of [375, 1440]) {
  test(`page transitions restore the frame and scrolled dock at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/about/')
    await page.getByRole('main').getByRole('link', { name: 'View resume', exact: true }).click()
    await expect(page).toHaveURL('/resume/')
    // The résumé is a reading page: no studio measure, guides, or shared stage.
    await expect(page.locator('body')).not.toHaveAttribute('data-studio')
    await expect(page.locator('[data-mono-stage]')).toHaveCount(0)
    await page.goBack()
    await expect(page.locator('body')).toHaveAttribute('data-studio', '')
    await expect(page.locator('[data-header-shell]')).toHaveAttribute('data-header-frame', '')
    await page.evaluate(async () => {
      // Base.astro restores the history position once the outgoing snapshot is released.
      await document.activeViewTransition?.finished
      window.scrollTo(0, 500)
    })
    await expect(page.locator('[data-header-shell]')).toHaveAttribute('data-scrolled', 'true')
    expect(await page.locator('[data-header-shell]').evaluate(el => getComputedStyle(el, '::before').opacity)).toBe('1')
    await page.evaluate(() => {
      window.scrollTo(0, 0)
    })
    await expect(page.locator('[data-header-shell]')).toHaveAttribute('data-scrolled', 'false')
    expect(await page.locator('[data-header-shell]').evaluate(el => getComputedStyle(el, '::before').opacity)).toBe('0')
  })
}

// Reading and utility pages keep the 96rem reading bar: no studio measure and no guides.
for (const route of ['/travel/', '/resume/', '/privacy/']) {
  test(`${route} keeps the quieter dock`, async ({ page }) => {
    await page.goto(route)
    await expect(page.locator('body')).not.toHaveAttribute('data-studio')
    await expect(page.locator('site-guides')).toHaveCount(0)
  })
}

// Collection landings, including their archive pages and the topic index, are studio pages.
for (const route of ['/blog/2/', '/blog/tags/']) {
  test(`${route} opens as a studio page`, async ({ page }) => {
    await page.goto(route)
    await expect(page.locator('body')).toHaveAttribute('data-studio', '')
    await expect(page.locator('[data-mono-stage]')).toHaveCount(1)
  })
}
