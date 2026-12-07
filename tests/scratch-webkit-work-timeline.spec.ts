import { readFileSync } from 'node:fs'
import { expect, type Locator, type Page, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from './helpers/accessibility'

const companies = [
  'Smith Commerce',
  'X Games',
  'Void.GG',
  'Optic Power',
  'PADS',
  'TEDx Medellín',
  'Datagran',
  'Justbit',
  'Nebular'
]

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')

const openWorkWithTextSize = async (page: Page, route: string, width: number, size: number) => {
  await page.setViewportSize({ width, height: 1000 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(route)
  await page.evaluate(async textSize => {
    document.documentElement.style.fontSize = `${textSize}%`
    await document.fonts.ready
  }, size)
}

// Text in a row must stay inside the row and the viewport, and never scroll inside its own box.
const clippedCopy = (rows: Locator) =>
  rows.evaluateAll(items =>
    items.flatMap(row => {
      const bounds = row.getBoundingClientRect()

      return [...row.querySelectorAll('h3, p, time, li, [data-work-row-span], [data-work-row-action]')]
        .filter(element => {
          const box = element.getBoundingClientRect()

          return (
            box.left < Math.max(0, bounds.left) - 1 ||
            box.right > Math.min(innerWidth, bounds.right) + 1 ||
            (element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 1)
          )
        })
        .map(element => element.textContent)
    })
  )

for (const theme of ['light', 'dark'] as const) {
  test(`the career rows keep their columns, dates, and destinations in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/work/')
    const section = page.getByRole('region', { name: 'The work, over time' })
    const rows = section.locator('[data-work-row-item]')

    await expect(section.getByRole('list', { name: 'Professional experience, newest first' })).toBeVisible()
    await expect(rows.locator('[data-work-row-title]')).toHaveText(companies)
    await expect(section.locator('[data-work-timeline-head] .mono-label')).toHaveText(['Years', 'Company', 'Role'])
    await expect(rows.first()).toHaveAttribute('data-work-row-item', 'current')
    await expect(rows.first().locator('[data-work-row-span]')).toHaveText('May 2025 – Present')
    await expect(rows.first().locator('time')).toHaveAttribute('datetime', '2025-05-01')
    await expect(rows.nth(1).locator('time')).toHaveCount(2)
    await expect(rows.filter({ has: page.locator('[data-work-row-present]') })).toHaveCount(1)

    // Each row is read independently, so the checks run together.
    await Promise.all(
      (await rows.all()).map(async row => {
        const link = row.locator('[data-work-row]')
        const [company, role] = await Promise.all([
          row.locator('[data-work-row-title]').textContent(),
          row.locator('[data-work-row-role]').textContent()
        ])

        await expect(link).toHaveAttribute('href', /^\/portfolio\/[\w-]+\/$/u)
        await expect(link).toHaveAttribute('data-mono-cursor', 'View case study')
        // The whole row names the link, so voice control matches what is on screen.
        await Promise.all(
          [company ?? '', role ?? '', 'Read case study'].map(label =>
            expect(link).toHaveAccessibleName(new RegExp(escapeRegExp(label.trim()), 'u'))
          )
        )
        await expect(row.locator('[data-year-mark] .sr-only')).toHaveText(/^20\d\d$/u)
        await expect(row.locator('[data-work-row-tech] li')).not.toHaveCount(0)
      })
    )

    await expectNoUnexpectedAccessibilityViolations(page)
  })
}

for (const width of [320, 390, 768, 1024, 1440]) {
  for (const size of [100, 200]) {
    test(`the career rows fit at ${width}px with ${size}% text`, async ({ page }) => {
      await openWorkWithTextSize(page, '/work/', width, size)

      expect(await clippedCopy(page.locator('[data-work-row-item]'))).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    })
  }
}

test('the career rows reflow from three columns to one', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/work/')
  const row = page.locator('[data-work-row]').first()
  const layout = () =>
    row.evaluate(element => {
      const top = (selector: string) => Math.round(element.querySelector(selector)?.getBoundingClientRect().top ?? -1)
      const left = (selector: string) => Math.round(element.querySelector(selector)?.getBoundingClientRect().left ?? -1)
      const head = element.closest('[data-work-timeline-wrap]')?.querySelector('[data-work-timeline-head]')

      return {
        copyBesideCompany: left('[data-work-row-copy]') > left('[data-work-row-company]'),
        copyUnderCompany: top('[data-work-row-copy]') > top('[data-work-row-company]'),
        companyBesideYears: left('[data-work-row-company]') > left('[data-work-row-years]'),
        head: head ? getComputedStyle(head).display : 'missing'
      }
    })

  await page.setViewportSize({ width: 1440, height: 900 })
  expect(await layout()).toMatchObject({ copyBesideCompany: true, copyUnderCompany: false, companyBesideYears: true })
  await page.setViewportSize({ width: 900, height: 900 })
  expect(await layout()).toMatchObject({ copyBesideCompany: false, copyUnderCompany: true, companyBesideYears: true })
  await page.setViewportSize({ width: 375, height: 812 })
  expect(await layout()).toMatchObject({ copyUnderCompany: true, companyBesideYears: false, head: 'none' })
})

test('the career rows answer hover and keyboard focus', async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/work/')
  const links = page.locator('[data-work-row]')
  const title = links.nth(2).locator('[data-work-row-title]')
  const neighbour = links.nth(3).locator('[data-work-row-title]')
  const resting = await title.evaluate(element => getComputedStyle(element).color)
  const neighbourResting = await neighbour.evaluate(element => getComputedStyle(element).color)

  await links.nth(2).hover()
  await expect.poll(() => title.evaluate(element => getComputedStyle(element).color)).not.toBe(resting)
  // The other rows step back while one is read.
  await expect.poll(() => neighbour.evaluate(element => getComputedStyle(element).color)).not.toBe(neighbourResting)

  await page.mouse.move(0, 0)
  await links.nth(2).focus()
  await expect(links.nth(2)).toHaveCSS('outline-style', 'solid')
  await expect(links.nth(2)).toHaveCSS('outline-width', '2px')
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  await expect(links.nth(3)).toBeFocused()
  const destination = await links.nth(3).getAttribute('href')

  await page.keyboard.press('Enter')
  await expect.poll(() => new URL(page.url()).pathname).toBe(destination)
})

test('the career rows drop their transitions with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/work/')
  const durations = await page
    .locator('[data-work-row]')
    .first()
    .evaluate(element =>
      ['[data-work-row-title]', '[data-work-row-arrow]', '[data-work-row-action]'].map(selector =>
        Number.parseFloat(getComputedStyle(element.querySelector(selector) ?? element).transitionDuration)
      )
    )

  for (const duration of durations) expect(duration).toBeLessThanOrEqual(0.001)
})

test('Spanish career rows keep their chronology and destinations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/es/work/')
  const rows = page.locator('[data-work-row-item]')
  const links = rows.locator('[data-work-row]')

  await expect(rows).toHaveCount(companies.length)
  await expect(page.locator('[data-work-timeline-head] .mono-label')).toHaveText(['Años', 'Empresa', 'Rol'])
  await expect(rows.first().locator('[data-work-row-span]')).toContainText('Actualidad')
  await expect(rows.first().locator('time')).toHaveAttribute('datetime', '2025-05-01')
  await Promise.all(
    (await links.all()).map(async link => {
      await expect(link).toHaveAttribute('href', /^\/es\/portfolio\/[\w-]+\/$/u)
      await expect(link).toHaveAccessibleName(/Leer el caso de estudio/u)
    })
  )
})

for (const width of [320, 390, 1440]) {
  test(`Spanish career rows fit at ${width}px with 200% text`, async ({ page }) => {
    await openWorkWithTextSize(page, '/es/work/', width, 200)

    expect(await clippedCopy(page.locator('[data-work-row-item]'))).toEqual([])
  })
}

test.beforeEach(async ({ page }) => {
  const css = readFileSync('/private/tmp/claude-501/s/812621929823/scratchpad/wk/inject.css', 'utf8')

  await page.addInitScript(content => {
    const add = () => {
      const style = document.createElement('style')

      style.dataset.scratch = ''
      style.textContent = content
      document.head.append(style)
    }

    if (document.head && document.readyState !== 'loading') add()
    else document.addEventListener('DOMContentLoaded', add, { once: true })
  }, css)
})
