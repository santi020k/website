import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const locale of ['en', 'es'] as const) {
  const prefix = locale === 'es' ? '/es' : ''
  const topic = locale === 'es' ? 'Experiencia de desarrollo' : 'Developer experience'

  test(`${locale} topic brief follows pagination and keeps return links in the locale`, async ({ page }) => {
    await page.goto(`${prefix}/blog/tags/developer-experience/`)
    const opening = page.locator('[data-mono-stage]')

    await expect(opening.getByRole('heading', { level: 1 })).toHaveText(`${topic}.`)
    const description = await opening.locator('[data-topic-archive-description]').innerText()

    expect(description).toContain(locale === 'es' ? 'Herramientas y prácticas' : 'Tools and practices')
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description)
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', description)
    await expect(opening.locator('[data-topic-archive-count] dt')).toHaveText(
      locale === 'es' ? ['artículos', 'Temas relacionados'] : ['posts', 'Related topics']
    )
    await expect(opening.locator('[data-topic-archive-count] dd')).toHaveText(['19', '4'])
    await expect(opening.locator('[data-topic-archive-position]')).toHaveText(
      locale === 'es' ? 'Más recientes primero · Página 1 de 2' : 'Latest first · Page 1 of 2'
    )
    await expect(page.locator('main h1')).toHaveCount(1)
    await expect(
      page.getByRole('heading', {
        level: 2,
        name: locale === 'es' ? 'Artículos recientes.' : 'Latest writing.',
        exact: true
      })
    ).toBeVisible()
    await expect(page.locator('[data-topic-reading-range]')).toHaveText(
      locale === 'es' ? 'Artículos 1–12 de 19' : 'Posts 1–12 of 19'
    )
    await expect(page.locator('[data-blog-index] h3')).toHaveCount(12)
    await page.getByRole('link', { name: locale === 'es' ? 'Página siguiente' : 'Next page', exact: true }).click()
    await expect(page).toHaveURL(`${prefix}/blog/tags/developer-experience/2/`)
    await expect(opening.getByRole('heading', { level: 1 })).toHaveText(`${topic}.`)
    await expect(opening.locator('[data-topic-archive-description]')).toHaveText(description)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      `${description} ${locale === 'es' ? 'Página' : 'Page'} 2 ${locale === 'es' ? 'de' : 'of'} 2.`
    )
    await expect(opening.locator('[data-topic-archive-position]')).toHaveText(
      locale === 'es' ? 'Más recientes primero · Página 2 de 2' : 'Latest first · Page 2 of 2'
    )
    await expect(
      page.getByRole('heading', {
        level: 2,
        name: locale === 'es' ? 'Artículos anteriores.' : 'Earlier writing.',
        exact: true
      })
    ).toBeVisible()
    await expect(page.locator('[data-topic-reading-range]')).toHaveText(
      locale === 'es' ? 'Artículos 13–19 de 19' : 'Posts 13–19 of 19'
    )
    await expect(page.locator('[data-blog-index] h3')).toHaveCount(7)
    const allTopics = opening.getByRole('link', {
      name: locale === 'es' ? 'Todos los temas' : 'All topics',
      exact: true
    })

    await allTopics.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(`${prefix}/blog/tags/`)

    // Every v6 topic holds at least two posts; gaming is one of the smallest.
    await page.goto(`${prefix}/blog/tags/gaming/`)
    await expect(opening.locator('[data-topic-archive-count] dt').first()).toHaveText(
      locale === 'es' ? 'artículos' : 'posts'
    )
    await expect(opening.locator('[data-topic-archive-count] dd').first()).toHaveText('2')
    await expect(opening.locator('[data-topic-archive-position]')).toHaveText(
      locale === 'es' ? 'Más recientes primero' : 'Latest first'
    )
    await expect(page.locator('[data-topic-reading-range]')).toHaveText(
      locale === 'es' ? 'Artículos 1–2 de 2' : 'Posts 1–2 of 2'
    )
    await expect(page.locator('[data-blog-index] h3')).toHaveCount(2)
    const blog = opening.getByRole('link', { name: locale === 'es' ? 'Volver al blog' : 'Back to blog', exact: true })

    await blog.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(`${prefix}/blog/`)
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`${locale} ${theme} topic notes wrap at mobile and enlarged-text sizes`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript(value => {
        localStorage.setItem('theme', value)
      }, theme)
      await page.goto(`${prefix}/blog/tags/engineering-culture/`)
      const opening = page.locator('[data-mono-stage]')
      const note = opening.locator('[data-topic-archive-description]')

      // The stage's introduction column holds the note to a reading measure.
      await expect(opening.locator('[data-mono-stage-intro]')).toHaveCSS('max-width', /\d+(\.\d+)?px/u)
      for (const [width, fontSize] of [
        [1440, 100],
        [768, 100],
        [390, 100],
        [320, 200]
      ] as const) {
        await page.setViewportSize({ width, height: 1000 })
        await page.addStyleTag({ content: `html { font-size: ${fontSize}% !important; }` })
        await expect(note).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
        const noteBottom = await note.evaluate(element => element.getBoundingClientRect().bottom)
        const actionsTop = await opening
          .locator('[data-mono-stage-actions]')
          .evaluate(element => element.getBoundingClientRect().top)

        expect(noteBottom).toBeLessThan(actionsTop)
      }

      const violations = await new AxeBuilder({ page }).include('[data-mono-stage]').analyze()

      expect(violations.violations).toEqual([])
      const returnLink = opening.locator('[data-topic-archive-return]')

      await returnLink.focus()
      await expect(returnLink).toBeFocused()
      await expect(returnLink).not.toHaveCSS('outline-style', 'none')
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(`${prefix}/blog/tags/`)
    })
  }

  test.describe(`${locale} topic note without JavaScript`, () => {
    test.use({ javaScriptEnabled: false })

    test('renders localized context and native archive navigation', async ({ page }) => {
      await page.goto(`${prefix}/blog/tags/gaming/`)
      const note = page.locator('[data-topic-archive-description]')

      await expect(note).toHaveText(
        locale === 'es'
          ? 'Cómo ejecutar juegos de Windows en Mac y diseñar un juego de carretera sin conexión para un solo teléfono compartido.'
          : 'Running Windows games on a Mac and designing an offline road-trip game for one shared phone.'
      )
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', await note.innerText())
      await page.locator('[data-topic-archive-blog]').click()
      await expect(page).toHaveURL(`${prefix}/blog/`)
    })
  })
}
