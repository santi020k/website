import { expect, type Page, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations, waitForVisibleAnimations } from '../helpers/accessibility'
import { shouldRunVisualSnapshots } from '../helpers/visual-regression'

// A focus move scrolls the page, and the root's smooth scrolling keeps it moving briefly, during
// which an in-page jump starts from a stale position. Wait until the page has been still for a
// moment, as it is when a person presses Enter.
const settleScroll = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>(resolve => {
        let timer = setTimeout(done, 450)

        function done() {
          removeEventListener('scroll', restart)
          resolve()
        }

        function restart() {
          clearTimeout(timer)
          timer = setTimeout(done, 450)
        }

        addEventListener('scroll', restart, { passive: true })
      })
  )

test.describe('Speaking page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/speaking/')
  })

  test('should have the correct title and main heading', async ({ page }) => {
    await expect(page).toHaveTitle('Santiago Molina — Technical Talks & Workshops | santi020k')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('should contain the key sections', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /ReactJS Colombia/i, level: 2 })).toBeVisible()
    await expect(page.getByRole('heading', { name: /talks, in one timeline/i, level: 2 })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Bring the audience/i, level: 2 })).toBeVisible()
    await expect(page.getByRole('heading', { name: /What I speak about/i, level: 2 })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Available formats/i, level: 2 })).toBeVisible()
  })

  test('statistics count the talk record and the topics lead to the writing in the same tab', async ({
    page,
    request
  }) => {
    const stats = page.locator('[data-speaking-stats] [data-speaking-stat]')
    await expect(stats.locator('[data-speaking-stat-label]')).toHaveText(['Talks', 'Events', 'Years on record'])
    await expect(stats.locator('[data-speaking-stat-description]')).toHaveText([
      'Public and private sessions on record.',
      'Meetups, communities, and companies that hosted a session.',
      'From the first talk on record in 2017 to the latest in 2024.'
    ])
    await expect(stats.first().locator('[data-speaking-stat-value]')).toContainText(
      String(await page.locator('[data-speaking-row]').count())
    )

    const articles = page.locator('[data-speaking-topics]').getByRole('link', { name: 'Read the articles' })
    await expect(articles).toHaveAttribute('href', '/blog/')
    await expect(articles).not.toHaveAttribute('target', '_blank')
    const href = await articles.evaluate((anchor: HTMLAnchorElement) => anchor.pathname)
    expect((await request.get(href)).status()).toBe(200)

    await articles.focus()
    await expect(articles).toBeFocused()
    await expect(articles).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/blog/')
    // The writing opens at its start, under its own title. The v6 stage sets that title along its
    // foot, below the index, lead, and actions, so a short phone screen (Mobile Safari's 664px)
    // reaches it only with a scroll: check the landing position rather than the title's.
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Things I build, enjoy, and learn.')
  })

  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`chapter guide reaches each section with ${reducedMotion} motion`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion })
      const guide = page.getByRole('navigation', { name: 'Explore speaking' })
      await expect(guide.getByRole('link')).toHaveCount(4)
      const originalDocument = await page.evaluateHandle(() => document)
      for (const id of ['topics', 'formats', 'history', 'community']) {
        const destination = `#speaking-${id}`
        const link = guide.locator(`a[href="${destination}"]`)
        await expect(link).toHaveAccessibleName(id.charAt(0).toUpperCase() + id.slice(1))
        await expect(link).not.toHaveAttribute('target', '_blank')
        await link.scrollIntoViewIfNeeded()
        await link.focus()
        await expect(link).toBeFocused()
        await expect(link).toHaveCSS('outline-style', 'solid')
        await settleScroll(page)
        await page.keyboard.press('Enter')
        await expect(page).toHaveURL(`/speaking/${destination}`)
        await expect(page.locator(destination).getByRole('heading', { level: 2 })).toBeInViewport()
        expect(await page.evaluate(initial => initial === document, originalDocument)).toBe(true)
      }
      await originalDocument.dispose()
    })
  }

  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`hero invitation leads to the brief in the same document with ${reducedMotion} motion`, async ({
      browserName,
      page
    }) => {
      await page.emulateMedia({ reducedMotion })
      const hero = page.locator('[data-mono-stage]')
      const actions = hero.locator('[data-mono-stage-actions]')
      const invitation = actions.getByRole('link', { name: 'Plan a session', exact: true })
      await expect(actions.getByRole('link')).toHaveCount(2)
      await expect(hero).toContainText('Start with the brief, then message me on WhatsApp or book a call.')
      await expect(invitation).toHaveAttribute('href', '#speaking-booking-heading')
      await expect(invitation).not.toHaveAttribute('target', '_blank')
      const originalDocument = await page.evaluateHandle(() => document)
      await invitation.scrollIntoViewIfNeeded()
      await invitation.focus()
      await expect(invitation).toBeFocused()
      await expect(invitation).toHaveCSS('outline-style', 'solid')
      await settleScroll(page)
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL('/speaking/#speaking-booking-heading')
      await expect(page.locator('#speaking-booking-heading')).toBeInViewport()
      expect(await page.evaluate(initial => initial === document, originalDocument)).toBe(true)
      await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
      await expect(
        page.getByRole('region', { name: 'Start with a brief.' }).getByRole('link', { name: 'Message on WhatsApp' })
      ).toBeFocused()
      await originalDocument.dispose()
    })
  }

  test('should link to LinkedIn', async ({ page }) => {
    const linkedInLink = page.getByRole('link', { name: /on LinkedIn/i })
    await expect(linkedInLink.first()).toBeVisible()
    await expect(linkedInLink.first()).toHaveAttribute('href', /linkedin/)
  })

  test('should expose the complete speaker identity and loaded portrait', async ({ page }) => {
    const profile = page.getByRole('complementary', { name: 'Speaker profile' })
    await expect(profile.locator('[data-speaking-profile-name]')).toContainText('Santiago Molina @santi020k')
    await expect(profile).toContainText('Engineering leader, full-stack architect, and community organizer.')
    await expect(profile.locator('dt')).toHaveText(['Community', 'Based in'])
    await expect(profile.locator('dd')).toHaveText(['Since 2017', 'Medellín'])
    const portrait = profile.getByRole('img', { name: 'Santiago Molina holding his baby son.' })
    await expect(portrait).toBeVisible()
    await expect
      .poll(() =>
        portrait.evaluate(image => {
          if (!(image instanceof HTMLImageElement)) return false

          return image.complete && image.naturalWidth > 0
        })
      )
      .toBe(true)
  })

  test('should keep the booking brief and protected contact actions accessible', async ({ browserName, page }) => {
    const booking = page.getByRole('region', { name: 'Start with a brief.' })
    await expect(booking).toContainText('Include the event, audience, date range, preferred format, and the outcome')
    for (const name of ['Best fit', 'Helpful details', 'Tailoring']) {
      await expect(booking.getByRole('heading', { name, exact: true })).toBeVisible()
    }

    await expect(booking).toContainText('For a quick introduction')
    await expect(booking).toContainText('Rather talk it through?')
    const contact = booking.getByRole('link', { name: 'Message on WhatsApp' })
    const href = await contact.getAttribute('href')
    expect(href).not.toBeNull()
    const destination = new URL(href ?? '')
    expect(destination.origin).toBe('https://wa.me')
    expect(destination.pathname).toBe('/573507990136')
    expect(destination.searchParams.get('text')).toContain('Event and date:')
    await expect(contact).toHaveAttribute('target', '_blank')
    await expect(contact).toHaveAttribute('rel', /\bnoopener\b/)
    await expect(contact).toHaveAttribute('rel', /\bnoreferrer\b/)
    await contact.focus()
    await expect(contact).toBeFocused()
    await expect(contact).toHaveCSS('outline-style', 'solid')

    const calendar = booking.getByRole('link', { name: 'Book a call', exact: true })
    await expect(calendar).toHaveAttribute('href', 'https://calendar.app.google/pQyPiv1yMViZUEcj8')
    await expect(calendar).toHaveAttribute('target', '_blank')
    await expect(calendar).toHaveAttribute('rel', /\bnoopener\b/)

    const linkedIn = booking.getByRole('link', { name: 'Send a fuller brief on LinkedIn', exact: true })
    await expect(linkedIn).toHaveAttribute('href', 'https://linkedin.com/in/santi020k')
    await expect(linkedIn).toHaveAttribute('target', '_blank')
    await expect(linkedIn).toHaveAttribute('rel', /\bnoopener\b/)
    await expect(linkedIn).toHaveAttribute('rel', /\bnoreferrer\b/)
    await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
    await expect(calendar).toBeFocused()
    await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
    await expect(linkedIn).toBeFocused()
    await expect(linkedIn).toHaveCSS('outline-style', 'solid')
  })

  test('booking actions wrap between words at 320px with enlarged text', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = '200%'
      await document.fonts.ready
    })
    const booking = page.getByRole('region', { name: 'Start with a brief.' })
    const contact = booking.getByRole('link', { name: 'Message on WhatsApp' })

    await expect(contact).toBeVisible()
    const brokenWords = await booking.locator('[data-speaking-brief]').evaluate(element => {
      const broken: string[] = []
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)

      while (walker.nextNode()) {
        const node = walker.currentNode

        if (node.parentElement?.closest('[aria-hidden="true"]')) continue
        for (const match of (node.textContent ?? '').matchAll(/\S+/gu)) {
          const range = document.createRange()

          range.setStart(node, match.index)
          range.setEnd(node, match.index + match[0].length)
          if (
            new Set([...range.getClientRects()].filter(rect => rect.width > 0).map(rect => Math.round(rect.y))).size > 1
          ) {
            broken.push(match[0])
          }
        }
      }

      return broken
    })

    expect(brokenWords).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })

  test('the Spanish community cover uses the project translation', async ({ page }) => {
    await page.goto('/es/speaking/')
    await expect(page.locator('[data-speaking-band-cover] img')).toHaveAttribute(
      'alt',
      /^Logotipo de ReactJS Colombia /u
    )
  })

  test('should present ReactJS Colombia as community work', async ({ browserName, page }) => {
    const communityHeading = page.getByRole('heading', { name: /ReactJS Colombia/i, level: 2 })
    const communitySection = page.locator('section').filter({ has: communityHeading })

    await expect(communitySection.getByText('Co-Organizer')).toBeVisible()
    await expect(communitySection.getByRole('link', { name: /Visit the community/i })).toHaveAttribute(
      'href',
      'https://react.santi020k.com/en/'
    )
    await expect(communitySection.getByRole('link', { name: /Read the community story/i })).toHaveAttribute(
      'href',
      '/portfolio/react-js-colombia/'
    )

    const evidence = communitySection.getByRole('list', { name: 'Community impact' }).getByRole('listitem')
    await expect(evidence).toHaveText([
      /Dozens of events since 2017/,
      /100\+ participants at peak sessions/,
      /Community talks, workshops, and mentorship across experience levels/
    ])
    const visit = communitySection.getByRole('link', { name: 'Visit the community' })
    await expect(visit).toHaveAttribute('target', '_blank')
    await expect(visit).toHaveAttribute('rel', /\bnoopener\b/)
    await expect(visit).toHaveAttribute('rel', /\bnoreferrer\b/)
    await visit.focus()
    await expect(visit).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
    await expect(communitySection.getByRole('link', { name: 'Read the community story' })).toBeFocused()
  })

  test('should render the complete speaking history as an evidence-labeled timeline', async ({ page }) => {
    const timeline = page.locator('[data-speaking-timeline]')
    const rows = timeline.locator('[data-speaking-row]')

    await expect(rows).toHaveCount(8)
    await expect(rows.first()).toContainText('How to Automate Front End Processes')
    await expect(rows.last()).toContainText('CSS, Sass, and Preprocessors')
    await expect(timeline.locator('[data-speaking-row][data-evidence="public"]')).toHaveCount(6)
    await expect(timeline.locator('[data-speaking-row][data-evidence="private"]')).toHaveCount(1)
    await expect(timeline.locator('[data-speaking-row][data-evidence="reconstructed"]')).toHaveCount(1)
    await expect(page.getByRole('heading', { name: 'Unit Testing with React' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'View record', exact: true }).first()).toHaveAttribute(
      'href',
      /meetup\.com/
    )

    const first = rows.first()
    await expect(first.locator('time')).toHaveAttribute('datetime', '2024-06-26')
    await expect(first.locator('time')).toHaveText('Jun 26')
    await expect(first.locator('[data-session-year] .sr-only')).toHaveText('2024')
    await expect(first.getByRole('list', { name: 'Topics', exact: true }).getByRole('listitem')).toHaveText([
      'Frontend',
      'Automation',
      'DX'
    ])
    const privateSessions = rows.filter({ hasText: 'Company Talks and Client Workshops' })
    const reconstructed = rows.filter({ hasText: 'CSS, Sass, and Preprocessors' })
    await expect(privateSessions).toContainText('2017–2018')
    await expect(privateSessions).toContainText('Private sessions')
    await expect(reconstructed).toContainText('c. 2014–2017')
    await expect(reconstructed).toContainText('Reconstructed')
    for (const qualified of [privateSessions, reconstructed]) {
      await expect(qualified.locator('time[datetime]')).toHaveCount(0)
      await expect(qualified.getByRole('link')).toHaveCount(0)
    }
    for (const resource of await timeline.getByRole('link').all()) {
      await expect(resource).toHaveAttribute('target', '_blank')
      await expect(resource).toHaveAttribute('rel', /noopener/u)
      await expect(resource).toHaveAttribute('rel', /noreferrer/u)
    }

    const timelineTag = await timeline.evaluate(element => element.tagName)
    expect(timelineTag).toBe('OL')
  })

  test('history resource captions expose only available destinations in keyboard order', async ({
    browserName,
    page
  }) => {
    const rows = page.locator('[data-speaking-row]')
    const interview = rows.filter({ hasText: 'Surviving Technical Interviews in React' })
    const links = interview.getByRole('link')
    await expect(interview.locator('[data-session-link-kind]')).toHaveText(['Event', 'Slides', 'Recording', 'Source'])
    await expect(links).toHaveText(['View record', 'Open deck', 'Watch talk', 'View source'])
    await expect(links.nth(0)).toHaveAttribute('href', 'https://www.meetup.com/react-js-medellin/events/298624910/')
    await expect(links.nth(1)).toHaveAttribute('href', 'https://interviews.santi020k.com/1')
    await expect(links.nth(2)).toHaveAttribute('href', 'https://www.youtube.com/watch?v=UtBZP93cOUs')

    await expect(links.nth(3)).toHaveAttribute('href', 'https://github.com/santi020k/interviews')

    await expect(rows.first().locator('[data-session-link-kind]')).toHaveText(['Event', 'Slides'])
    const nextTalk = rows.filter({ hasText: 'Styling Server-Side Rendered Next.js Applications' })
    await expect(nextTalk.locator('[data-session-link-kind]')).toHaveText(['Event', 'Recording', 'Source'])
    await expect(nextTalk.getByRole('link', { name: 'View source', exact: true })).toHaveAttribute(
      'href',
      'https://github.com/santi020k/next-meetup'
    )
    await expect(
      rows
        .filter({ has: page.getByRole('heading', { name: 'React Hooks', exact: true }) })
        .locator('[data-session-link-kind]')
    ).toHaveText(['Event'])
    for (const name of ['Company Talks and Client Workshops', 'CSS, Sass, and Preprocessors']) {
      await expect(rows.filter({ hasText: name }).locator('[data-session-links]')).toHaveCount(0)
    }

    await links.first().scrollIntoViewIfNeeded()
    await links.first().focus()
    await expect(links.first()).toBeFocused()
    await expect(links.first()).toHaveCSS('outline-style', 'solid')
    for (const link of (await links.all()).slice(1)) {
      await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
      await expect(link).toBeFocused()
      await expect(link).toHaveCSS('outline-style', 'solid')
    }
  })

  test('should preserve complete topic headings and matching expertise', async ({ page }) => {
    const topicsSection = page.getByRole('heading', { name: /What I speak about/i })
    await expect(topicsSection).toBeVisible()
    const topicArticles = page.locator('#speaking-topics [data-speaking-topic]')
    const titles = [
      'Engineering leadership for teams that still ship',
      'Developer experience that compounds',
      'Frontend architecture for real teams',
      'Quality systems that fit the workflow',
      'Full-stack delivery with technical range',
      'Community building and first-time speakers'
    ]

    await expect(topicArticles).toHaveCount(titles.length)
    for (const title of titles) {
      await expect(topicArticles.getByRole('heading', { level: 3, name: title, exact: true })).toBeVisible()
    }
    const schema = await page.locator('script[type="application/ld+json"]').allTextContents()

    for (const title of titles) expect(schema.join('\n')).toContain(JSON.stringify(title))
  })

  test('topic captions connect each subject to relevant reading in the same tab', async ({
    browserName,
    page,
    request
  }) => {
    const topics = page.locator('[data-speaking-topic]')
    const sources = topics.getByRole('link')
    await expect(sources).toHaveText([
      'Standards that scale',
      'Measuring developer experience',
      'Structuring React projects',
      'Automating quality checks',
      'Building a family platform',
      'Growing ReactJS Colombia'
    ])
    const paths = [
      '/blog/code-standards-that-scale-with-a-team/',
      '/blog/why-developer-experience-work-should-be-measured-like-product-work/',
      '/blog/atomic-module-component-structure-for-react/',
      '/blog/development-workflow-with-husky-for-next-js-eslint-and-vitest-integration/',
      '/blog/building-aaronmgz-as-a-family-platform/',
      '/portfolio/react-js-colombia/'
    ] as const

    for (const [index, path] of paths.entries()) {
      const card = topics.nth(index)
      const source = card.getByRole('link')
      await expect(card).toContainText('Read the approach')
      await expect(source).toHaveAttribute('href', path)
      await expect(source).not.toHaveAttribute('target', '_blank')
      expect((await request.get(path)).status()).toBe(200)
    }
    await expect(page.locator('[data-speaking-format] [data-speaking-source]')).toHaveCount(0)

    await sources.first().focus()
    await expect(sources.first()).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
    await expect(sources.nth(1)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(paths[1])
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Why Developer Experience Work Should Be Measured Like Product Work'
    )
  })

  test('should preserve complete format headings and structured data', async ({ page }) => {
    const cards = page.locator('[data-speaking-format]')
    const titles = [
      'Meetups and community talks',
      'Workshops and live build sessions',
      'Internal engineering enablement',
      'Panels, Q&A, and leadership conversations'
    ]

    await expect(cards).toHaveCount(titles.length)
    for (const title of titles) {
      await expect(cards.getByRole('heading', { level: 3, name: title, exact: true })).toBeVisible()
    }
    const schema = await page.locator('script[type="application/ld+json"]').allTextContents()

    for (const title of titles) expect(schema.join('\n')).toContain(JSON.stringify(title))
  })

  test('format outcome captions lead to the booking brief with the keyboard', async ({ browserName, page }) => {
    const cards = page.locator('[data-speaking-format]')
    const links = cards.getByRole('link')
    await expect(links).toHaveText(['Plan a meetup', 'Plan a workshop', 'Plan a team session', 'Plan a panel'])
    await expect(cards.locator('[data-speaking-format-fit]')).toHaveText([
      'Good fit Introduce an idea and open a conversation.',
      'Good fit Practice a technique with your team.',
      'Good fit Build a shared approach to an engineering challenge.',
      'Good fit Explore perspectives and questions with your audience.'
    ])
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', '#speaking-booking-heading')
      await expect(link).not.toHaveAttribute('target', '_blank')
    }
    await links.first().scrollIntoViewIfNeeded()
    await links.first().focus()
    await expect(links.first()).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
    await expect(links.nth(1)).toBeFocused()
    await settleScroll(page)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL('/speaking/#speaking-booking-heading')
    await expect(page.locator('#speaking-booking-heading')).toBeInViewport()
    await expect(page.getByRole('link', { name: 'Message on WhatsApp', exact: true })).toBeInViewport()
  })

  test('should pass accessibility audit', async ({ page }) => {
    await expect(page.locator('body')).toBeVisible()
    await expectNoUnexpectedAccessibilityViolations(page)
  })

  if (shouldRunVisualSnapshots) {
    test('should match visual snapshot', async ({ page }) => {
      // The entrance motion renders at rest, so the capture never lands mid-rise.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.reload()
      await expect(
        page.locator('[data-mono-stage-actions]').getByRole('link', { name: 'Plan a session', exact: true })
      ).toBeVisible()
      await waitForVisibleAnimations(page)
      await expect(page).toHaveScreenshot('speaking-page.png')
    })
  }
})
