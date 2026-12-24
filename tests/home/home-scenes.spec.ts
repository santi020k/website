import { expect, type Locator, type Page, test } from '@playwright/test'

// The two scroll scenes on home: the client work shelf (MonoWork.astro) and the builds flight
// (MonoBuilds.astro). Both run on CSS view timelines; browsers without them get the plain grid.
const scenes = [
  { name: 'work shelf', track: '[data-mono-shelf-track]', list: '[data-mono-shelf]', stops: [0, 0.32, 0.6, 1] },
  { name: 'builds flight', track: '[data-mono-flight-track]', list: '[data-mono-grid]', stops: [0.3, 0.48, 0.68, 1] }
] as const

const supportsTimelines = (page: Page) => page.evaluate(() => CSS.supports('animation-timeline: view()'))

const scrollThrough = (track: Locator, progress: number) =>
  track.evaluate((element, share) => {
    const bounds = element.getBoundingClientRect()

    window.scrollTo({
      behavior: 'instant',
      top: bounds.top + window.scrollY + (bounds.height - window.innerHeight) * share
    })
  }, progress)

/** The showcase card under the middle of the screen, where a reader would press. */
const cardAtCentre = (page: Page) =>
  page.evaluate(
    () =>
      document
        .elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)
        ?.closest('[data-showcase-row] a')
        ?.getAttribute('href') ?? null
  )

for (const { list, name, stops, track: trackSelector } of scenes) {
  for (const [width, height] of [
    [1440, 900],
    [768, 820],
    [390, 844]
  ] as const) {
    test.describe(`the ${name} at ${width}px`, () => {
      test.use({ reducedMotion: 'no-preference', viewport: { width, height } })

      for (const [index, stop] of stops.entries()) {
        test(`brings card ${index + 1} to the middle`, async ({ page }) => {
          await page.goto('/')
          const track = page.locator(trackSelector)
          const cards = track.locator('[data-showcase-row] a')
          const card = cards.nth(index)

          await expect(cards).toHaveCount(stops.length)
          if (name === 'builds flight') {
            // A cover crop can hide part of the screenshot even when the whole link fits.
            const heightErrors = await card.locator('[data-mono-flight-media] img').evaluateAll(images =>
              images.map(image => {
                const bounds = image.getBoundingClientRect()
                const ratio = Number(image.getAttribute('height')) / Number(image.getAttribute('width'))

                return Math.abs(bounds.height - bounds.width * ratio)
              })
            )

            expect(heightErrors.length).toBeGreaterThan(0)
            expect(Math.max(...heightErrors)).toBeLessThanOrEqual(1)
          }
          if (!(await supportsTimelines(page))) {
            await expect(page.locator(list)).toHaveCSS('display', 'grid')
            return
          }

          // Images and fonts above can still move the track, so aim again until it settles.
          await expect
            .poll(async () => {
              await scrollThrough(track, stop)
              return cardAtCentre(page)
            })
            .toBe(await card.getAttribute('href'))
          if (name === 'builds flight') {
            const headerBottom = await page
              .locator('.site-header')
              .evaluate(header => header.getBoundingClientRect().bottom)
            const { top, bottom } = await card.evaluate(link => {
              const bounds = link.getBoundingClientRect()

              return { top: bounds.top, bottom: bounds.bottom }
            })

            expect(top).toBeGreaterThan(headerBottom)
            expect(bottom).toBeLessThanOrEqual(height)
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
        })
      }

      test('keyboard focus brings a waiting card to the front', async ({ page }) => {
        await page.goto('/')
        const track = page.locator(trackSelector)
        const last = track.locator('[data-showcase-row] a').last()

        await scrollThrough(track, 0.02)
        // A key press puts the page in keyboard modality, so focus shows its ring.
        await page.keyboard.press('Shift')
        await last.focus()
        await expect(last).toHaveCSS('outline-style', 'solid')
        if (await supportsTimelines(page)) {
          await expect.poll(() => cardAtCentre(page)).toBe(await last.getAttribute('href'))
        }
      })
    })
  }

  test(`reduced motion shows the ${name} as a plain grid in reading order`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    await expect(page.locator(list)).toHaveCSS('display', 'grid')
    const tops = await page
      .locator(`${list} [data-showcase-row]`)
      .evaluateAll(rows => rows.map(row => Math.round(row.getBoundingClientRect().top)))

    expect(tops[0]).toBe(tops[1])
    expect(tops[2]).toBe(tops[3])
    expect(tops[2]).toBeGreaterThan(tops[0] ?? 0)
  })
}

type FocusLog = Window & { focused?: string[] }

/** Presses one key several times, each after the last has been handled. */
const pressTimes = (page: Page, key: string, times: number) =>
  Array.from({ length: times }).reduce<Promise<void>>(
    previous => previous.then(() => page.keyboard.press(key)),
    Promise.resolve()
  )

for (const [width, height] of [
  [1440, 900],
  [390, 844]
] as const) {
  test(`Tab walks from the projects heading through every card and back at ${width}px`, async ({
    browserName,
    page
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.setViewportSize({ width, height })
    await page.goto('/')

    const track = page.locator('[data-mono-flight-track]')
    const title = track.locator('[data-mono-flight-title]')
    const cards = track.locator('[data-showcase-row] a')
    const hrefs = await cards.evaluateAll(links => links.map(link => link.getAttribute('href') ?? ''))
    // Safari only reaches links with Option held, unless the reader changes its settings.
    const option = browserName === 'webkit' ? 'Alt+' : ''
    const visited = () => page.evaluate(() => (window as FocusLog).focused)

    expect(hrefs).toHaveLength(4)
    await title.getByRole('link').focus()
    await page.evaluate(() => {
      const focused: string[] = []

      ;(window as FocusLog).focused = focused
      document.addEventListener('focusin', event => {
        if (event.target instanceof Element) focused.push(event.target.getAttribute('href') ?? '')
      })
    })

    await pressTimes(page, `${option}Tab`, hrefs.length)
    await expect.poll(visited).toEqual(hrefs)
    if (await supportsTimelines(page)) {
      await expect.poll(() => cardAtCentre(page)).toBe(hrefs.at(-1))
      await expect(title).toHaveCSS('opacity', '0')
    }

    await pressTimes(page, `${option}Shift+Tab`, hrefs.length)
    await expect.poll(visited).toEqual([...hrefs, ...hrefs.slice(0, -1).reverse(), '/projects/'])
    if (await supportsTimelines(page)) await expect(track.locator('[data-mono-grid]')).toHaveCSS('opacity', '0')
  })
}

test('every drawing on the work shelf counts out the result written under it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const card = (scene: string) =>
    page.locator('[data-mono-work-card]').filter({ has: page.locator(`[data-scene="${scene}"]`) })
  const result = (scene: string) => card(scene).locator('[data-mono-shelf-result]')

  await expect(result('dial')).toContainText('from 35 to 98')
  await expect(result('launch')).toContainText('6 months')
  await expect(card('launch').locator('circle[data-lit], [data-lead] circle:not([data-off])')).toHaveCount(6)
  await expect(card('crowd').locator('[data-mono-shelf-figure]')).toHaveText('Millions')
  await expect(result('crowd')).toContainText('millions of fans')
  await expect(result('skyline')).toContainText('50%')
  await expect(card('skyline').locator('g[data-before] rect')).toHaveCount(40)
  await expect(card('skyline').locator('[data-lit] rect')).toHaveCount(20)
})
