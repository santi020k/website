import { expect, type Locator, type Page, test } from '@playwright/test'

import {
  getProjectColorContrast,
  MINIMUM_PROJECT_TEXT_CONTRAST,
  PROJECT_DARK_CANVAS,
  PROJECT_LIGHT_CANVAS
} from '../../src/utils/project-brand'
import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'
import { highlight } from '../helpers/touch'
import { shouldRunVisualSnapshots } from '../helpers/visual-regression'

const openProjectContents = async (page: Page) => {
  const opener = page.locator('[data-case-contents-compact] > summary')

  if (await opener.isVisible()) await opener.click()
}

const expectImageLoaded = async (image: Locator) => {
  await image.scrollIntoViewIfNeeded()
  await expect(image).toBeVisible()
  await expect
    .poll(async () =>
      image.evaluate(element => element instanceof HTMLImageElement && element.complete && element.naturalWidth > 0)
    )
    .toBe(true)
}

// Intrinsic srcset dimensions and rendered CSS pixels can round independently
// on high-density devices. Check the image content box, excluding decorative
// borders and padding, and bound rounding error in pixels.
const expectImageAspectRatio = async (image: Locator, ratio: number, renderedRatio = ratio) => {
  const dimensions = await image.evaluate(element => {
    if (!(element instanceof HTMLImageElement)) throw new TypeError('Expected a project image')

    const rect = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    const horizontalInset =
      Number.parseFloat(style.borderLeftWidth) +
      Number.parseFloat(style.borderRightWidth) +
      Number.parseFloat(style.paddingLeft) +
      Number.parseFloat(style.paddingRight)
    const verticalInset =
      Number.parseFloat(style.borderTopWidth) +
      Number.parseFloat(style.borderBottomWidth) +
      Number.parseFloat(style.paddingTop) +
      Number.parseFloat(style.paddingBottom)

    return {
      height: rect.height - verticalInset,
      naturalHeight: element.naturalHeight,
      naturalWidth: element.naturalWidth,
      width: rect.width - horizontalInset
    }
  })

  expect(Math.abs(dimensions.naturalHeight - dimensions.naturalWidth / ratio)).toBeLessThanOrEqual(1)
  expect(Math.abs(dimensions.height - dimensions.width / renderedRatio)).toBeLessThanOrEqual(1)
}

