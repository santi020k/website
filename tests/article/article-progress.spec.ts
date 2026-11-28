import { expect, type Page, test } from '@playwright/test'

import { waitForReadingRuntime } from '../helpers/rendering'

const article = '/blog/responsive-design-standards-that-scale-across-components/'
const nextArticle = '/blog/code-standards-that-scale-with-a-team/'

test.use({ reducedMotion: 'reduce' })

const scrollThroughArticle = async (page: Page, fraction: number) => {
  await waitForReadingRuntime(page)
  const layoutIsStable = () =>
    page.locator('#article-content').evaluate(async element => {
      await document.fonts.ready
      const before = element.getBoundingClientRect()
      const top = before.top + scrollY

      // Let resize observers and their queued layout updates finish before measuring the fraction.
      await new Promise<void>(resolve => {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            resolve()
          })
        )
      })
      const after = element.getBoundingClientRect()

      return after.height === before.height && after.top + scrollY === top
    })

  await expect.poll(layoutIsStable).toBe(true)

  await page.locator('#article-content').evaluate((element, position) => {
    const bounds = element.getBoundingClientRect()
    const end = bounds.bottom + scrollY - innerHeight
    const padding = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
    const start = Math.min(bounds.top + scrollY - padding, end)

    window.scrollTo({ top: start + (end - start) * position, behavior: 'instant' })
  }, fraction)
}

test.beforeEach(async ({ page }) => {
  await page.route('https://giscus.app/**', route => route.abort())
})

