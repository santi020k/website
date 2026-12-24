import { expect, test } from '@playwright/test'

for (const [route, strips] of [
  ['/work-with-me/sent/', 0],
  ['/es/work-with-me/sent/', 0],
  ['/blog/2/', 1],
  ['/es/blog/2/', 1],
  ['/offline/', 1]
] as const) {
  test(`the column marks on ${route} only stand over a strip`, async ({ page }) => {
    await page.goto(route)
    await expect(page.locator('[data-mono-stage] h1')).toBeVisible()
    await expect(page.locator('[data-mono-stage-strip]')).toHaveCount(strips)
    await expect(page.locator('[data-mono-stage-dots]')).toHaveCount(strips)
  })
}

test('an archive page says where it stands and points back to the latest posts', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/blog/2/')
  const stage = page.locator('[data-mono-stage]')
  const range = await page.locator('[data-blog-archive-caption]').textContent()
  const facts = stage.locator('[data-mono-stage-meta] > *')

  await expect(facts.first()).toHaveText(range ?? '')
  const tops = await facts.evaluateAll(items => items.map(item => Math.round(item.getBoundingClientRect().top)))

  expect(new Set(tops).size).toBe(1)
  const back = stage.getByRole('link', { name: 'Back to latest posts', exact: true })

  await expect(back).toHaveAttribute('href', '/blog/')
  expect(
    await back.evaluate(link => {
      const arrow = link.querySelector('svg')
      const label = link.querySelector('[data-roll]')
      if (!arrow || !label) throw new TypeError('Expected an arrow and a label in the way back')

      return arrow.getBoundingClientRect().right <= label.getBoundingClientRect().left
    })
  ).toBe(true)
})

test('the offline facts carry no numbers, which belong to links', async ({ page }) => {
  await page.goto('/offline/')
  const facts = page.locator('[data-offline-notes] li')

  await expect(facts).toHaveCount(3)
  for (const fact of await facts.allTextContents()) expect(fact).not.toMatch(/\d/u)
})

for (const route of ['/blog/designing-eslint-packages-teams-actually-adopt/', '/es/blog/why-i-moved-to-zed/']) {
  test(`the publication facts of ${route} take two lines on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(route)
    await page.evaluate(() => document.fonts.ready)
    const stage = page.locator('[data-post-stage]')
    const reading = stage.locator('[data-publication-reading]')
    const print = reading.locator('[data-article-print]')

    await expect(print).toBeVisible()
    const [dates, time, action] = await Promise.all(
      [stage.locator('[data-publication-dates]'), reading.locator('dl'), print].map(part =>
        part.evaluate(element => {
          const { bottom, height, top } = element.getBoundingClientRect()

          return { bottom, height, middle: (top + bottom) / 2, top }
        })
      )
    )
    if (!dates || !time || !action) throw new TypeError('Expected the dates, the reading time, and the print action')

    expect(time.top).toBeGreaterThanOrEqual(dates.bottom - 1)
    expect(Math.abs(time.middle - action.middle)).toBeLessThan(2)
    expect(Math.round(action.height)).toBeGreaterThanOrEqual(44)
    // The label stays in the page for screen readers.
    await expect(reading.locator('dt').first()).not.toBeEmpty()
  })
}

test('the resume opens on the grid of the other stages', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  // The name rises into place on load, so measure it at rest.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/resume/')
  await page.evaluate(() => document.fonts.ready)
  const layout = await page.locator('[data-resume-header]').evaluate(element => {
    const box = (selector: string) => {
      const part = element.querySelector(selector)
      if (!part) throw new TypeError(`Expected ${selector} in the resume header`)
      return part.getBoundingClientRect()
    }
    const lefts = (selector: string) =>
      [...element.querySelectorAll(selector)].map(part => Math.round(part.getBoundingClientRect().left))
    const marks = lefts('[data-resume-stage-dots] > span')
    const name = box('[data-resume-name]')
    const summary = box('[data-resume-summary]')

    return {
      contactsUnderMarks: lefts('[data-resume-contacts] > p:not(:last-child)').every((left, i) => left === marks[i]),
      marks: marks.length,
      nameAboveRole: name.bottom <= box('[data-resume-role]').top + 1,
      nameBesideSummary: name.right <= summary.left && summary.top < name.bottom,
      summaryUnderLastMark: Math.abs(summary.left - (marks[3] ?? 0)) <= 1
    }
  })

  expect(layout).toEqual({
    contactsUnderMarks: true,
    marks: 4,
    nameAboveRole: true,
    nameBesideSummary: true,
    summaryUnderLastMark: true
  })
})
