import { expect, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

test('project hero shows the core stack and reveals every remaining technology', async ({ page }) => {
  await page.goto('/portfolio/smith-commerce/')

  // v6 lists the stack as a fact row (CaseFacts) beside the focus areas.
  const stack = page.locator('[data-case-fact="stack"]')
  await expect(stack).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'Core stack', exact: true })).toHaveCount(0)
  await expect(page.locator('[data-case-facts] [data-case-fact="focus"]')).toHaveCount(1)
  await expect(page.locator('[data-case-facts] [data-project-outcomes]')).toHaveCount(0)
  await expect(page.locator('.prose-project [data-project-outcomes]')).toHaveCount(1)
  const disclosure = stack.locator('details')
  const trigger = stack.locator('summary')
  // Technologies only this project uses have no archive, so they are listed without a link.
  const extraTechnology = stack.getByRole('link', { name: 'Storybook', exact: true })
  const singleProjectTechnology = stack.locator('span[data-case-stack-link]', { hasText: 'Contentstack' })
  const coreTechnologies = ['Next.js', 'React.js', 'TypeScript', 'Turborepo', 'Tailwind CSS', 'Radix UI']

  await expect(stack.getByRole('link')).toHaveText(coreTechnologies)
  await expect(trigger).toHaveText('More technologies (29)')
  await expect(extraTechnology).toBeHidden()
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(disclosure).toHaveAttribute('open', '')
  await expect(stack.locator('[data-case-stack-link]:visible')).toHaveCount(35)
  await expect(stack.getByRole('link')).toHaveCount(27)
  await expect(extraTechnology).toHaveAttribute('href', '/technologies/storybook/')
  await expect(singleProjectTechnology).toBeVisible()
  await expectNoUnexpectedAccessibilityViolations(page)
  await trigger.click()
  await expect(disclosure).not.toHaveAttribute('open', '')
  await expect(stack.getByRole('link')).toHaveText(coreTechnologies)
})

test('project hero is the only stack and reveals technologies with keyboard and pointer', async ({ page }) => {
  await page.goto('/portfolio/lumen-ui/')

  // v6 lists the stack as a fact row (CaseFacts) beside the focus areas.
  const stack = page.locator('[data-case-fact="stack"]')
  await expect(stack).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'Core stack', exact: true })).toHaveCount(0)
  await expect(page.locator('[data-case-facts] [data-case-fact="focus"]')).toHaveCount(1)
  await expect(page.locator('[data-case-facts] [data-project-outcomes]')).toHaveCount(0)
  await expect(page.locator('.prose-project [data-project-outcomes]')).toHaveCount(1)
  const disclosure = stack.locator('details')
  const trigger = stack.locator('summary')
  const extraTechnology = stack.getByRole('listitem').filter({ hasText: /^Accessibility$/ })

  await expect(stack.getByRole('list', { name: 'Core technologies' }).getByRole('listitem')).toHaveText([
    'Astro',
    'React.js',
    'Web Components',
    'TypeScript',
    'CSS',
    'Tailwind CSS'
  ])
  await expect(stack.locator('li:visible')).toHaveCount(6)
  await expect(trigger).toHaveText('More technologies (23)')
  await expect(extraTechnology).toBeHidden()
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(disclosure).toHaveAttribute('open', '')
  await expect(extraTechnology).toBeVisible()
  await expect(stack.getByRole('listitem').filter({ hasText: /^Open Source$/ })).toBeVisible()
  await expect(stack.locator('li:visible')).toHaveCount(29)
  await expectNoUnexpectedAccessibilityViolations(page)
  await trigger.click()
  await expect(disclosure).not.toHaveAttribute('open', '')
  await expect(extraTechnology).toBeHidden()
})

test('hero stack retains legacy fragments and its disclosure without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    reducedMotion: 'reduce',
    viewport: { width: 390, height: 844 }
  })
  const page = await context.newPage()
  // v6 dropped the v5 #sidebar-stack anchor (4ba572b9); the stack row keeps #technologies.
  await page.goto('/portfolio/lumen-ui/#technologies')

  const hero = page.locator('[data-case-fact="stack"]')
  await expect(hero.getByRole('term')).toBeInViewport()
  const heroTrigger = hero.locator('summary')
  // Lumen and Snake share a CSS archive. Web Components still belongs to Lumen alone.
  await expect(hero.locator('[data-case-stack-link]:visible')).toHaveCount(6)
  await expect(hero.getByRole('link')).toHaveCount(5)
  await expect(hero.getByRole('link', { name: 'CSS', exact: true })).toHaveAttribute('href', '/technologies/css/')
  await expect(hero.getByRole('link', { name: 'Web Components', exact: true })).toHaveCount(0)
  await heroTrigger.scrollIntoViewIfNeeded()
  await expect(heroTrigger).toBeInViewport({ ratio: 1 })
  await heroTrigger.click()
  await expect(hero.getByRole('link', { name: 'Accessibility', exact: true })).toBeVisible()
  await expect(hero.locator('[data-case-stack-link]:visible')).toHaveCount(29)
  await expect(hero.getByRole('link')).toHaveCount(26)
  await expect(hero.getByRole('link', { name: 'GPUI', exact: true })).toHaveAttribute('href', '/technologies/gpui/')

  await expect(hero.getByRole('link', { name: 'AI-assisted Development', exact: true })).toBeVisible()
  await expect(page.locator('[data-case-stack-more]')).toHaveCount(1)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await context.close()
})
