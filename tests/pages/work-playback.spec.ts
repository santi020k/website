import { expect, type Locator, type Page, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { requireValue } from '../helpers/assertions'
import { restingScrollY } from '../helpers/scroll'

// The replay reads the career forward, from the first role to the current one.
const chronological = [
  'Nebular',
  'Justbit',
  'Datagran',
  'TEDx Medellín',
  'PADS',
  'Optic Power',
  'Void.GG',
  'X Games',
  'Smith Commerce'
]

const replayOf = (page: Page) => page.locator('[data-work-playback]')
const playheadOf = (replay: Locator) =>
  replay.locator('[data-work-playback-board]').evaluate(board => Number(board.style.getPropertyValue('--t')))
const counterOf = (replay: Locator) => replay.locator('[data-work-playback-current]')
const spotlightOf = (replay: Locator) =>
  replay.locator('[data-work-playback-card][data-active] [data-work-playback-company]')

/** Scrolls so `share` of the roles' stretch has passed under the viewport's top. The replay then
 * rests for a quarter of a screen and holds for one more while the toolkit climbs over it. */
const scrubTo = (replay: Locator, share: number) =>
  replay.evaluate((element, value) => {
    const bounds = element.getBoundingClientRect()

    window.scrollTo({ behavior: 'instant', top: bounds.top + scrollY + (bounds.height - innerHeight * 2.25) * value })
  }, share)

for (const theme of ['light', 'dark'] as const) {
  test(`the replay rests on the finished career with reduced motion in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/work/')
    const replay = replayOf(page)

    await expect(replay).toHaveAccessibleName(/^A replay of 9 roles from 2014 to today/u)
    await expect(replay.locator('[data-work-playback-visual]')).toHaveAttribute('aria-hidden', 'true')
    await expect(replay.locator('[data-work-playback-label]')).toHaveText(
      chronological.map(company => new RegExp(`^${company.replace('.', '\\.')}\\b`, 'u'))
    )
    await expect(replay).not.toHaveAttribute('data-mode')
    await expect(counterOf(replay)).toHaveText('09')
    await expect(spotlightOf(replay)).toHaveText('Smith Commerce')
    await expect(replay.locator('[data-work-playback-card]:not([data-active])').first()).toBeHidden()
    expect(await playheadOf(replay)).toBe(1)
    // Nothing on the board takes focus while it is only a picture.
    await expect(replay.locator('[data-work-playback-skip]')).toBeHidden()
    await expect(replay.locator('[data-work-playback-replay]')).toBeHidden()

    await expectNoUnexpectedAccessibilityViolations(page)
  })
}

test('the replay scrubs with the page while the board holds still', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/work/')
  const replay = replayOf(page)
  const board = replay.locator('[data-work-playback-board]')

  await expect(replay).toHaveAttribute('data-mode', 'scrub')
  await scrubTo(replay, 0)
  await expect(counterOf(replay)).toHaveText('01')
  await expect(spotlightOf(replay)).toHaveText('Nebular')
  await expect.poll(() => playheadOf(replay)).toBeLessThan(0.01)

  await scrubTo(replay, 0.55)
  await expect(counterOf(replay)).toHaveText('05')
  await expect.poll(() => playheadOf(replay)).toBeGreaterThan(0.4)
  expect(await playheadOf(replay)).toBeLessThan(0.7)
  // The board is sticky: halfway through the stretch it still fills the viewport.
  const bounds = await board.boundingBox()

  expect(bounds?.y).toBeGreaterThan(0)
  expect((bounds?.y ?? 0) + (bounds?.height ?? 0)).toBeLessThanOrEqual(900)

  await scrubTo(replay, 1)
  await expect(counterOf(replay)).toHaveText('09')
  await expect(spotlightOf(replay)).toHaveText('Smith Commerce')
  await expect.poll(() => playheadOf(replay)).toBe(1)
})

test('the toolkit climbs over the finished replay', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/work/')
  const replay = replayOf(page)
  const topOf = (selector: string) =>
    page.locator(selector).evaluate(element => Math.round(element.getBoundingClientRect().top))

  await expect(replay).toHaveAttribute('data-mode', 'scrub')
  // The last role finishes in full view, before the sheet arrives.
  await scrubTo(replay, 1)
  await expect.poll(() => playheadOf(replay)).toBe(1)
  expect(await topOf('[data-work-sheet]')).toBeGreaterThanOrEqual(900)

  // Halfway up, the sheet covers the replay, which has not moved.
  await page.evaluate(() => window.scrollBy({ behavior: 'instant', top: innerHeight * 0.75 }))
  await expect.poll(() => topOf('[data-work-sheet]')).toBeLessThan(500)
  expect(await topOf('[data-work-playback-sticky]')).toBe(0)
  await expect(spotlightOf(replay)).toHaveText('Smith Commerce')
})

test('the rows come before the replay, which starts where they end', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/work/')
  const replay = replayOf(page)

  await expect(replay).toHaveAttribute('data-mode', 'scrub')
  // A visitor reaches the first role within two screens, without passing the replay.
  const firstRow = await page
    .locator('[data-work-row]')
    .first()
    .evaluate(row => row.getBoundingClientRect().top + scrollY)

  expect(firstRow).toBeLessThan(900 * 2)
  const lastRow = page.locator('[data-work-row]').last()
  const lastRowEnd = await lastRow.evaluate(row => row.getBoundingClientRect().bottom)

  expect(lastRowEnd).toBeLessThan(await replay.evaluate(element => element.getBoundingClientRect().top))
  await expect(lastRow.locator('[data-work-row-title]')).toHaveText('Nebular')
  await expect(spotlightOf(replay)).toHaveText('Nebular')
})

test('the skip link moves past the replay to the toolkit', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/work/')
  const replay = replayOf(page)
  const skip = replay.getByRole('link', { name: 'Skip to the toolkit' })

  await expect(replay).toHaveAttribute('data-mode', 'scrub')
  await scrubTo(replay, 0.1)
  await expect(skip).toBeVisible()
  await skip.click()
  await expect(page).toHaveURL(/#toolkit$/u)
  await expect(page.locator('#tools-heading')).toBeInViewport()
})

test('Back returns to the same place below the replay', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/work/')
  await expect(replayOf(page)).toHaveAttribute('data-mode', 'scrub')
  const resume = page.locator('main a[data-work-destination="resume"]')

  await resume.evaluate(link => {
    link.scrollIntoView({ behavior: 'instant', block: 'center' })
  })
  const before = await restingScrollY(page)

  expect(before).toBeGreaterThan(5000)
  // Press the row where it is: `click()` can scroll the page first.
  const row = requireValue(await resume.boundingBox())
  await page.mouse.click(row.x + row.width / 2, row.y + row.height / 2)
  await expect(page).toHaveURL('/resume/')
  await page.goBack()
  await expect(page).toHaveURL('/work/')
  await expect(replayOf(page)).toHaveAttribute('data-mode', 'scrub')
  expect(Math.abs((await restingScrollY(page)) - before)).toBeLessThanOrEqual(2)
})

test('the finished chart fills the reserved space when the replay script fails to load', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.route(/\/_astro\/WorkPlayback\.[^/]+\.js$/u, route => route.abort())
  const blocked = page.waitForEvent('requestfailed', request => request.url().includes('/_astro/WorkPlayback.'))
  await page.goto('/work/')
  await blocked
  const replay = replayOf(page)

  await scrubTo(replay, 0.5)
  await expect(replay).not.toHaveAttribute('data-mode')
  await expect(spotlightOf(replay)).toBeInViewport({ ratio: 1 })
  expect(
    await replay.locator('[data-work-playback-sticky]').evaluate(board => Math.round(board.getBoundingClientRect().top))
  ).toBe(0)
})

test('phones play the replay once in view and can play it again', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/work/')
  const replay = replayOf(page)

  await expect(replay).toHaveAttribute('data-mode', 'autoplay')
  // Waiting below the fold, the board starts from the first role.
  await expect(counterOf(replay)).toHaveText('01')

  await replay.scrollIntoViewIfNeeded()
  await expect(counterOf(replay)).toHaveText('09', { timeout: 8000 })
  await expect.poll(() => playheadOf(replay)).toBe(1)

  await replay.getByRole('button', { name: 'Replay the timeline' }).click()
  await expect(counterOf(replay)).not.toHaveText('09')
  await expect(counterOf(replay)).toHaveText('09', { timeout: 8000 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test('the Spanish replay speaks Spanish', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/es/work/')
  const replay = replayOf(page)

  await expect(replay).toHaveAccessibleName(/^Un recorrido por 9 roles desde 2014 hasta hoy/u)
  await expect(replay.locator('[data-work-playback-today]')).toHaveText('Hoy')
  await expect(replay.locator('[data-work-playback-card][data-active] [data-work-playback-span]')).toContainText(
    /Actualidad.*(año|mes)/u
  )
  await expect(replay.locator('[data-work-playback-skip]')).toHaveAttribute('href', '#toolkit')
})

for (const width of [320, 768]) {
  test(`the replay fits at ${width}px with 200% text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/work/')
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = '200%'
      await document.fonts.ready
    })

    const board = replayOf(page).locator('[data-work-playback-board]')
    const overflow = await board.evaluate(element => {
      const bounds = element.getBoundingClientRect()

      return [...element.querySelectorAll<HTMLElement>('[data-work-playback-card][data-active] *')]
        .filter(child => {
          const box = child.getBoundingClientRect()

          return box.width > 0 && (box.left < bounds.left - 1 || box.right > bounds.right + 1)
        })
        .map(child => child.textContent)
    })

    expect(overflow).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}
