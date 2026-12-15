import { expect, test } from '@playwright/test'
import { z } from 'astro/zod'

const publishedGroups = [
  {
    id: 'developer-tools',
    title: 'Developer tools',
    projects: [
      'lumen-ui',
      'astro-doctor',
      'dep-beacon',
      'eslint-config-basic',
      'eslint-config-santi020k',
      'og',
      'pawl',
      'quality',
      'santi020k-theme'
    ]
  },
  {
    id: 'apps',
    title: 'Apps',
    projects: ['postlens', 'between-contractions', 'roadscore', 'coolstead', 'aaronmgz']
  },
  { id: 'experiments', title: 'Experiments', projects: ['auth'] }
] as const

const collectionSchema = z.object({
  '@type': z.literal('CollectionPage'),
  mainEntity: z.object({
    numberOfItems: z.number(),
    itemListElement: z.array(z.object({ position: z.number(), url: z.url() }))
  })
})

test('purpose groups show every published personal project once and match structured data', async ({ page }) => {
  await page.goto('/projects/')
  const navigation = page.locator('[data-mono-stage]').getByRole('navigation', { name: 'Browse projects by purpose' })
  await expect(navigation.getByRole('link')).toHaveCount(3)
  await expect(page.locator('[data-project-purpose-group]')).toHaveCount(3)

  for (const group of publishedGroups) {
    const section = page.getByRole('region', { name: group.title, exact: true })
    const link = navigation.locator(`a[href="#${group.id}"]`)
    await expect(link).toContainText(group.title)
    await expect(link).toContainText(String(group.projects.length))
    await expect(section.getByRole('heading', { name: group.title, level: 2 })).toBeVisible()
    await expect(section.getByRole('heading', { level: 3 })).toHaveCount(group.projects.length)
    const destinations = await section
      .locator('a[data-project-card]')
      .evaluateAll(links => links.map(item => item.getAttribute('href')).sort())
    expect(destinations).toEqual(group.projects.map(id => `/portfolio/${id}/`).sort())
  }

  const cards = page.locator('[data-project-stack-item]')
  await expect(cards).toHaveCount(15)
  await expect(cards.first().getByRole('heading')).toHaveText('Lumen UI')
  await expect(page.getByRole('heading', { name: 'Workscene', exact: true })).toHaveCount(0)
  await expect(page.locator('[data-mono-stage-meta]')).toContainText('15 personal projects')

  const visibleDestinations = await cards
    .locator('[data-project-card]')
    .evaluateAll(links => links.map(link => (link instanceof HTMLAnchorElement ? link.pathname : '')))
  expect(new Set(visibleDestinations).size).toBe(15)
  const archive = page.getByRole('region', { name: 'Archived projects', exact: true })
  await expect(archive.getByRole('link', { name: /Snake/u })).toHaveAttribute('href', '/portfolio/snake/')
  const scripts = await page.locator('script[type="application/ld+json"]').allTextContents()
  const values = scripts.map((script): unknown => JSON.parse(script))
  const parsed = collectionSchema.parse(values.find(value => collectionSchema.safeParse(value).success))

  expect(parsed.mainEntity.numberOfItems).toBe(16)
  expect(parsed.mainEntity.itemListElement.map(item => new URL(item.url).pathname)).toEqual([
    ...visibleDestinations,
    '/portfolio/snake/'
  ])
  expect(parsed.mainEntity.itemListElement.every(item => new URL(item.url).origin === 'https://santi020k.com')).toBe(
    true
  )
  expect(parsed.mainEntity.itemListElement.map(item => item.position)).toEqual(
    Array.from({ length: 16 }, (_, index) => index + 1)
  )
})

for (const prefix of ['', '/es']) {
  test(`the archived game links to the arcade from ${prefix}/portfolio/`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`${prefix}/portfolio/`)
    await page.locator(`a[href="${prefix}/projects/#archive"]`).click()
    await expect(page).toHaveURL(`${prefix}/projects/#archive`)
    await expect(page.locator('#archive [data-archive-mark]')).toBeVisible()
    await page.locator('#archive [data-portfolio-row]').click()
    await expect(page).toHaveURL(`${prefix}/portfolio/snake/`)
    await expect(page.locator('[data-case-mark]')).toBeVisible()
    await expect(page.locator('[data-case-back]')).toHaveAttribute('href', `${prefix}/projects/#archive`)
    await expect(page.locator('[data-case-fact="status"] dd')).toHaveText(prefix ? 'Archivado' : 'Archived')
    const game = page.locator('[data-case-actions] a[href="https://snake.santi020k.com/"]')
    await expect(game).toBeVisible()
    await expect(game).toHaveAttribute('target', '_blank')
  })
}

test('purpose links support keyboard navigation and retain all projects', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/projects/')
  const links = page.getByRole('navigation', { name: 'Browse projects by purpose' }).getByRole('link')
  await links.first().focus()
  await expect(links.first()).toBeFocused()
  await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
  await expect(links.nth(1)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/projects\/#apps$/u)
  await expect(page.getByRole('region', { name: 'Apps', exact: true })).toBeFocused()
  await expect(page.locator('[data-project-stack-item]')).toHaveCount(15)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, reducedMotion: 'reduce' })

  for (const { prefix, navigationLabel, experimentLabel, caseStudyLabel } of [
    {
      prefix: '',
      navigationLabel: 'Browse projects by purpose',
      experimentLabel: 'Experiments',
      caseStudyLabel: 'View case study'
    },
    {
      prefix: '/es',
      navigationLabel: 'Explorar proyectos por propósito',
      experimentLabel: 'Experimentos',
      caseStudyLabel: 'Ver caso de estudio'
    }
  ]) {
    test(`purpose links and every project remain available with localized accessible names at ${prefix || '/'}`, async ({
      page
    }) => {
      await page.goto(`${prefix}/projects/`)
      await expect(page.locator('#archive [data-portfolio-row]')).toHaveAttribute('href', `${prefix}/portfolio/snake/`)
      const navigation = page.locator('[data-mono-stage]').getByRole('navigation', { name: navigationLabel })
      await navigation.getByRole('link', { name: new RegExp(experimentLabel, 'u') }).click()
      await expect(page).toHaveURL(`${prefix}/projects/#experiments`)
      const experiment = page.getByRole('region', { name: experimentLabel, exact: true })
      await expect(experiment.getByRole('heading', { name: 'Santi020k Auth', level: 3 })).toBeVisible()
      const cards = page.locator('[data-project-stack-item]')
      await expect(cards).toHaveCount(15)
      // Each card is one link named by its title, year, and description; the pointer label
      // ("View case study") is localized with the page.
      for (const card of await cards.all()) {
        const title = await card.getByRole('heading', { level: 3 }).innerText()
        const link = card.locator('[data-project-card]')
        await expect(link).toHaveAttribute('data-mono-cursor', caseStudyLabel)
        await expect(link).toHaveAccessibleName(new RegExp(`^${title} \\d{4} \\S`, 'u'))
      }
      await experiment.getByRole('link', { name: /^Santi020k Auth \d{4} /u }).click()
      await expect(page).toHaveURL(`${prefix}/portfolio/auth/`)
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Santi020k Auth')
    })
  }
})
