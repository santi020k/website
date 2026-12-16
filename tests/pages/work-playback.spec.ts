import { expect, type Locator, type Page, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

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

/** Scrolls so `share` of the replay's scroll stretch has passed under the viewport's top. */
const scrubTo = (replay: Locator, share: number) =>
  replay.evaluate((element, value) => {
    const bounds = element.getBoundingClientRect()

    window.scrollTo({ behavior: 'instant', top: bounds.top + scrollY + (bounds.height - innerHeight) * value })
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

test('the skip link moves past the replay to the rows', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/work/')
  const replay = replayOf(page)
  const skip = replay.getByRole('link', { name: 'Skip to the list' })

  await expect(replay).toHaveAttribute('data-mode', 'scrub')
  await scrubTo(replay, 0.1)
  await expect(skip).toBeVisible()
  await skip.click()
  await expect(page).toHaveURL(/#experience-list$/u)
  await expect(page.locator('[data-work-row]').first()).toBeInViewport()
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
  await expect(replay.locator('[data-work-playback-skip]')).toHaveAttribute('href', '#experience-list')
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
