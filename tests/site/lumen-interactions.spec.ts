import { expect, type Page, test } from '@playwright/test'

test('resume print styles hide the Lumen skip link', async ({ page }) => {
  await page.goto('/resume/')

  const skipLink = page.locator('[data-slot="skip-link"]')

  await expect(skipLink).toHaveCount(1)
  await page.emulateMedia({ media: 'print' })
  await expect(skipLink).toBeHidden()
})

// v6 replaced the v5 organization carousel and its selector buttons with chapter panels in
// chronological order (first role to current): each
// organization is one case-study link in a native horizontal scroller (pinned on wide desktops).
test.describe('Organization chapter links', () => {
  const chapterLinks = (page: Page) => page.locator('#about-organizations [data-about-chapter] > a')
  const scrollerOffset = (page: Page) =>
    page.locator('[data-about-chapters-viewport]').evaluate(element => element.scrollLeft)

  test('organization chapters are case-study links with accessible names and 44px targets', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 })
    await page.goto('/about/')

    const links = chapterLinks(page)

    await expect(links).toHaveCount(9)
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', /^\/portfolio\/[^/]+\/$/u)
      await expect(link).toHaveAccessibleName(/\S/u)
      const box = await link.boundingBox()

      expect(box?.width).toBeGreaterThanOrEqual(44)
      expect(box?.height).toBeGreaterThanOrEqual(44)
    }
  })

  test('keyboard focus keeps the focused organization in view at either end', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/about/')

    const links = chapterLinks(page)
    const first = links.first()
    const last = links.last()

    await expect(first).toHaveAttribute('href', '/portfolio/nebular/')
    await expect(last).toHaveAttribute('href', '/portfolio/smith-commerce/')
    await last.focus()
    await expect(last).toBeFocused()
    await expect(last).toBeInViewport()
    await expect.poll(() => scrollerOffset(page)).toBeGreaterThan(0)
    await first.focus()
    await expect(first).toBeFocused()
    await expect(first).toBeInViewport()
    await expect.poll(() => scrollerOffset(page)).toBe(0)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/portfolio/nebular/')
  })
})

test.describe('Blog topic filter aria-current semantics', () => {
  test('marks "All posts" as the current page on the unfiltered blog index', async ({ page }) => {
    await page.goto('/blog/')

    const filter = page.locator('[data-blog-tag-filter]')
    const allPosts = filter.getByRole('link', { name: 'All posts' })

    await expect(allPosts).toHaveAttribute('aria-current', 'page')
    await expect(allPosts).toHaveAttribute('href', '/blog/')

    const tagLinks = filter.getByRole('link').filter({ hasNotText: 'All posts' })
    const tagCount = await tagLinks.count()

    expect(tagCount).toBeGreaterThan(0)

    for (const link of await tagLinks.all()) await expect(link).not.toHaveAttribute('aria-current')
  })

  test('uses related destinations without repeating the current archive as a selected link', async ({ page }) => {
    await page.goto('/blog/tags/react/')

    const related = page.getByRole('navigation', { name: 'Related topics' })

    await expect(related.getByRole('link')).toHaveCount(4)
    await expect(related.locator('[aria-current]')).toHaveCount(0)
    await expect(related.locator('a[href="/blog/tags/react/"]')).toHaveCount(0)
    await expect(page.locator('[data-topic-archive-blog]')).toHaveAttribute('href', '/blog/')
  })
})

test.describe('CodeTabs keyboard navigation and preference persistence', () => {
  const postPath = '/blog/development-workflow-with-husky-for-next-js-eslint-and-vitest-integration/'

  test('arrow keys move selection with a looped roving tabindex', async ({ page }) => {
    await page.goto(postPath)

    const installTabs = page.getByRole('tablist', {
      name: 'Choose a package manager to install the development dependencies'
    })
    const npmTab = installTabs.getByRole('tab', { exact: true, name: 'npm' })
    const yarnTab = installTabs.getByRole('tab', { name: 'yarn' })
    const bunTab = installTabs.getByRole('tab', { name: 'Bun' })

    await expect(npmTab).toHaveAttribute('aria-selected', 'true')

    await npmTab.focus()
    await page.keyboard.press('ArrowRight')

    await expect(yarnTab).toHaveAttribute('aria-selected', 'true')
    await expect(yarnTab).toBeFocused()

    await page.keyboard.press('ArrowLeft')
    await expect(npmTab).toHaveAttribute('aria-selected', 'true')

    // Looping backwards past the first tab should wrap to the last one.
    await page.keyboard.press('ArrowLeft')
    await expect(bunTab).toHaveAttribute('aria-selected', 'true')
    await expect(bunTab).toBeFocused()
  })

  test('persists the selected package manager, syncs other tab groups, and survives a reload', async ({ page }) => {
    await page.goto(postPath)

    const installTabs = page.getByRole('tablist', {
      name: 'Choose a package manager to install the development dependencies'
    })
    const prepareTabs = page.getByRole('tablist', {
      name: 'Choose a package manager to prepare the Husky hooks'
    })

    await installTabs.getByRole('tab', { name: 'pnpm' }).click()

    await expect(installTabs.getByRole('tab', { name: 'pnpm' })).toHaveAttribute('aria-selected', 'true')
    await expect(prepareTabs.getByRole('tab', { name: 'pnpm' })).toHaveAttribute('aria-selected', 'true')

    const storedValue = await page.evaluate(() => localStorage.getItem('preferred-package-manager'))
    expect(storedValue).toBe('pnpm')

    await page.reload()

    await expect(installTabs.getByRole('tab', { name: 'pnpm' })).toHaveAttribute('aria-selected', 'true')
    await expect(prepareTabs.getByRole('tab', { name: 'pnpm' })).toHaveAttribute('aria-selected', 'true')
  })
})