for (const width of [320, 1440]) {
  for (const theme of ['light', 'dark'] as const) {
    for (const textSize of [100, 200]) {
      test(`article progress ends with the prose at ${width}px, ${textSize}% text, ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 1000 })
        await page.emulateMedia({ colorScheme: theme })
        await page.goto(article)
        await page.evaluate(async size => {
          document.documentElement.style.fontSize = `${size}%`
          await document.fonts.ready
        }, textSize)
        const progress = page.getByRole('progressbar', { name: 'Reading progress', exact: true })

        await expect(progress).toHaveCount(1)
        await expect(progress).toHaveAttribute('aria-valuenow', '0')
        await scrollThroughArticle(page, 0)
        await expect(progress).toHaveAttribute('aria-valuenow', '0')
        await scrollThroughArticle(page, 0.5)
        await expect(progress).toHaveAttribute('aria-valuenow', '50')
        await scrollThroughArticle(page, 1)
        await expect(progress).toHaveAttribute('aria-valuenow', '100')
        const indicatorPercent = () =>
          progress.evaluate(element => {
            const bar = element.firstElementChild
            if (!bar) throw new Error('The reading indicator is missing')
            return Math.round((bar.getBoundingClientRect().width / element.getBoundingClientRect().width) * 100)
          })

        await expect.poll(indicatorPercent).toBe(100)
        const beforeEnd = await page.evaluate(() => scrollY)

        await page.keyboard.press('End')
        // The key scrolls by a delta that can land after a fragment jump. Wait for it to
        // settle so Back to top is not carried back down by the pending scroll.
        const endScrollSettled = () =>
          page.evaluate(
            start =>
              new Promise<boolean>(resolve => {
                const position = scrollY

                requestAnimationFrame(() =>
                  requestAnimationFrame(() => {
                    resolve(position > start && scrollY === position)
                  })
                )
              }),
            beforeEnd
          )

        await expect.poll(endScrollSettled).toBe(true)
        await expect(progress).toHaveAttribute('aria-valuenow', '100')
        // v6 returns to the top through the floating control rather than a page-end link.
        const floatingReturn = page.getByRole('button', { name: 'Scroll back to top', exact: true })

        await expect(floatingReturn).toBeVisible()
        await floatingReturn.click()
        await expect(progress).toHaveAttribute('aria-valuenow', '0')
      })
    }
  }
}

test('progress responds to content reflow, short articles, and empty content', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(article)
  await page.evaluate(() => document.fonts.ready)
  const progress = page.getByRole('progressbar', { name: 'Reading progress', exact: true })
  const content = page.locator('#article-content')

  await scrollThroughArticle(page, 0.5)
  await expect(progress).toHaveAttribute('aria-valuenow', '50')
  await content.evaluate(element => {
    const addition = document.createElement('p')
    addition.textContent = 'Additional article content.'
    addition.style.height = '1000px'
    element.append(addition)
  })
  await expect.poll(async () => Number(await progress.getAttribute('aria-valuenow'))).toBeLessThan(50)
  await content.evaluate(element => {
    const paragraph = document.createElement('p')
    paragraph.textContent = 'A short article that fits in one viewport.'
    element.replaceChildren(paragraph)
  })
  await content.scrollIntoViewIfNeeded()
  await expect(progress).toHaveAttribute('aria-valuenow', '100')
  await content.evaluate(element => {
    element.replaceChildren()
  })
  await expect(progress).toHaveAttribute('aria-valuenow', '0')
})

test('progress recalculates after resizing the reading viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(article)
  await page.evaluate(() => document.fonts.ready)
  const progress = page.getByRole('progressbar', { name: 'Reading progress', exact: true })

  await scrollThroughArticle(page, 0.5)
  await expect(progress).toHaveAttribute('aria-valuenow', '50')
  await page.setViewportSize({ width: 320, height: 844 })
  await expect.poll(async () => Number(await progress.getAttribute('aria-valuenow'))).toBeLessThan(50)
  // Resize observers can add overflow cues after progress first reacts to the new viewport.
  const progressAtEnd = async () => {
    await scrollThroughArticle(page, 1)

    return progress.getAttribute('aria-valuenow')
  }

  await expect.poll(progressAtEnd).toBe('100')
})

test('article targets reconnect after client navigation and restored history', async ({ page }) => {
  await page.goto(`${article}#the-outcome-we-actually-want`)
  const progress = page.getByRole('progressbar', { name: 'Reading progress', exact: true })
  const timeOrigin = await page.evaluate(() => performance.timeOrigin)

  await expect(progress).toHaveAttribute('aria-valuenow', '100')
  await page.getByRole('link', { name: /^Code Standards That Scale With a Team Next in series$/u }).click()
  await expect(page).toHaveURL(nextArticle)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Code Standards That Scale With a Team', exact: true })
  ).toBeVisible()
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(timeOrigin)
  await expect(progress).toHaveAttribute('aria-valuenow', '0')
  await scrollThroughArticle(page, 1)
  await expect(progress).toHaveAttribute('aria-valuenow', '100')
  await page.goBack()
  await expect(page).toHaveURL(`${article}#the-outcome-we-actually-want`)
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Responsive Design Standards That Scale Across Components',
      exact: true
    })
  ).toBeVisible()
  await expect(progress).toHaveAttribute('aria-valuenow', '100')
  await scrollThroughArticle(page, 0.5)
  await expect(progress).toHaveAttribute('aria-valuenow', '50')
})

const expectDocumentProgress = async (page: Page) => {
  await page.evaluate(() => document.fonts.ready)
  const progress = page.getByRole('progressbar', { name: 'Reading progress', exact: true })

  await waitForReadingRuntime(page)

  await page.evaluate(() => {
    scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) / 2, behavior: 'instant' })
  })
  await expect(progress).toHaveAttribute('aria-valuenow', '50')
  const progressAtDocumentEnd = async () => {
    await page.evaluate(() => {
      scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
    })
    return progress.getAttribute('aria-valuenow')
  }

  await expect.poll(progressAtDocumentEnd).toBe('100')
}

test('projects preserve document progress', async ({ page }) => {
  await page.goto('/portfolio/lumen-ui/')
  await expect(page.getByRole('progressbar', { name: 'Reading progress', exact: true })).not.toHaveAttribute(
    'data-ui-scroll-progress-target'
  )
  await expectDocumentProgress(page)
})

test('a missing target falls back to document progress', async ({ page }) => {
  await page.goto(article)
  await page.getByRole('progressbar', { name: 'Reading progress', exact: true }).evaluate(element => {
    element.setAttribute('data-ui-scroll-progress-target', 'missing-article')
  })
  await expectDocumentProgress(page)
  await expect(page.getByRole('progressbar', { name: 'Reading progress', exact: true })).toHaveAttribute(
    'aria-valuenow',
    '100'
  )
})
