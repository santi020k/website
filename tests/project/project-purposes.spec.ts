import { expect, test } from '@playwright/test'
import { z } from 'astro/zod'

// Each list runs in relevance order (relevanceWeight, then the most recent start).
const publishedGroups = [
  {
    id: 'developer-tools',
    title: 'Developer tools',
    projects: [
      'lumen-ui',
      'astro-doctor',
      'auth',
      'og',
      'pawl',
      'quality',
      'lumen-dots',
      'tilde',
      'way',
      'vdiff',
      'commitprompt',
      'santi020k-theme',
      'dep-beacon'
    ]
  },
  {
    id: 'apps',
    title: 'Apps',
    projects: ['postlens', 'between-contractions', 'roadscore', 'doppel', 'coolstead', 'aaronmgz', 'stickers']
  },
  {
    id: 'personal-tools',
    title: 'Personal tools',
    projects: ['site', 'edge']
  }
] as const

// Community work sits between the purpose chapters and the archive, by the same relevance order.
const communitySlugs = ['el-culto', 'react-js-colombia']

const archivedSlugs = [
  'eslint-config-basic',
  'workscene',
  'unsaid',
  'nomad-counter',
  'snake',
  'file-manager',
  'eslint-config-santi020k'
]
const showcaseCount = publishedGroups.reduce((total, group) => total + group.projects.length, 0)
// Community work uses the same posters and stays outside the count of personal projects.
const posterCount = showcaseCount + communitySlugs.length

const collectionSchema = z.object({
  '@type': z.literal('CollectionPage'),
  mainEntity: z.object({
    numberOfItems: z.number(),
    itemListElement: z.array(z.object({ position: z.number(), url: z.url() }))
  })
})

test('purpose groups, community work and the archive show each entry once and match structured data', async ({
  page
}) => {
  await page.goto('/projects/')
  const navigation = page.locator('[data-mono-stage]').getByRole('navigation', { name: 'Browse projects by purpose' })
  await expect(navigation.getByRole('link')).toHaveCount(publishedGroups.length)
  await expect(page.locator('[data-project-purpose-group]')).toHaveCount(publishedGroups.length)

  await Promise.all(
    publishedGroups.map(async group => {
      const section = page.getByRole('region', { name: group.title, exact: true })
      const link = navigation.locator(`a[href="#${group.id}"]`)
      await expect(link).toContainText(group.title)
      await expect(link).toContainText(String(group.projects.length))
      await expect(section.getByRole('heading', { name: group.title, level: 2 })).toBeVisible()
      await expect(section.getByRole('heading', { level: 3 })).toHaveCount(group.projects.length)
      const destinations = await section
        .locator('a[data-project-card]')
        .evaluateAll(links => links.map(item => item.getAttribute('href')))
      expect(destinations).toEqual(group.projects.map(id => `/portfolio/${id}/`))
    })
  )

  await expect(page.locator('[data-project-stack-item]')).toHaveCount(posterCount)
  const cards = page.locator('[data-project-purpose-group] [data-project-stack-item]')
  await expect(cards).toHaveCount(showcaseCount)
  await expect(cards.first().getByRole('heading')).toHaveText('Lumen UI')
  // An archived project leaves the posters for the archive list.
  await expect(cards.getByRole('heading', { name: 'Workscene', exact: true })).toHaveCount(0)
  await expect(page.locator('#archive').getByRole('heading', { name: 'Workscene', exact: true })).toHaveCount(1)
  await expect(page.locator('[data-mono-stage-meta]')).toContainText(`${showcaseCount} personal projects`)

  const visibleDestinations = await cards
    .locator('[data-project-card]')
    .evaluateAll(links => links.map(link => (link instanceof HTMLAnchorElement ? link.pathname : '')))
  const communityDestinations = await page
    .locator('#community a[data-project-card]')
    .evaluateAll(links => links.map(link => link.getAttribute('href')))
  expect(communityDestinations).toEqual(communitySlugs.map(id => `/portfolio/${id}/`))
  const archivedDestinations = await page
    .locator('#archive [data-portfolio-row]')
    .evaluateAll(links => links.map(link => link.getAttribute('href')))
  expect(archivedDestinations).toEqual(archivedSlugs.map(id => `/portfolio/${id}/`))
  // Every archived row leads with its project icon.
  await expect(page.locator('#archive [data-portfolio-row] [data-archive-mark]')).toHaveCount(archivedSlugs.length)
  const archive = page.getByRole('region', { name: 'Archived projects', exact: true })
  await expect(archive.getByRole('link', { name: /Snake/u })).toHaveAttribute('href', '/portfolio/snake/')
  const listedDestinations = [...visibleDestinations, ...communityDestinations, ...archivedDestinations]
  expect(new Set(listedDestinations).size).toBe(showcaseCount + communitySlugs.length + archivedSlugs.length)
  const scripts = await page.locator('script[type="application/ld+json"]').allTextContents()
  const values = scripts.map((script): unknown => JSON.parse(script))
  const parsed = collectionSchema.parse(values.find(value => collectionSchema.safeParse(value).success))

  expect(parsed.mainEntity.numberOfItems).toBe(listedDestinations.length)
  expect(parsed.mainEntity.itemListElement.map(item => new URL(item.url).pathname)).toEqual(listedDestinations)
  expect(parsed.mainEntity.itemListElement.every(item => new URL(item.url).origin === 'https://santi020k.com')).toBe(
    true
  )
  expect(parsed.mainEntity.itemListElement.map(item => item.position)).toEqual(
    Array.from({ length: listedDestinations.length }, (_, index) => index + 1)
  )
})

