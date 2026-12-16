import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const lanes = [
  { name: 'Web foundations', technologies: ['React.js', 'Next.js', 'Astro', 'TypeScript'] },
  {
    name: 'Native & mobile',
    technologies: ['React Native', 'Expo', 'SwiftUI', 'Swift', 'Jetpack Compose', 'Kotlin']
  },
  {
    name: 'Backend & edge',
    technologies: [
      'Node.js',
      'NestJS',
      'Hono',
      'Cloudflare Workers',
      'Cloudflare D1',
      'PostgreSQL',
      'AWS',
      'Docker',
      'Rust'
    ]
  },
  {
    name: 'Data & state',
    technologies: ['GraphQL', 'Apollo Client', 'TanStack Query', 'OpenAPI', 'Zustand', 'Redux Toolkit']
  },
  { name: 'UI systems', technologies: ['Lumen UI', 'Storybook', 'Tailwind CSS', 'Radix UI', 'Mantine UI'] },
  {
    name: 'Quality & delivery',
    technologies: ['Playwright', 'Vitest', 'ESLint', 'Biome', 'GitHub Actions', 'Turborepo']
  }
]

const toolkitSize = lanes.reduce((total, lane) => total + lane.technologies.length, 0)

for (const theme of ['light', 'dark'] as const) {
  test(`toolkit lanes preserve readable groups and technology links in ${theme}`, async ({ page, browserName }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/work/')
    const toolkit = page.getByRole('region', { name: 'The tools behind the work' })

    for (const lane of lanes) {
      const group = toolkit.getByRole('region', { name: lane.name, exact: true })

      await expect(group.getByRole('heading', { level: 3 })).toHaveText(lane.name)
      await expect(group.locator('[data-tool-chip-label]')).toHaveText(lane.technologies)
      // A technology used by two or more projects opens its archive; one project's technology opens that project.
      for (const link of await group.getByRole('link').all()) {
        const count = Number(await link.locator('[data-tool-chip-count]').textContent())

        await expect(link.locator('[data-tool-chip-count]')).toHaveText(/^[1-9]\d*$/u)
        await expect(link).toHaveAttribute(
          'href',
          count > 1 ? /^\/technologies\/[^/]+\/$/u : /^\/(?:technologies|portfolio)\/[^/]+\/$/u
        )
      }
    }
    const links = toolkit.locator('[data-tool-chip]')

    await expect(links).toHaveCount(toolkitSize)
    const closing = page.getByRole('navigation', { name: 'Keep exploring' })

    await expect(closing.getByRole('link')).toHaveCount(2)
    await expect(
      closing.getByRole('link', { name: 'Open resume Roles, projects, and skills in one readable view.', exact: true })
    ).toHaveAttribute('href', '/resume/')
    await expect(
      closing.getByRole('link', {
        name: 'Explore the full toolkit Browse the tools used across all projects.',
        exact: true
      })
    ).toHaveAttribute('href', '/technologies/')
    for (const width of [320, 390, 768, 1440]) {
      for (const size of [100, 200]) {
        await page.setViewportSize({ width, height: 1000 })
        await page.evaluate(async textSize => {
          document.documentElement.style.fontSize = `${textSize}%`
          await document.fonts.ready
        }, size)
        const clipped = await toolkit.evaluate(section =>
          [...section.querySelectorAll('h2, h3, p, a')]
            .filter(element => {
              const bounds = element.getBoundingClientRect()

              return bounds.left < -1 || bounds.right > innerWidth + 1 || element.scrollWidth > element.clientWidth + 1
            })
            .map(element => element.textContent)
        )

        expect(clipped, `Toolkit must fit at ${width}px and ${size}%`).toEqual([])
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
    }
    await links.first().focus()
    await expect(links.first()).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
    await expect(links.nth(1)).toBeFocused()
    await closing.getByRole('link').first().focus()
    await expect(closing.getByRole('link').first()).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
    await expect(closing.getByRole('link').nth(1)).toBeFocused()
    // Each destination keeps its round arrow inside the row. Layout boxes, not client rects: a
    // focused row turns its arrow 45 degrees, which widens the arrow's bounding box.
    const arrowInsets = await closing.locator('[data-contact-row]').evaluateAll(rows =>
      rows.map(row => {
        const arrow = row.querySelector<HTMLElement>('[data-contact-row-arrow]')

        if (!(row instanceof HTMLElement) || !arrow || arrow.offsetParent !== row)
          throw new Error('Closing destinations must have a visible arrow')
        return {
          right: row.clientWidth - (arrow.offsetLeft + arrow.offsetWidth),
          top: arrow.offsetTop,
          bottom: row.clientHeight - (arrow.offsetTop + arrow.offsetHeight)
        }
      })
    )

    for (const inset of arrowInsets) {
      expect(inset.right).toBeGreaterThanOrEqual(0)
      expect(inset.top).toBeGreaterThanOrEqual(0)
      expect(inset.bottom).toBeGreaterThanOrEqual(0)
    }
    // Audit normal-size labels too: enlarged text has a lower contrast threshold.
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '100%'
    })
    const audit = await new AxeBuilder({ page })
      .include('[data-work-toolkit]')
      .include('[data-work-close]')
      .options({ rules: { 'label-content-name-mismatch': { enabled: true } } })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()

    expect(audit.violations).toEqual([])
  })
}

test('toolkit links reach their technology archive without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()

  await page.goto('/work/')
  const links = page.locator('[data-work-toolkit] [data-tool-chip]')

  await expect(links).toHaveCount(toolkitSize)
  await links.first().focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/technologies\/react-js\/$/u)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('React.js')
  await context.close()
})

test('career close reaches the resume and technology index without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()

  for (const destination of [
    {
      name: 'Open resume Roles, projects, and skills in one readable view.',
      path: '/resume/',
      heading: 'Santiago Molina'
    },
    {
      name: 'Explore the full toolkit Browse the tools used across all projects.',
      path: '/technologies/',
      heading: 'Tools, connected to real work.'
    }
  ]) {
    await page.goto('/work/')
    const link = page
      .getByRole('navigation', { name: 'Keep exploring' })
      .getByRole('link', { name: destination.name, exact: true })

    await link.focus()
    await page.keyboard.press('Enter')
    await expect.poll(() => new URL(page.url()).pathname).toBe(destination.path)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(destination.heading)
  }
  await context.close()
})
