import { expect, type Page, test } from '@playwright/test'

const searchEntries = [
  { title: 'Astro islands', type: 'post', path: '/blog/astro-islands/' },
  { title: 'Astro content', type: 'post', path: '/blog/astro-content/' },
  { title: 'Astro images', type: 'post', path: '/blog/astro-images/' },
  { title: 'React hooks', type: 'post', path: '/blog/react-hooks/' }
].map(entry => ({ ...entry, description: `${entry.title} notes`, tags: [entry.title.split(' ')[0]] }))

const openingNames = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .flatMap(animation =>
        animation instanceof CSSAnimation && animation.animationName.startsWith('site-search-')
          ? [animation.animationName]
          : []
      )
  )

const entering = (page: Page) => page.locator('#site-search-results [data-site-search-enter]')

test.beforeEach(async ({ page }) => {
  await page.route('**/search-index.json', route => route.fulfill({ json: searchEntries }))
})

const openAndClose = async (page: Page) => {
  await page.locator('[data-site-search-trigger]').click()

  const names = await openingNames(page)

  await expect(page.locator('#site-search-title')).toHaveAccessibleName('Search')
  await page.keyboard.press('Escape')
  await expect(page.locator('#site-search-dialog')).not.toHaveAttribute('open')

  return names
}

test('the opening replays on every open', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')

  const opening = expect.arrayContaining(['site-search-letter-rise', 'site-search-field-open', 'site-search-rise'])

  expect(await openAndClose(page)).toEqual(opening)
  expect(await openAndClose(page)).toEqual(opening)
})

test('only rows that were not already showing rise in', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.locator('[data-site-search-trigger]').click()

  const input = page.locator('#site-search-input')
  const results = page.locator('[data-site-search-result]')

  await input.fill('Astro')
  await expect(results).toHaveCount(3)
  await expect(entering(page)).toHaveCount(3)

  // The same three results: drawn in place.
  await input.fill('Astro ')
  await expect(results).toHaveCount(3)
  await expect(entering(page)).toHaveCount(0)

  await input.fill('hooks')
  await expect(results).toHaveCount(1)
  await expect(entering(page)).toHaveCount(1)
})

test('reduced motion opens the dialog at rest', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.locator('[data-site-search-trigger]').click()
  await page.locator('#site-search-input').fill('Astro')
  await expect(page.locator('[data-site-search-result]')).toHaveCount(3)

  expect(await openingNames(page)).toEqual([])
})