for (const prefix of ['', '/es']) {
  test(`an archive entry without an end date shows its start only at ${prefix}/portfolio/file-manager/`, async ({
    page
  }) => {
    await page.goto(`${prefix}/portfolio/file-manager/`)
    const timeline = page.locator('[data-case-fact="timeline"] dd')
    const label = prefix ? 'Archivado' : 'Archived'
    await expect(timeline.locator('time')).toHaveAttribute('datetime', '2024-03')
    await expect(timeline).toHaveText(prefix ? 'mar 2024' : 'Mar 2024')
    await expect(page.locator('[data-case-status="done"]')).toHaveText(label)
    await expect(page.locator('[data-context-meta]')).toContainText(label)
  })

  test(`vdiff links to the Mac download and its article at ${prefix}/portfolio/vdiff/`, async ({ page }) => {
    await page.goto(`${prefix}/portfolio/vdiff/`)
    await expect(page.locator('[data-case-status="live"]')).toHaveText(prefix ? 'Activo' : 'Active')
    await expect(page.locator('[data-context-meta]')).toContainText(prefix ? 'Proyecto activo' : 'Active project')
    await expect(page.locator('[data-project-context-lead] a[href="https://vdiff.santi020k.com/#install"]')).toHaveText(
      prefix ? 'Descarga vdiff para Mac' : 'Download vdiff for Mac'
    )
    await expect(page.locator('[data-project-story-pair] a')).toHaveAttribute(
      'href',
      `${prefix}/blog/vdiff-visual-review-for-astro/`
    )
    await expect(page.locator('[data-case-links] a[href="https://vdiff.santi020k.com/"]')).toHaveText(
      prefix ? 'Visitar Vdiff' : 'Visit Vdiff'
    )
  })

  test(`the archived game links to the arcade from ${prefix}/portfolio/`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`${prefix}/portfolio/`)
    await page.locator(`a[href="${prefix}/projects/#archive"]`).click()
    await expect(page).toHaveURL(`${prefix}/projects/#archive`)
    const snake = page.locator(`#archive [data-portfolio-row][href="${prefix}/portfolio/snake/"]`)
    await expect(snake.locator('[data-archive-mark]')).toBeVisible()
    await snake.click()
    await expect(page).toHaveURL(`${prefix}/portfolio/snake/`)
    await expect(page.locator('[data-case-mark]')).toBeVisible()
    await expect(page.locator('[data-case-back]')).toHaveAttribute('href', `${prefix}/projects/#archive`)
    await expect(page.locator('[data-case-back]')).toHaveAccessibleName(
      prefix ? 'Volver a Proyectos archivados' : 'Back to Archived projects'
    )
    await expect(page.locator('[data-case-close-back]')).toHaveAttribute('href', `${prefix}/projects/#archive`)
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
  await expect(page.locator('[data-project-stack-item]')).toHaveCount(posterCount)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, reducedMotion: 'reduce' })

  for (const { archiveLabel, prefix, navigationLabel, toolsLabel, caseStudyLabel } of [
    {
      prefix: '',
      archiveLabel: 'Archived projects',
      navigationLabel: 'Browse projects by purpose',
      toolsLabel: 'Developer tools',
      caseStudyLabel: 'View case study'
    },
    {
      prefix: '/es',
      archiveLabel: 'Proyectos archivados',
      navigationLabel: 'Explorar proyectos por propósito',
      toolsLabel: 'Herramientas de desarrollo',
      caseStudyLabel: 'Ver caso de estudio'
    }
  ]) {
    test(`purpose links and every project remain available with localized accessible names at ${prefix || '/'}`, async ({
      page
    }) => {
      await page.goto(`${prefix}/portfolio/`)
      await page.getByRole('link', { name: archiveLabel, exact: true }).click()
      await expect(page).toHaveURL(`${prefix}/projects/#archive`)
      const archive = page.getByRole('region', { name: archiveLabel, exact: true })
      await expect(archive.getByRole('link')).toHaveCount(archivedSlugs.length)
      await expect(archive.getByRole('link', { name: /ESLint Config Basic/u })).toHaveAttribute(
        'href',
        `${prefix}/portfolio/eslint-config-basic/`
      )

      await page.goto(`${prefix}/projects/`)
      await page.getByRole('link', { name: archiveLabel, exact: true }).press('Enter')
      await expect(archive).toBeFocused()
      await expect(archive.getByRole('link', { name: /Snake/u })).toHaveAttribute('href', `${prefix}/portfolio/snake/`)
      const navigation = page.locator('[data-mono-stage]').getByRole('navigation', { name: navigationLabel })
      await navigation.getByRole('link', { name: new RegExp(toolsLabel, 'u') }).click()
      await expect(page).toHaveURL(`${prefix}/projects/#developer-tools`)
      const tools = page.getByRole('region', { name: toolsLabel, exact: true })
      await expect(tools.getByRole('heading', { name: 'Auth', exact: true, level: 3 })).toBeVisible()
      const cards = page.locator('[data-project-stack-item]')
      await expect(cards).toHaveCount(posterCount)
      // Each card is one link named by its title, year, and description; the pointer label
      // ("View case study") is localized with the page.
      await Promise.all(
        (await cards.all()).map(async card => {
          const title = await card.getByRole('heading', { level: 3 }).textContent()
          const link = card.locator('[data-project-card]')
          await expect(link).toHaveAttribute('data-mono-cursor', caseStudyLabel)
          await expect(link).toHaveAccessibleName(new RegExp(`^${title} \\d{4} \\S`, 'u'))
        })
      )
      await tools.getByRole('link', { name: /^Auth \d{4} /u }).click()
      await expect(page).toHaveURL(`${prefix}/portfolio/auth/`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^\s*Auth\.?\s*$/u)
    })
  }
})

