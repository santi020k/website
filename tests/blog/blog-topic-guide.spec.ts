import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations, waitForVisibleAnimations } from '../helpers/accessibility'
import { requireValue } from '../helpers/assertions'
import { placeOnPage } from '../helpers/scroll'
import { highlight } from '../helpers/touch'

for (const theme of ['light', 'dark']) {
  test(`Topic guide gives stable hover and keyboard feedback in ${theme}`, async ({ page, browserName }) => {
    await page.addInitScript(value => {
      localStorage.setItem('theme', value)
    }, theme)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/blog/')
    await page.evaluate(() => document.fonts.ready)
    const guide = page.locator('[data-blog-topic-guide]')
    const filter = guide.getByRole('group', { name: 'Filter by topic' })
    const topic = filter.getByRole('link', { name: /TypeScript/u })
    const count = topic.locator('[data-blog-chip-count]')
    const runningAnimations = () => topic.evaluate(element => element.getAnimations({ subtree: true }).length)
    // The pills rise in turn as the guide scrolls in; measure them once the entrance has settled.
    const untransformed = /^(?:none|matrix\(1, 0, 0, 1, 0, 0\))$/u
    const restingTransform = () => topic.evaluate(element => getComputedStyle(element).transform)
    await guide.scrollIntoViewIfNeeded()
    await expect.poll(restingTransform).toMatch(untransformed)
    const restingPlace = await placeOnPage(topic)
    const resting = await topic.evaluate(element => ({
      background: getComputedStyle(element).backgroundColor,
      shadow: getComputedStyle(element).boxShadow
    }))
    const restingCount = await count.evaluate(element => getComputedStyle(element).color)

    const release = await highlight(topic)
    // The pill's outline darkens from the line to ink; the label and its count stay put.
    await expect(topic).not.toHaveCSS('box-shadow', resting.shadow)
    await expect(count).toHaveCSS('color', restingCount)
    await expect(topic.locator('[data-blog-chip-label]')).toHaveCSS('text-decoration-line', 'none')
    await expect(topic).toHaveCSS('transform', untransformed)
    expect(await placeOnPage(topic)).toEqual(restingPlace)
    await expect.poll(runningAnimations).toBe(0)
    const hoverCount = await count.evaluate(element => getComputedStyle(element).color)
    const hoverAppearance = await topic.evaluate(element => ({
      background: getComputedStyle(element).backgroundColor,
      shadow: getComputedStyle(element).boxShadow
    }))
    const edges = await topic.evaluate(element => {
      const box = element.getBoundingClientRect()
      return [
        { x: box.right - 1, y: box.top + box.height / 2 },
        { x: box.left + box.width / 2, y: box.bottom - 1 }
      ].map(point => document.elementFromPoint(point.x, point.y)?.closest('a') === element)
    })
    expect(edges).toEqual([true, true])
    await expectNoUnexpectedAccessibilityViolations(page)

    await release()
    await guide.locator('[data-topic-guide-heading]').hover()
    // Step back onto the topic from the pill after it, whichever topic the latest posts put there.
    const paths = await filter.locator('a').evaluateAll(links => links.map(link => link.getAttribute('href')))
    await filter
      .locator('a')
      .nth(paths.indexOf('/blog/tags/typescript/') + 1)
      .focus()
    await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Shift+Tab' : 'Shift+Tab')
    await expect(topic).toBeFocused()
    await expect(topic).toHaveCSS('outline-style', 'solid')
    // Keyboard focus adds the ink ring without the pointer's outline change.
    await expect(count).toHaveCSS('color', hoverCount)
    await expect(topic).toHaveCSS('background-color', hoverAppearance.background)
    await expect(topic).toHaveCSS('box-shadow', resting.shadow)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(topic).toHaveCSS('transition-property', 'none')
    await expect(count).toHaveCSS('transition-duration', '0.001s')
    await expect(topic).toHaveCSS('transform', untransformed)
    const selected = filter.getByRole('link', { name: 'All posts', exact: true })
    const selectedSurface = await selected.evaluate(element => getComputedStyle(element).backgroundColor)
    await selected.hover()
    await expect(selected).toHaveCSS('background-color', selectedSurface)
    await expect(selected).toHaveAttribute('aria-current', 'page')
  })

  test(`Topic guide wraps with enlarged text and links to the complete catalog in ${theme}`, async ({ page }) => {
    await page.addInitScript(value => {
      localStorage.setItem('theme', value)
    }, theme)
    await page.goto('/blog/')
    const guide = page.locator('[data-blog-topic-guide]')
    const catalog = guide.getByRole('link', { name: /^All \d+ topics$/u })
    await expect(catalog).toHaveAttribute('href', '/blog/tags/')
    await expect(catalog).not.toHaveAttribute('target', '_blank')
    await expect(guide.locator('[data-blog-chip-label]')).toHaveText([
      'All posts',
      'Gaming',
      'Hardware',
      'Travel',
      'Developer experience',
      'Developer tools',
      'TypeScript',
      'Open source',
      'Astro'
    ])
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 })
      for (const size of ['100%', '200%']) {
        await page.evaluate(value => {
          document.documentElement.style.fontSize = value
        }, size)
        // Each resize can bring more of the guide into view, where its pills rise on a transition.
        await waitForVisibleAnimations(page)
        const geometry = await guide.getByRole('link').evaluateAll(links =>
          links.map(link => {
            const rect = link.getBoundingClientRect()
            return {
              height: rect.height,
              fits: link.scrollWidth <= link.clientWidth + 1 && rect.left >= 0 && rect.right <= innerWidth + 1
            }
          })
        )
        expect(geometry.every(link => link.height >= 44 && link.fits)).toBe(true)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
      }
    }
    await catalog.press('Enter')
    await expect(page).toHaveURL(/\/blog\/tags\/$/u)
  })
}

test.describe('Topic guide without JavaScript', () => {
  test.use({ javaScriptEnabled: false, reducedMotion: 'reduce' })

  test('readable topic links retain their slug destinations and counts', async ({ page }) => {
    await page.goto('/blog/')
    const guide = page.locator('[data-blog-topic-guide]')
    const topic = guide.getByRole('link', { name: /Developer experience/u })
    await expect(topic).toHaveAttribute('href', '/blog/tags/developer-experience/')
    const count = requireValue(await topic.locator('[data-blog-chip-count]').textContent()).trim()
    await topic.press('Enter')
    await expect(page).toHaveURL(/\/blog\/tags\/developer-experience\/$/u)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Developer experience.')
    await expect(page.locator('[data-topic-archive-count] dd').first()).toHaveText(count)
    await expect(guide.getByRole('navigation', { name: 'Related topics' })).toBeVisible()
    await guide.getByRole('link', { name: /^All \d+ topics$/u }).press('Enter')
    await expect(page).toHaveURL(/\/blog\/tags\/$/u)
  })
})
