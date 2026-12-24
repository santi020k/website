import { expect, type Page, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { waitForFonts } from '../helpers/rendering'

// v6 replaced the grouped chapter rail with one flat, numbered index beside the story
// (components/pages/portfolio/CaseContents.astro): Lumen's Anchor marks the section in view.
const route = '/portfolio/smith-commerce/'
const rail = '[data-case-contents-list]'

const smithSections = [
  'Two commerce projects at Smith',
  'Marcone: rebuilding for a headless future',
  'Outcomes',
  'Core challenge',
  'What I owned',
  'Technical highlights',
  'Before and after',
  'F.W. Webb: building the purchasing experience',
  'Inside the product',
  'The purchasing challenge',
  'What I contributed',
  'Webb technical highlights',
  'My approach',
  'Why this experience matters'
]

const waitForPageLoad = (page: Page, pathname: string) =>
  page.evaluate(
    destination =>
      new Promise<void>(resolve => {
        const loaded = () => {
          if (location.pathname !== destination) return
          document.removeEventListener('astro:page-load', loaded)
          resolve()
        }

        document.addEventListener('astro:page-load', loaded)
      }),
    pathname
  )

const scrollToSection = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate(element => {
    element.scrollIntoView()
  })

for (const theme of ['light', 'dark']) {
  test(`desktop section index follows reading and marks one section at a time in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(value => {
      localStorage.setItem('theme', value)
    }, theme)
    await page.goto(`${route}#core-challenge`)
    const contents = page.locator(rail)
    const links = contents.getByRole('link')
    const current = contents.locator('a[aria-current="location"]')
    const label = page.locator('[data-case-contents-rail] #case-contents-label')

    await expect(links).toHaveCount(14)
    await expect(links).toHaveText(smithSections)
    await expect(label).toHaveText('On this page(14)')
    await expect(label.locator('.mono-count')).toHaveAttribute('aria-hidden', 'true')
    // The (nn) numbers are CSS counters, so each link is named by its chapter alone.
    await expect(
      contents.getByRole('link', { name: 'Marcone: rebuilding for a headless future', exact: true })
    ).toHaveAttribute('href', '#marcone-rebuilding-for-a-headless-future')
    await expect(
      contents.getByRole('link', { name: 'F.W. Webb: building the purchasing experience', exact: true })
    ).toHaveAttribute('href', '#fw-webb-building-the-purchasing-experience')
    await expect(contents.locator('a[href="#core-challenge"]')).toHaveAttribute('aria-current', 'location')
    await expect(contents.locator('a[href="#core-challenge"]')).toHaveAttribute('data-active', 'true')
    await expect(current).toHaveCount(1)
    const restingColor = await contents
      .locator('a[href="#outcomes"]')
      .evaluate(element => getComputedStyle(element).color)

    await expect(contents.locator('a[href="#core-challenge"]')).not.toHaveCSS('color', restingColor)

    await scrollToSection(page, 'inside-the-product')
    await expect(contents.locator('a[href="#inside-the-product"]')).toHaveAttribute('aria-current', 'location')
    await expect(contents.locator('a[href="#core-challenge"]')).not.toHaveAttribute('aria-current', 'location')
    await expect(current).toHaveCount(1)

    await scrollToSection(page, 'the-purchasing-challenge')
    await expect(contents.locator('a[href="#the-purchasing-challenge"]')).toHaveAttribute('aria-current', 'location')
    await expect(contents.locator('a[href="#inside-the-product"]')).not.toHaveAttribute('aria-current', 'location')

    await scrollToSection(page, 'why-this-experience-matters')
    await expect(contents.locator('a[href="#why-this-experience-matters"]')).toHaveAttribute('aria-current', 'location')
    await expect(current).toHaveCount(1)

    const marcone = contents.locator('a[href="#marcone-rebuilding-for-a-headless-future"]')

    await marcone.focus()
    await page.keyboard.press('Shift')
    await expect(marcone).toBeFocused()
    await expect(marcone).toHaveCSS('outline-style', 'solid')
    await expectNoUnexpectedAccessibilityViolations(page)
  })

  for (const textSize of [100, 200]) {
    test(`desktop section index fits enlarged text and short rails at ${textSize}% in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: textSize === 200 ? 2560 : 1440, height: 700 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript(value => {
        localStorage.setItem('theme', value)
      }, theme)
      await page.addInitScript(size => {
        const apply = () => {
          const root = document.querySelector('html')

          if (!root) return false
          root.style.fontSize = `${size}%`
          return true
        }

        if (apply()) return
        const observer = new MutationObserver(() => {
          if (apply()) observer.disconnect()
        })

        observer.observe(document, { childList: true })
      }, textSize)
      await page.goto(`${route}#inside-the-product`)
      await page.evaluate(() => document.fonts.ready)
      const navigation = page.locator('[data-case-contents-rail], [data-case-contents-compact]').locator('visible=true')

      await expect(navigation).toBeVisible()
      const last = navigation.getByRole('link').last()
      const opener = navigation.locator(':scope > summary')

      // Enlarged text may fold the index into its disclosure; open it first when it does.
      if (await opener.count()) await opener.press('Enter')
      await last.focus()
      await expect(last).toBeFocused()
      // Native scrolling rounds to device pixels; keep the whole focused link and its outline
      // within one CSS pixel of the visible, independently scrolling rail.
      const linkInView = () =>
        last.evaluate(element => {
          const bounds = element.getBoundingClientRect()
          const box = element.closest('[data-case-rail]')?.getBoundingClientRect()

          return (
            box !== undefined &&
            bounds.top >= Math.max(0, box.top) - 1 &&
            bounds.bottom <= Math.min(innerHeight, box.bottom) + 1
          )
        })

      await expect.poll(linkInView).toBe(true)
      await expect(last).not.toHaveCSS('outline-style', 'none')
      expect(
        await navigation
          .locator('a, summary')
          .evaluateAll(elements => elements.some(element => element.scrollWidth > element.clientWidth + 1))
      ).toBe(false)
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false)
    })
  }
}

