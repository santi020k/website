import { expect, test } from '@playwright/test'

test('project replacement guidance leads keyboard readers to the maintained package', async ({ page }) => {
  await page.goto('/portfolio/eslint-config-santi020k/')
  const notice = page.getByRole('complementary', { name: 'This library has been superseded.' })
  await expect(notice).toContainText('@santi020k/eslint-config-santi020k')
  await expect(notice.getByRole('link', { name: 'ESLint Config Basic', exact: true })).toHaveAttribute(
    'href',
    '/portfolio/eslint-config-basic/'
  )
  const replacement = notice.getByRole('link', { name: /Use for new projects.*Explore the replacement/u })
  await expect(replacement).toHaveAccessibleName(/@santi020k\/\s*pawl/u)
  await expect(replacement).toHaveAttribute('href', '/portfolio/pawl/')
  await replacement.focus()
  await expect(replacement).toBeFocused()
  await expect(replacement).toHaveCSS('outline-style', 'solid')
  await replacement.press('Enter')
  await expect(page).toHaveURL(/\/portfolio\/pawl\/$/u)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pawl')
})

test.describe('Project replacement without client JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('preserves the recommendation and the original project article', async ({ page }) => {
    await page.goto('/portfolio/eslint-config-santi020k/')
    const notice = page.getByRole('complementary', { name: 'This library has been superseded.' })
    await expect(notice.getByRole('link', { name: /Use for new projects/u })).toBeVisible()
    await expect(notice).toContainText('Use for new projects')
    await expect(page.getByRole('heading', { name: 'Building my original ESLint toolkit', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Why it was replaced', exact: true })).toBeVisible()
    await expect(page.getByRole('img', { name: 'NPM Package', exact: true })).toBeAttached()
    await notice.getByRole('link', { name: 'ESLint Config Basic', exact: true }).click()
    const migrationNotice = page.locator('[data-project-replacement]')
    await expect(migrationNotice).toContainText('ESLint Config Basic is in maintenance mode.')
    await expect(migrationNotice.getByRole('link', { name: 'Pawl migration guide' })).toHaveAttribute(
      'href',
      'https://pawl.santi020k.com/guide/migrate/'
    )
  })
})
