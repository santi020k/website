import { expect, test } from '@playwright/test'

import type { SearchIndexEntry } from '../../src/types/search'
import { isSearchEntry, rankSearchEntries } from '../../src/utils/search'

// These projects show a short name on the site. Their fuller names still appear in browser tabs and
// search results, so readers can search for them here and see them in what they share.
const projects = [
  { fullName: '@santi020k/og', query: 'santi020k og', slug: 'og', title: 'OG' },
  { fullName: 'Quality by santi020k', query: 'santi020k quality', slug: 'quality', title: 'Quality' },
  { fullName: 'Santi020k Auth', query: 'santi020k auth', slug: 'auth', title: 'Auth' },
  { fullName: 'Stickers by Santi020k', query: 'santi020k stickers', slug: 'stickers', title: 'Stickers' }
]

for (const prefix of ['', '/es']) {
  test(`site search finds the short project names by their fuller names at ${prefix || '/'}`, async ({ request }) => {
    const response = await request.get(`${prefix}/search-index.json`)
    const index: unknown = await response.json()
    const { origin } = new URL(response.url())
    const isEntry = (entry: unknown): entry is SearchIndexEntry => isSearchEntry(entry, origin)
    const entries = Array.isArray(index) ? index.filter(isEntry) : []

    for (const { fullName, query, slug, title } of projects) {
      for (const search of [title, fullName, query]) {
        expect(rankSearchEntries(entries, search)[0], `"${search}" finds ${title} first`).toMatchObject({
          path: `${prefix}/portfolio/${slug}/`,
          title
        })
      }
    }
  })

  for (const { fullName, slug } of projects) {
    test(`${prefix}/portfolio/${slug}/ shares its fuller name`, async ({ page }) => {
      await page.goto(`${prefix}/portfolio/${slug}/`)
      const share = page.locator('[data-share-platforms]')
      const links = await Promise.all(
        ['x.com', 'whatsapp.com'].map(host => share.locator(`a[href*="${host}"]`).getAttribute('href'))
      )

      for (const href of links) expect(new URL(href ?? '').searchParams.get('text')).toContain(fullName)
    })
  }
}