for (const { prefix, title, heading } of [
  { prefix: '', title: 'Personal tools', heading: 'More personal tools.' },
  { prefix: '/es', title: 'Herramientas personales', heading: 'Más herramientas personales.' }
]) {
  test(`personal tools link to their own projects in ${prefix || '/'}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`${prefix}/projects/`)
    const jump = page.locator('[data-stage-index] a[href="#personal-tools"]')
    await expect(jump).toContainText(title)
    await jump.press('Enter')
    const group = page.getByRole('region', { name: title, exact: true })
    await expect(group).toBeFocused()
    await expect(group.locator('[data-project-card-window] img')).toHaveCount(2)
    await expect(group.locator('[data-project-card-phone] img')).toHaveCount(2)
    await group.locator(`a[href="${prefix}/portfolio/site/"]`).click()

    const checkTool = async (slug: 'site' | 'edge', other: string) => {
      await expect(page).toHaveURL(`${prefix}/portfolio/${slug}/`)
      await expect(page.locator('[data-case-mark]')).toBeVisible()
      const name = slug === 'site' ? 'Site' : 'Edge'
      const visit = prefix ? `Visitar ${name}` : `Visit ${name}`
      const source = prefix ? 'Abrir repositorio' : 'Open repository'
      const checkLink = async (selector: string, label: string, href: string) => {
        const link = page.locator(selector).getByRole('link', { name: label, exact: true })
        await expect(link).toHaveAttribute('href', href)
        await expect(link).toHaveAttribute('target', '_blank')
        await expect(link).toHaveAttribute('rel', /noopener/u)
        await expect(link).toHaveAttribute('rel', /noreferrer/u)
      }
      await Promise.all(
        ['[data-case-actions]', '[data-case-close-destinations]'].flatMap(selector => [
          checkLink(selector, visit, `https://${slug}.santi020k.com/`),
          checkLink(selector, source, `https://github.com/santi020k/${slug}`)
        ])
      )
      const related = page.getByRole('region', { name: heading, exact: true })
      const companion = related.locator('[data-case-related-card]')
      await expect(companion).toHaveAttribute('href', `${prefix}/portfolio/${other}/`)
      const browse = related.locator(`a[href="${prefix}/projects/#personal-tools"]`)
      await expect(browse).toBeVisible()
      return { companion, browse }
    }

    const site = await checkTool('site', 'edge')
    await site.companion.click()
    const edge = await checkTool('edge', 'site')
    await edge.browse.click()
    await expect(page).toHaveURL(`${prefix}/projects/#personal-tools`)
  })
}
