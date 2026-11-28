import { expect, type Page, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

const route = '/portfolio/smith-commerce/'

// The index has no chapter groups: every section is a direct link in either presentation.
const isStacked = async (page: Page) =>
  page
    .locator('[data-case-reading]')
    .evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length === 1)

const expectNavigationPlacement = async (page: Page, browserName: string) => {
  const opener = page.locator('[data-case-contents-compact]')
  const desktop = page.locator('[data-case-contents-rail]')
  const summary = opener.locator(':scope > summary')
  const stacked = await isStacked(page)

  if (stacked) {
    await expect(opener).toBeVisible()
    await expect(desktop).toBeHidden()
    await expect(summary).toHaveText('On this page(14)')
    await expect(page.getByRole('navigation', { name: 'Table of contents' })).toHaveCount(0)
    expect(
      await opener.evaluate(element => {
        const notes = document.querySelector('[data-project-context-lead], [data-content-notes]')

        return notes !== null && Boolean(element.compareDocumentPosition(notes) & Node.DOCUMENT_POSITION_FOLLOWING)
      })
    ).toBe(true)
    await summary.focus()
    await page.keyboard.press('Enter')
    await expect(opener).toHaveAttribute('open', '')
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
    await expect(opener.getByRole('link').first()).toBeFocused()
  } else {
    await expect(opener).toBeHidden()
    await expect(desktop).toBeVisible()
  }
}

const closeOpener = async (page: Page) => {
  const opener = page.locator('[data-case-contents-compact]')

  if (!(await opener.isVisible())) return

  await opener.locator(':scope > summary').focus()
  await page.keyboard.press('Space')
  await expect(opener).not.toHaveAttribute('open', '')
  await expect(page.getByRole('navigation', { name: 'Table of contents' })).toHaveCount(0)
}

for (const width of [320, 390, 1024, 1440]) {
  for (const textSize of [100, 200]) {
    test(`project navigation follows the reading layout at ${width}px and ${textSize}% text`, async ({
      page,
      browserName
    }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(route)
      await page.evaluate(async size => {
        document.documentElement.style.fontSize = `${size}%`
        await document.fonts.ready
      }, textSize)

      await expectNavigationPlacement(page, browserName)

      const navigation = page.getByRole('navigation', { name: 'Table of contents' })

      await expect(navigation).toHaveCount(1)
      await expect(navigation.locator('a[href^="#"]')).toHaveCount(14)
      expect(
        await navigation.locator('a[href^="#"]').evaluateAll(links =>
          links.every(link => {
            const fragment = link.getAttribute('href')?.slice(1)

            return fragment && document.getElementById(fragment)
          })
        )
      ).toBe(true)
      const stacked = await isStacked(page)
      const destination = navigation.getByRole('link', { name: 'Technical highlights', exact: true })

      await destination.focus()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/#technical-highlights$/u)
      await expect(page.locator('#technical-highlights')).toBeInViewport()
      // The fragment moves the sequential focus start: the next Tab continues inside the section.
      await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
      await expect(page.locator('[data-technical-highlights="Marcone"] a').first()).toBeFocused()
      // The sticky index marks the section in view; the compact disclosure is a plain list.
      await expect(navigation.locator('[aria-current="location"]')).toHaveCount(stacked ? 0 : 1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await closeOpener(page)
    })
  }
}

test('project navigation switches between the opener and sidebar without duplicate accessible links', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 900 })
  // The stage's scripted opening fades the copy in; audit the settled page, as the other tests do.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(route)
  await page.locator('[data-case-contents-compact] > summary').click()
  await expectNoUnexpectedAccessibilityViolations(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(page.locator('[data-case-contents-compact]')).toBeHidden()
  await expect(page.getByRole('navigation', { name: 'Table of contents' })).toHaveCount(1)
  await expect(page.locator('[data-case-contents-rail]')).toBeVisible()
  await expectNoUnexpectedAccessibilityViolations(page)
  await page.setViewportSize({ width: 390, height: 900 })
  await expect(page.locator('[data-case-contents-rail]')).toBeHidden()
  await expect(page.getByRole('navigation', { name: 'Table of contents' })).toHaveCount(1)
})

test('project chapter opener and fragment links work without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    reducedMotion: 'reduce',
    viewport: { width: 390, height: 844 }
  })
  const page = await context.newPage()

  await page.goto(route)
  const summary = page.locator('[data-case-contents-compact] > summary')

  await summary.focus()
  await page.keyboard.press('Enter')
  const navigation = page.getByRole('navigation', { name: 'Table of contents' })

  await expect(navigation.locator('a')).toHaveCount(14)
  await navigation.getByRole('link', { name: 'Why this experience matters', exact: true }).click()
  await expect(page).toHaveURL(/#why-this-experience-matters$/u)
  await expect(page.locator('#why-this-experience-matters')).toBeInViewport()
  await context.close()
})
