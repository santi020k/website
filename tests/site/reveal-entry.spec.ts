import { expect, type Locator, type Page, test } from '@playwright/test'

// v6 reveals lists with Lumen's RevealGroup at its default 0.15 threshold. A list taller than the
// viewport reveals once its visible part fills 15% of the viewport, so rows already in view never
// wait for 15% of the whole list.
const sliverShare = 0.15

const openWithTextSize = async (page: Page, route: string, textSize: number) => {
  await page.addInitScript(size => {
    const apply = () => {
      const root = document.querySelector('html')

      if (!root) return false
      root.style.fontSize = `${size}%`
      return true
    }

    if (!apply()) {
      const observer = new MutationObserver(() => {
        if (apply()) observer.disconnect()
      })

      observer.observe(document, { childList: true })
    }
  }, textSize)
  await page.goto(route)
  await page.evaluate(() => document.fonts.ready)
}

// The client-work index, staggered by Lumen and still waiting below the fold.
const pendingProjectsGroup = async (page: Page) => {
  const group = page.locator('#selected-work [data-portfolio-rows][data-ui-reveal-group]')

  await expect(group).toHaveAttribute('data-ui-reveal-threshold', '0.15')
  await expect(group).toHaveAttribute('data-ui-scroll-reveal-bound', 'true')
  await expect(
    group.locator(':scope > *').first(),
    'Motion must hide unrevealed rows, or the reveal assertions prove nothing'
  ).toHaveCSS('opacity', '0')
  // Let Lumen settle while the group is still below the viewport.
  await page.evaluate(
    () =>
      new Promise<void>(resolve => {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            resolve()
          })
        )
      })
  )
  expect(
    await group.evaluate(element => element.getBoundingClientRect().top > innerHeight),
    'The group must start below the viewport'
  ).toBe(true)
  // Every row waits for the group to enter, not only the first.
  await expect(group.locator(':scope > *').last()).toHaveCSS('opacity', '0')
  return group
}

const visibleShare = (group: Locator) =>
  group.evaluate(element => {
    const rect = element.getBoundingClientRect()
    const visible = Math.max(0, Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0))

    return { height: rect.height, ratio: visible / rect.height, viewport: innerHeight }
  })

// Lumen animates with CSS transitions; read the paint once every row settles.
const paintedOpacities = (group: Locator) =>
  group.evaluate(element => [...element.children].map(child => getComputedStyle(child).opacity))

const expectPainted = async (group: Locator) => {
  const unpainted = async () => (await paintedOpacities(group)).filter(opacity => opacity !== '1')

  expect((await paintedOpacities(group)).length).toBeGreaterThan(0)
  await expect.poll(unpainted, { message: 'Every row must be painted, not just have a box' }).toEqual([])
}

test.describe('Reveal groups on viewport entry', () => {
  test.use({ reducedMotion: 'no-preference' })

  test.describe('at 390px and 200% text', () => {
    test.use({ viewport: { width: 390, height: 844 } })

    test('a group too tall to be wholly in view reveals after a jump to its last card', async ({ page }) => {
      await openWithTextSize(page, '/portfolio/', 200)
      const group = await pendingProjectsGroup(page)
      const { height, viewport } = await visibleShare(group)

      expect(height, 'The group must be too tall to ever be wholly in view').toBeGreaterThan(viewport)

      const card = group.locator(':scope > li').last()

      await card.scrollIntoViewIfNeeded()
      await expectPainted(group)

      const caseStudy = card.locator('a[data-portfolio-row]')

      await expect(caseStudy).toHaveAttribute('href', /^\/portfolio\/[^/]+\/$/u)

      await expect(card.getByRole('link')).toHaveCount(1)
      await page.keyboard.press('Tab')
      await caseStudy.focus()
      await expect(caseStudy).toBeFocused()
      const hidden = await caseStudy.evaluate(element => {
        const ancestors: string[] = []

        for (let node: Element | null = element; node; node = node.parentElement) {
          const style = getComputedStyle(node)
          const transparent = Number(style.opacity) === 0 || style.visibility !== 'visible'

          if (transparent || node.hasAttribute('inert') || node.getAttribute('aria-hidden') === 'true') {
            ancestors.push(node.tagName.toLowerCase())
          }
        }
        return ancestors
      })

      expect(hidden, 'The focused link must not sit inside a transparent or hidden ancestor').toEqual([])
    })
  })

  test.describe('at 1440px and 100% text', () => {
    // A short desktop viewport keeps the nine-row index well taller than the viewport, so 15% of
    // the viewport and 15% of the list are far enough apart to tell which one starts the reveal.
    test.use({ viewport: { width: 1440, height: 600 } })

    test('a tall group reveals once it fills a fifth of the viewport', async ({ page }) => {
      await openWithTextSize(page, '/portfolio/', 100)
      const group = await pendingProjectsGroup(page)

      await group.evaluate(element => {
        const top = element.getBoundingClientRect().top + scrollY

        // Bring the group's top into the lowest fifth of the viewport: past 15% of the viewport,
        // but far less than 15% of the whole group.
        scrollTo({ top: top - Math.round(innerHeight * 0.8), behavior: 'instant' })
      })
      await expectPainted(group)

      const { ratio } = await visibleShare(group)

      expect(ratio, 'Only a sliver of the group may be visible').toBeGreaterThan(0)
      expect(ratio).toBeLessThan(sliverShare)
    })
  })
})