test('a single-chapter index starts at its opening and keeps it a native destination', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/portfolio/lumen-ui/')
  const links = page.locator(rail).getByRole('link')
  const opening = links.first()

  await expect(links).toHaveCount(8)
  await expect(opening).toHaveAttribute('aria-current', 'location')
  await page.locator(rail).getByRole('link', { name: 'Outcomes', exact: true }).click()
  await expect(page).toHaveURL(/#outcomes$/u)
  await opening.click()
  await expect(page).toHaveURL(/#a-shared-language-for-web-and-native-interfaces$/u)
  await expect(opening).toHaveAttribute('aria-current', 'location')
})

test('desktop index destinations work without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 }
  })
  const page = await context.newPage()

  try {
    await page.goto(route)
    await waitForFonts(page)
    const contents = page.locator(rail)

    await expect(contents).toBeVisible()
    await contents.getByRole('link', { name: 'Technical highlights', exact: true }).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#technical-highlights$/u)
    await expect(page.locator('#technical-highlights')).toBeInViewport()
    await contents.getByRole('link', { name: 'Marcone: rebuilding for a headless future', exact: true }).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#marcone-rebuilding-for-a-headless-future$/u)
    await expect(page.locator('#marcone-rebuilding-for-a-headless-future')).toBeInViewport()
  } finally {
    await context.close()
  }
})

test('the section index reinitializes after client navigation and fragment history', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(`${route}#inside-the-product`)
  const lifecycleToken = crypto.randomUUID()

  await page.evaluate(
    value => Object.defineProperty(window, 'chapterLifecycle', { value, configurable: true }),
    lifecycleToken
  )
  const related = page.locator('[data-case-related-card]').first()
  const destination = (await related.getAttribute('href')) ?? ''

  await Promise.all([waitForPageLoad(page, destination), related.getByRole('heading').click()])
  await expect(page).toHaveURL(destination)
  await Promise.all([waitForPageLoad(page, route), page.goBack()])
  await expect(page).toHaveURL(`${route}#inside-the-product`)
  expect(
    await page.evaluate(() => {
      const value: unknown = Reflect.get(window, 'chapterLifecycle')

      return typeof value === 'string' ? value : null
    })
  ).toBe(lifecycleToken)
  const contents = page.locator(rail)
  const current = contents.locator('a[aria-current="location"]')

  // Back restores the position where the related card was opened. Follow native
  // links on the restored page so Astro records each entry's scroll position.
  await expect(contents.locator('a[href="#why-this-experience-matters"]')).toHaveAttribute('aria-current', 'location')
  await scrollToSection(page, 'inside-the-product')
  await expect(contents.locator('a[href="#inside-the-product"]')).toHaveAttribute('aria-current', 'location')
  await expect(current).toHaveCount(1)
  await contents.getByRole('link', { name: 'The purchasing challenge', exact: true }).click()
  await expect(contents.locator('a[href="#the-purchasing-challenge"]')).toHaveAttribute('aria-current', 'location')
  await expect(current).toHaveCount(1)
  await contents.getByRole('link', { name: 'My approach', exact: true }).click()
  await expect(page).toHaveURL(/#my-approach$/u)
  await expect(contents.locator('a[href="#my-approach"]')).toHaveAttribute('aria-current', 'location')
  await page.goBack()
  await expect(page).toHaveURL(/#the-purchasing-challenge$/u)
  await expect(current).toHaveCount(1)
  await expect(contents.locator('a[href="#the-purchasing-challenge"]')).toHaveAttribute('aria-current', 'location')
})