// v6 case studies set the title in ink on the stage with a violet period (data-mono-stop);
// the v5 brand gradient is gone. Check the ink against the stage it sits on.
const expectReadableProjectTitle = async (page: Page) => {
  const root = page.locator('html')

  await expect(root).toHaveAttribute('data-theme', /^santi020k-(?:dark|light)$/)

  const theme = await root.getAttribute('data-theme')

  if (theme !== 'santi020k-dark' && theme !== 'santi020k-light') {
    throw new TypeError(`Expected a resolved color theme, received: ${String(theme)}`)
  }

  const title = page.locator('[data-case-stage-title]')

  await expect(title).toBeVisible()

  const rendered = await title.evaluate(element => {
    const stage = element.closest('[data-case-stage]')
    const stop = element.querySelector('[data-mono-stop]')

    if (!(stage instanceof HTMLElement && stop instanceof HTMLElement)) {
      throw new TypeError('Expected the title and its period inside the case-study stage')
    }

    const toHex = (color: string) => {
      const channels = color.match(/\d+(?:\.\d+)?/gu)?.slice(0, 3) ?? []

      return `#${channels.map(channel => Math.round(Number(channel)).toString(16).padStart(2, '0')).join('')}`
    }
    const style = getComputedStyle(element)

    return {
      backgroundImage: style.backgroundImage,
      ink: toHex(style.color),
      stage: toHex(getComputedStyle(stage).backgroundColor),
      stop: toHex(getComputedStyle(stop).color)
    }
  })

  expect(rendered.backgroundImage).toBe('none')
  expect(rendered.ink).toMatch(/^#[\da-f]{6}$/iu)
  expect(rendered.stop).not.toBe(rendered.ink)

  const canvas = theme === 'santi020k-dark' ? PROJECT_DARK_CANVAS : PROJECT_LIGHT_CANVAS

  expect(getProjectColorContrast(rendered.ink, rendered.stage)).toBeGreaterThanOrEqual(MINIMUM_PROJECT_TEXT_CONTRAST)
  expect(getProjectColorContrast(rendered.ink, canvas)).toBeGreaterThanOrEqual(MINIMUM_PROJECT_TEXT_CONTRAST)
}

test.describe('Portfolio page', () => {
  test('keeps project artwork clear and the opening in reading order at narrow and enlarged sizes', async ({
    page
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/portfolio/roadscore/')

    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      for (const fontSize of ['100%', '200%']) {
        await page.evaluate(size => {
          document.documentElement.style.fontSize = size
        }, fontSize)

        // The stage hangs into a full-bleed cover band; the facts open the sheet below it.
        const cover = page.locator('[data-case-cover]')
        await expect(cover).toBeVisible()
        await expect(cover.locator('figcaption')).toHaveCount(0)
        await expect(cover).toHaveAttribute('data-mono-cover-fit', 'art')
        await expect(page.locator('[data-case-facts]')).toBeVisible()

        const layout = await page.locator('[data-case]').evaluate(async element => {
          const title = element.querySelector('h1')
          const image = element.querySelector('[data-case-cover] img')
          const summary = element.querySelector('[data-mono-stage-copy]')
          const facts = element.querySelector('[data-case-facts]')
          if (!(title && image instanceof HTMLImageElement && summary && facts)) {
            throw new TypeError('Expected a complete project opening')
          }
          await image.decode()
          const art = image.getBoundingClientRect()
          return {
            titleClearsArtwork: title.getBoundingClientRect().bottom <= art.top,
            artworkAfterSummary: art.top >= summary.getBoundingClientRect().bottom,
            factsAfterArtwork: facts.getBoundingClientRect().top >= art.bottom - 1,
            renderedRatio: art.width / art.height,
            declaredRatio: Number(image.getAttribute('width')) / Number(image.getAttribute('height')),
            loaded: image.naturalWidth > 0,
            overflow: element.scrollWidth > element.clientWidth + 1
          }
        })

        expect(layout.titleClearsArtwork).toBe(true)
        expect(layout.artworkAfterSummary).toBe(true)
        expect(layout.factsAfterArtwork).toBe(true)
        expect(layout.renderedRatio).toBeCloseTo(layout.declaredRatio, 2)
        expect(layout.loaded).toBe(true)
        expect(layout.overflow).toBe(false)
      }
    }
  })

  test('index should have the correct title and list sections', async ({ page }) => {
    await page.goto('/portfolio/')
    await expect(page).toHaveTitle('Santiago Molina — Portfolio and Case Studies | santi020k')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    const sections = page.locator('[data-portfolio-group]')
    await expect(sections).toHaveCount(3)
    await expect(sections.first().getByRole('link', { name: /Full work history/i })).toBeVisible()
    await expect(sections.nth(1).getByRole('link', { name: /All independent projects/i })).toBeVisible()
    await expect(sections.last()).toHaveAccessibleName('Community')
  })

  for (const { prefix, label } of [
    { prefix: '', label: 'Community' },
    { prefix: '/es', label: 'Comunidad' }
  ]) {
    test(`${prefix}/portfolio/ links to both community stories in the selected language`, async ({ page }) => {
      await page.goto(`${prefix}/portfolio/`)
      const section = page.getByRole('region', { name: label, exact: true })
      const elCulto = section.getByRole('link', { name: /^El Culto /u })
      const react = section.getByRole('link', { name: /^ReactJS Colombia /u })

      await expect(section.locator('[data-portfolio-row]')).toHaveCount(2)
      await expect(react).toHaveAttribute('href', `${prefix}/portfolio/react-js-colombia/`)
      await expect(elCulto).toHaveAttribute('href', `${prefix}/portfolio/el-culto/`)
      await elCulto.press('Enter')
      await expect(page).toHaveURL(`${prefix}/portfolio/el-culto/`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('El Culto.')
    })
  }

  test('technology index link should open the full toolkit', async ({ page }) => {
    await page.goto('/work/')

    const technologyIndexLink = page.getByRole('navigation', { name: 'Keep exploring' }).getByRole('link', {
      name: 'Explore the full toolkit Browse the tools used across all projects.',
      exact: true
    })

    await expect(technologyIndexLink).toBeVisible()
    await technologyIndexLink.click()
    await expect(page).toHaveURL(/\/technologies\/$/)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Tools, connected to real work.', exact: true })
    ).toBeVisible()
  })

  test('work timeline should render chronological rows', async ({ page }) => {
    await page.goto('/work/')

    const timelineRows = page.locator('[data-work-timeline] [data-work-row-item]')
    const timelineRowCount = await timelineRows.count()

    expect(timelineRowCount).toBeGreaterThan(0)
    await expect(timelineRows.first()).toHaveAttribute('data-work-row-item', 'current')
    await expect(timelineRows.first()).toContainText('May 2025 – Present')
    // Each row has its mark and its cover preview, both decorative beside the company's name.
    await expect(timelineRows.locator('[data-work-row-mark] img[alt=""]')).toHaveCount(await timelineRows.count())
    await expect(timelineRows.locator('[data-work-row-thumb] img[alt=""]')).toHaveCount(await timelineRows.count())

    const activeRowGeometry = await timelineRows.first().evaluate(row => {
      const link = row.querySelector('a')
      const timeline = row.closest('[data-work-timeline]')

      if (!(link instanceof HTMLAnchorElement) || !(timeline instanceof HTMLOListElement)) {
        throw new TypeError('Expected a linked timeline row inside an ordered timeline')
      }

      const linkRect = link.getBoundingClientRect()
      const timelineRect = timeline.getBoundingClientRect()

      return {
        leftOffset: Math.abs(linkRect.left - timelineRect.left),
        widthDifference: Math.abs(linkRect.width - timelineRect.width)
      }
    })

    expect(activeRowGeometry.leftOffset).toBeLessThanOrEqual(1)
    expect(activeRowGeometry.widthDifference).toBeLessThanOrEqual(2)

    const activeLink = timelineRows.first().locator('[data-work-row]')
    const title = activeLink.locator('[data-work-row-title]')
    const restingColor = await title.evaluate(element => getComputedStyle(element).color)

    await highlight(activeLink)
    await expect.poll(async () => title.evaluate(element => getComputedStyle(element).color)).not.toBe(restingColor)
  })

  test('work page keeps readable content and case-study navigation on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/work/')

    await expect(page.getByRole('heading', { level: 1, name: 'Selected work' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Career at a glance' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Open resume', exact: true })).toHaveAttribute('href', '/resume/')

    const firstCaseStudy = page.locator('[data-work-row]').first()
    await firstCaseStudy.focus()
    await expect(firstCaseStudy).toBeFocused()
    await firstCaseStudy.press('Enter')
    await expect(page).toHaveURL(/\/portfolio\/smith-commerce\/$/)
  })

  test('work page fits responsive widths and passes accessibility in both themes', async ({ page }) => {
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
      await page.goto('/work/')
      await page.evaluate(value => {
        document.documentElement.dataset.theme = `santi020k-${value}`
      }, theme)

      for (const width of [375, 768, 1440]) {
        await page.setViewportSize({ width, height: 1000 })
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }

      await expectNoUnexpectedAccessibilityViolations(page)
    }
  })

  test('index should pass accessibility audit', async ({ page }) => {
    await page.goto('/portfolio/')
    await expect(page.locator('body')).toBeVisible()
    await expectNoUnexpectedAccessibilityViolations(page)
  })

  test('project title remains readable across color themes', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/portfolio/smith-commerce/')

    const root = page.locator('html')
    const themeToggle = page.getByRole('button', { name: 'Switch theme' })

    await expect(root).toHaveAttribute('data-theme', 'santi020k-light')
    await expectReadableProjectTitle(page)
    await expect(page.locator('h1 [data-mono-stop]')).toHaveText('.')
    await expect(page.locator('h1')).toHaveAccessibleName('Smith Commerce.')
    await expectNoUnexpectedAccessibilityViolations(page)

    await themeToggle.click()

    await expect(root).toHaveAttribute('data-theme', 'santi020k-dark')
    await expectReadableProjectTitle(page)
    await expectNoUnexpectedAccessibilityViolations(page)
  })

  for (const theme of ['light', 'dark']) {
    test(`portfolio and continuation surfaces preserve their approved treatment in ${theme}`, async ({ page }) => {
      await page.addInitScript(value => {
        localStorage.setItem('theme', value)
      }, theme)
      await page.goto('/portfolio/')
      // v6 rows are text on the sheet: no card fill, a hairline rule between rows.
      const rows = page.locator('[data-portfolio-row]')

      expect(await rows.count()).toBeGreaterThan(0)
      for (const row of await rows.all()) {
        await expect(row).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
        await expect(row).not.toHaveCSS('border-bottom-style', 'none')
      }
      for (const route of ['/portfolio/smith-commerce/', '/portfolio/lumen-ui/']) {
        await page.goto(route)
        const cards = page.locator('[data-case-related-card]')

        await expect(cards).toHaveCount(2)
        for (const card of await cards.all()) {
          await expect(card).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
          await expect(card.locator('[data-case-related-frame]')).toBeVisible()
        }
      }
    })
  }

  // Index rows (styles/pages/portfolio-rows.css) crop the 16:9 cover to a 4:3 frame at every
  // width: a thumbnail at the row's start on narrow lists, and the hover reveal that rises out
  // of the row on wide lists with a fine pointer. Include the 52rem row breakpoint explicitly.
  const portfolioIndexLayouts = [
    { name: 'narrow', width: 375 },
    { name: 'mid single-column', width: 700 },
    { name: 'mid two-column', width: 768 },
    { name: 'wide', width: 1280 }
  ] as const

  for (const layout of portfolioIndexLayouts) {
    test(`index project images use the intended ${layout.name} aspect ratios`, async ({ page }) => {
      await page.setViewportSize({ height: 900, width: layout.width })
      // The wide reveal scales and turns into place; reduced motion shows it at rest.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/portfolio/')

      const clientRow = page.locator('#selected-work [data-portfolio-row]').first()
      const independentRow = page.locator('#independent-builds [data-portfolio-row]').first()
      const clientImage = clientRow.locator('[data-portfolio-row-thumb] img')
      const independentImage = independentRow.locator('[data-portfolio-row-thumb] img')

      await clientRow.hover()
      await expectImageLoaded(clientImage)
      await independentRow.hover()
      await expectImageLoaded(independentImage)

      await expectImageAspectRatio(clientImage, 16 / 9, 4 / 3)
      await expectImageAspectRatio(independentImage, 16 / 9, 4 / 3)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(layout.width)
    })
  }

  test('project page images use the intended aspect ratios without overflow', async ({ page }) => {
    await page.setViewportSize({ height: 720, width: 1280 })
    await page.goto('/portfolio/smith-commerce/')

    const projectHero = page.locator('[data-case-cover] [data-case-screen="desktop"]')
    const phone = page.locator('[data-case-cover] [data-case-screen="phone"]')

    await expectImageLoaded(projectHero)
    await expectImageLoaded(phone)

    await expectImageAspectRatio(projectHero, 16 / 10)
    await expectImageAspectRatio(phone, 780 / 1688)

    // Related case studies (CaseRelated) frame their 16:9 covers at 4:3 on every width.
    const relatedImage = page.locator('[data-case-related-card] img').first()

    await expectImageLoaded(relatedImage)

    await expectImageAspectRatio(relatedImage, 16 / 9, 4 / 3)

    await page.setViewportSize({ height: 812, width: 375 })
    await expect(relatedImage).toBeVisible()
    await expectImageAspectRatio(relatedImage, 16 / 9, 4 / 3)

    const mobileLayout = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth
    }))

    expect(mobileLayout.scrollWidth).toBeLessThanOrEqual(mobileLayout.viewportWidth)

    await page.getByRole('button', { name: 'Switch theme' }).click()

    const alternateThemeLayout = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth
    }))

    expect(alternateThemeLayout.scrollWidth).toBeLessThanOrEqual(alternateThemeLayout.viewportWidth)
  })

  if (shouldRunVisualSnapshots) {
    test('index should match visual snapshot', async ({ page }) => {
      // The entrance motion renders at rest, so the capture never lands mid-rise.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('/portfolio/')
      await expect(page).toHaveScreenshot('portfolio-index.png')
    })
  }

  test('project with case study frontmatter shows the summary chapters', async ({ page }) => {
    await page.goto('/portfolio/datagran/')

    const summary = page.getByRole('region', { name: 'Case study summary' })
    await expect(summary).toBeVisible()
    await expect(summary.getByRole('heading', { level: 2 })).toHaveAccessibleName('Case study')
    await expect(summary.getByRole('heading', { level: 3 })).toHaveText(['Problem', 'Approach', 'Outcome', 'Metrics'])
    await expect(summary.getByRole('listitem')).toHaveCount(4)

    await page.goto('/portfolio/auth/')
    const authSummary = page.getByRole('region', { name: 'Case study summary' })
    await expect(authSummary.getByRole('heading', { level: 3 })).toHaveText(['Problem', 'Approach', 'Outcome'])
    await expect(authSummary.getByRole('listitem')).toHaveCount(3)

    await page.goto('/portfolio/smith-commerce/')
    await expect(page.getByRole('region', { name: 'Case study summary' })).toHaveCount(0)
  })

  test('single project page should load correctly', async ({ page }) => {
    // Navigate to a known project
    const slug = 'eslint-config-santi020k'
    await page.goto(`/portfolio/${slug}/`)

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('main article').first()).toBeVisible()
    await openProjectContents(page)
    await expect(page.getByRole('navigation', { name: 'Table of contents' })).toBeVisible()

    const readingProgress = page.getByRole('progressbar', { name: 'Reading progress' })

    await expect(readingProgress).toBeVisible()
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight)
    })
    await expect.poll(async () => Number(await readingProgress.getAttribute('aria-valuenow'))).toBeGreaterThan(90)

    // Accessibility audit
    await expect(page.locator('body')).toBeVisible()
    await expectNoUnexpectedAccessibilityViolations(page)
  })

  if (shouldRunVisualSnapshots) {
    test('single project page should match visual snapshot', async ({ page }) => {
      const slug = 'eslint-config-santi020k'
      // The entrance motion renders at rest, so the capture never lands mid-rise.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`/portfolio/${slug}/`)
      await expect(page).toHaveScreenshot('portfolio-project.png')
    })
  }
})
