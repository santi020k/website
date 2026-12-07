import { expect, type Page, test } from '@playwright/test'

const brokenIn = (page: Page, selector: string, pattern: string) =>
  page.locator(selector).evaluateAll(
    (elements, source) =>
      elements.flatMap(element => {
        const broken: string[] = []
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          for (const match of (node.textContent ?? '').matchAll(new RegExp(source, 'gu'))) {
            const range = document.createRange()
            range.setStart(node, match.index)
            range.setEnd(node, match.index + match[0].length)
            const rects = [...range.getClientRects()].filter(rect => rect.width > 0)
            if (new Set(rects.map(rect => Math.round(rect.y))).size > 1) broken.push(match[0])
          }
        }
        return broken
      }),
    pattern
  )

test('supports', async ({ page }) => {
  await page.goto('/')
  console.log(
    'SUPPORTS',
    await page.evaluate(() => ({
      pretty: CSS.supports('text-wrap', 'pretty'),
      prettyStyle: CSS.supports('text-wrap-style', 'pretty'),
      balance: CSS.supports('text-wrap', 'balance')
    }))
  )
})

for (const route of ['/portfolio/smith-commerce/', '/portfolio/lumen-ui/', '/es/portfolio/smith-commerce/'])
test(`related-work heading with wrap ${route}`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(route)
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%'
  })
  await page.evaluate(() => document.fonts.ready)
  const selector = '[data-case-related]'
  console.log('RELATED before', route, await brokenIn(page, selector, '[\\p{L}0-9@.]+'))
  await page.addStyleTag({
    content:
      '@media (max-width: 480px) { @supports not (text-wrap: pretty) { [data-mono-head][data-size="statement"] > :is(h2, h3) { text-wrap: wrap; } } }'
  })
  console.log('RELATED after', route, await brokenIn(page, selector, '[\\p{L}0-9@.]+'), await page.locator('[data-case-related] [data-mono-head] > h2').evaluate(element => getComputedStyle(element).textWrap))
})

test('fragment heading widths', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 1000 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/portfolio/smith-commerce/')
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%'
  })
  await page.evaluate(() => document.fonts.ready)
  const data = await page.locator('[data-project-section-heading] h3').evaluateAll(elements =>
    elements
      .filter(element => /purchasing|contributed/u.test(element.textContent ?? ''))
      .map(element => {
        const clone = element.cloneNode(true)
        if (!(clone instanceof HTMLElement)) throw new Error('clone')
        clone.style.whiteSpace = 'nowrap'
        clone.style.width = 'max-content'
        element.parentElement?.append(clone)
        const measure = (root: Element, word: string) => {
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const index = (node.textContent ?? '').indexOf(word)
            if (index >= 0) {
              const range = document.createRange()
              range.setStart(node, index)
              range.setEnd(node, index + word.length)
              return [...range.getClientRects()].map(rect => rect.width)
            }
          }
          return []
        }
        const word = /purchasing/u.test(element.textContent ?? '') ? 'purchasing' : 'contributed'
        const context = document.createElement('canvas').getContext('2d')
        const style = getComputedStyle(element)
        if (!context) throw new Error('ctx')
        context.font = style.font
        const result = {
          word,
          container: element.parentElement?.getBoundingClientRect().width,
          split: measure(element, word),
          whole: measure(clone, word),
          canvas: context.measureText(word).width + (Number.parseFloat(style.letterSpacing) || 0) * word.length,
          wrap: style.textWrap
        }
        clone.remove()
        element.style.textWrap = 'wrap'
        const plain = measure(element, word)
        element.style.textWrap = ''
        return { ...result, plainWrap: plain }
      })
  )
  console.log('FRAGMENT', JSON.stringify(data))
})

test('history headings with wrap', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 900 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/history/')
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%'
  })
  await expect.poll(() => page.evaluate(() => document.fonts.status)).toBe('loaded')
  const selector = '[data-profile-index], [data-history-era] h2, [data-history-era-captures] figcaption, [data-history-note-copy]'
  console.log('HISTORY before', await brokenIn(page, selector, '[A-Za-z0-9]+'), await page.locator('[data-history-era] h2').first().evaluate(element => [getComputedStyle(element).hyphens, getComputedStyle(element).textWrap]))
  await page.evaluate(() => {
    const style = document.createElement('style')
    style.textContent = '@supports not (text-wrap: pretty) { [data-history-era-copy] h2 { text-wrap: wrap; hyphens: manual; } }'
    document.head.append(style)
  })
  console.log('HISTORY after', await brokenIn(page, selector, '[A-Za-z0-9]+'))
  await context.close()
})

test('footer wordmark nowrap', async ({ page }) => {
  await page.goto('/about/')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 1000 })
  await page.evaluate(async () => {
    document.documentElement.style.fontSize = '200%'
    await document.fonts.ready
  })
  const selector = '[data-site-footer] .maker-footer-wordmark'
  console.log('FOOTER before', await brokenIn(page, selector, '[\\p{L}]+'))
  await page.locator(selector).evaluate(element => {
    if (element instanceof HTMLElement) element.style.whiteSpace = 'nowrap'
  })
  console.log('FOOTER after class', await brokenIn(page, selector, '[\\p{L}]+'), await page.locator(selector).evaluate(element => [getComputedStyle(element).whiteSpace, element.getBoundingClientRect().right, element.parentElement?.getBoundingClientRect().right]))
})
