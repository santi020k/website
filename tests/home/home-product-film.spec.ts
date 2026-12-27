import { expect, type Page, test } from '@playwright/test'

import { expectNoUnexpectedAccessibilityViolations } from '../helpers/accessibility'

for (const density of [1, 2]) {
  test.describe(`showreel at ${density}× pixel density`, () => {
    test.use({ deviceScaleFactor: density, reducedMotion: 'no-preference', viewport: { width: 1512, height: 858 } })

    test('loads one sharp preview on entry and returns to the poster with reduced motion', async ({ page }) => {
      const previews = new Set<string>()

      page.on('request', request => {
        if (request.url().includes('santi020k-products-loop')) previews.add(request.url())
      })
      await page.goto('/')
      const loop = page.locator('[data-film-loop]')
      const poster = page.locator('[data-mono-reel-frame] img')

      await expect(loop).not.toHaveAttribute('src')
      await loop.scrollIntoViewIfNeeded()
      await expect(loop).toHaveAttribute('data-playing', '')
      await expect(loop).toHaveJSProperty('videoWidth', density === 2 ? 3072 : 1920)
      await expect(poster).toHaveJSProperty('naturalWidth', 3072)
      await expect(loop).toHaveCSS('opacity', '1')
      await expect(page.locator('[data-film-loop-toggle]')).toBeVisible()
      await expect(page.locator('[data-film-video]')).not.toHaveAttribute('src')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await expect(loop).toHaveJSProperty('paused', true)
      await expect(loop).toHaveCSS('opacity', '0')
      await expect(page.locator('[data-film-loop-toggle]')).toBeHidden()
      await expect(poster).toBeVisible()
      expect(previews.size).toBe(1)
    })
  })
}

for (const locale of ['en', 'es'] as const) {
  test(`the ${locale} silent preview pauses and resumes from the keyboard and stays paused after the film`, async ({
    browserName,
    page
  }) => {
    const labels =
      locale === 'en'
        ? { pause: 'Pause the silent preview', play: 'Play the silent preview' }
        : { pause: 'Pausar la vista previa sin sonido', play: 'Reproducir la vista previa sin sonido' }

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(locale === 'en' ? '/' : '/es/')
    const loop = page.locator('[data-film-loop]')
    const opener = page.locator('[data-film-open]')
    const toggle = page.locator('[data-film-loop-toggle]')

    await loop.scrollIntoViewIfNeeded()
    await expect(loop).toHaveJSProperty('paused', false)
    await expect(page.getByRole('button', { name: labels.pause, exact: true })).toBeVisible()
    await expect(page.locator('html')).not.toHaveAttribute('data-intro')
    await opener.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab')
    await expect(toggle).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(loop).toHaveJSProperty('paused', true)
    await expect(toggle).toHaveAccessibleName(labels.play)

    await opener.press('Enter')
    await expect(page.locator('[data-film-dialog]')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-film-dialog]')).toBeHidden()
    await expect(opener).toBeFocused()
    await expect(loop).toHaveJSProperty('paused', true)
    await expect(toggle).toHaveAccessibleName(labels.play)

    await toggle.press('Space')
    await expect(loop).toHaveJSProperty('paused', false)
    await expect(toggle).toHaveAccessibleName(labels.pause)
  })
}

test('the phone showreel uses a small poster without downloading a loop', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const poster = page.locator('[data-mono-reel-frame] img')

  await poster.scrollIntoViewIfNeeded()
  await expect(poster).toHaveJSProperty('naturalWidth', 1440)
  await expect(page.locator('[data-film-loop-toggle]')).toBeHidden()
  await expect(page.locator('[data-film-loop]')).not.toHaveAttribute('src')
})

for (const locale of ['en', 'es'] as const) {
  test(`the ${locale} film loads on request, plays, and pauses on close`, async ({ page }) => {
    const mediaRequests: string[] = []

    page.on('request', request => {
      if (/\.(?:mp4|vtt)$/u.test(request.url())) mediaRequests.push(request.url())
    })
    await page.setViewportSize({ width: locale === 'en' ? 1440 : 390, height: 1000 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(locale === 'en' ? '/' : '/es/')

    const opener = page.locator('[data-film-open]')
    const video = page.locator('[data-film-video]')
    const dialog = page.locator('[data-film-dialog]')

    await expect(opener).toBeVisible()
    await expect(video).not.toHaveAttribute('src')
    await expect(video.locator('track')).toHaveCount(0)
    expect(mediaRequests).toEqual([])
    await page.locator('[data-film-stage]').click({ position: { x: 24, y: 24 } })
    await expect(dialog).toBeVisible()
    await expect(video).toHaveAttribute(
      'src',
      locale === 'es' ? '/media/products/santi020k-products-portrait.mp4' : '/media/products/santi020k-products.mp4'
    )
    await expect
      .poll(() => video.evaluate(element => (element instanceof HTMLVideoElement ? element.currentTime : 0)))
      .toBeGreaterThan(0.1)
    await expect(video.locator('track[srclang="es"]')).toHaveJSProperty('default', locale === 'es')
    await expect(video.locator('track')).toHaveCount(2)
    await expect(page.locator('[data-film-error]')).toBeEmpty()
    await expect(page.locator('[data-film-retry]')).toBeHidden()
    await expectNoUnexpectedAccessibilityViolations(page)
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(video).toHaveJSProperty('paused', true)
    await expect(opener).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(dialog).toBeVisible()
    await dialog.locator('[data-ui-dialog-close]').click()
    await expect(video).toHaveJSProperty('paused', true)
    await expect(opener).toBeFocused()
  })

  test(`the ${locale} film announces loading before media becomes available`, async ({ page }) => {
    let releaseMedia: (() => void) | undefined
    const mediaReady = new Promise<void>(resolve => {
      releaseMedia = resolve
    })

    await page.route('**/media/products/*.mp4', async route => {
      await mediaReady
      await route.continue()
    })
    await page.goto(locale === 'en' ? '/' : '/es/')

    try {
      await page.locator('[data-film-open]').click()
      await expect(page.locator('[data-film-error]')).toHaveText(locale === 'en' ? 'Loading video…' : 'Cargando video…')
      await expect(page.locator('[data-film-retry]')).toBeHidden()
    } finally {
      releaseMedia?.()
    }

    await expect(page.locator('[data-film-error]')).toBeEmpty()
  })
}

for (const [format, width, videoPath, locale] of [
  ['landscape', 1440, '/media/products/santi020k-products.mp4', 'en'],
  ['portrait', 390, '/media/products/santi020k-products-portrait.mp4', 'es']
] as const) {
  test(`the ${format} film retries its failed source without leaving the dialog`, async ({ page }) => {
    let available = false
    let requests = 0

    await page.setViewportSize({ width, height: 1000 })
    await page.route('**/media/products/*.mp4', route => {
      requests += 1

      return available ? route.continue() : route.abort()
    })
    await page.goto(locale === 'en' ? '/' : '/es/')
    await page.locator('[data-film-open]').click()
    const video = page.locator('[data-film-video]')
    const retry = page.getByRole('button', { name: locale === 'en' ? 'Retry video' : 'Reintentar video', exact: true })

    await expect(page.locator('[data-film-error]')).toHaveText(
      locale === 'en'
        ? 'The film could not load. Retry or open the video file.'
        : 'No se pudo cargar el video. Reintenta o abre el archivo de video.'
    )
    await expect(retry).toBeVisible()
    await expect(page.locator('[data-film-file]')).toHaveAttribute('href', videoPath)
    await page.locator('[data-film-footer] summary').click()
    await expect(page.locator('[data-film-footer] details p')).toBeVisible()
    await expectNoUnexpectedAccessibilityViolations(page)

    const failedRequests = requests

    available = true
    await retry.click()
    await expect(video).toBeFocused()
    await expect.poll(() => requests).toBeGreaterThan(failedRequests)
    await expect(video).toHaveAttribute('src', videoPath)
    await expect(video.locator('track')).toHaveCount(2)
    await expect
      .poll(() => video.evaluate(element => (element instanceof HTMLVideoElement ? element.currentTime : 0)))
      .toBeGreaterThan(0.1)
    await expect(page.locator('[data-film-error]')).toBeEmpty()
    await expect(retry).toBeHidden()
    await expect(page.locator('[data-film-dialog]')).toBeVisible()
  })
}

test('reopening a failed film reloads the same source', async ({ page }) => {
  let available = false

  await page.route('**/media/products/*.mp4', route => (available ? route.continue() : route.abort()))
  await page.goto('/')
  const opener = page.locator('[data-film-open]')
  const video = page.locator('[data-film-video]')

  await opener.click()
  await expect(page.locator('[data-film-retry]')).toBeVisible()
  const failedSource = await video.getAttribute('src')

  await page.keyboard.press('Escape')
  available = true
  await opener.click()
  await expect(video).toHaveAttribute('src', failedSource ?? '')
  await expect
    .poll(() => video.evaluate(element => (element instanceof HTMLVideoElement ? element.currentTime : 0)))
    .toBeGreaterThan(0.1)
  await expect(page.locator('[data-film-retry]')).toBeHidden()
})

for (const exit of ['pagehide', 'astro:before-swap', 'disconnect'] as const) {
  test(`the film pauses on ${exit}`, async ({ page }) => {
    await page.goto('/')
    await page.locator('[data-film-open]').click()
    await expect(page.locator('[data-film-video]')).toHaveJSProperty('paused', false)
    expect(
      await page.locator('home-product-film').evaluate((element, eventName) => {
        const video = element.querySelector('video')

        if (eventName === 'disconnect') element.remove()
        else if (eventName === 'pagehide') window.dispatchEvent(new Event('pagehide'))
        else document.dispatchEvent(new Event('astro:before-swap'))

        return video?.paused
      }, exit)
    ).toBe(true)
  })
}

test('the movie remains accessible without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: new URL('/', baseURL).href })
  const page = await context.newPage()

  await page.goto('/')
  await expect(page.locator('[data-film-fallback]')).toBeVisible()
  await expect(page.locator('[data-film-fallback]')).toHaveAttribute('href', '/media/products/santi020k-products.mp4')
  await expect(page.locator('[data-film-open]')).toBeHidden()
  await context.close()
})

for (const locale of ['en', 'es'] as const) {
  for (const javaScriptEnabled of [true, false]) {
    const selector = javaScriptEnabled ? '[data-film-open]' : '[data-film-fallback]'
    const route = locale === 'en' ? '/' : '/es/'

    test(`the ${locale} film trigger fits doubled text with JavaScript ${javaScriptEnabled}`, async ({
      browser,
      baseURL
    }) => {
      const context = await browser.newContext({
        baseURL: new URL('/', baseURL).href,
        javaScriptEnabled,
        viewport: { width: 320, height: 900 },
        reducedMotion: 'reduce'
      })
      const page = await context.newPage()

      try {
        await page.goto(route)
        await page.evaluate(() => {
          document.documentElement.style.setProperty('font-size', '200%', 'important')
        })
        await expect.poll(() => page.evaluate(() => document.fonts.status)).toBe('loaded')
        const trigger = page.locator(selector)

        await expect(trigger).toBeVisible()
        await trigger.scrollIntoViewIfNeeded()
        await expect(trigger.locator('[data-film-duration]')).toBeVisible()
        const geometry = await trigger.evaluate(element => {
          const box = element.getBoundingClientRect()
          const children = [...element.querySelectorAll('span')].map(child => child.getBoundingClientRect())

          return {
            left: box.left,
            right: box.right,
            fits: children.every(child => child.left >= box.left - 1 && child.right <= box.right + 1),
            scrollWidth: element.scrollWidth,
            clientWidth: element.clientWidth
          }
        })

        expect(geometry.left).toBeGreaterThanOrEqual(0)
        expect(geometry.right).toBeLessThanOrEqual(320)
        expect(geometry.fits).toBe(true)
        expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth + 1)
      } finally {
        await context.close()
      }
    })
  }
}

for (const theme of ['light', 'dark'] as const) {
  test(`the film and hero fit desktop and mobile in ${theme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })

    for (const [name, width, height] of [
      ['desktop', 1440, 1000],
      ['mobile', 390, 844]
    ] as const) {
      await page.setViewportSize({ width, height })
      await page.goto('/')
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator('[data-film-open]')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.screenshot({
        fullPage: true,
        path: `.cache/home-product-film/evidence/after-${name}-${theme}.png`,
        clip: { x: 0, y: 0, width, height: name === 'mobile' ? 1320 : height }
      })
      await page.locator('[data-film-open]').click()
      const dialog = page.locator('[data-film-dialog]')

      await expect(dialog).toBeVisible()
      await expect
        .poll(() =>
          page
            .locator('[data-film-video]')
            .evaluate(element => (element instanceof HTMLVideoElement ? element.currentTime : 0))
        )
        .toBeGreaterThan(0.1)
      await page.locator('[data-film-video]').evaluate(element => {
        if (element instanceof HTMLVideoElement) {
          element.pause()
          element.currentTime = 16
        }
      })
      await expect
        .poll(() =>
          page.locator('[data-film-video]').evaluate(element => element instanceof HTMLVideoElement && !element.seeking)
        )
        .toBe(true)
      await page.screenshot({ path: `.cache/home-product-film/evidence/player-${name}-${theme}.png` })
      expect(await dialog.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true)
      await expectNoUnexpectedAccessibilityViolations(page)
      await page.keyboard.press('Escape')
    }
  })
}

test('the close control stays reachable while reading the transcript on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/es/')
  const opener = page.locator('[data-film-open]')

  await opener.click()
  const dialog = page.locator('[data-film-dialog]')
  const close = dialog.getByRole('button', { name: 'Cerrar video' })
  const file = dialog.locator('[data-film-file]')

  await dialog.locator('summary').click()
  await file.scrollIntoViewIfNeeded()
  await expect.poll(() => dialog.evaluate(element => element.scrollTop)).toBeGreaterThan(0)
  await expect(close).toBeInViewport({ ratio: 1 })
  await close.click()
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
})

test.describe('film flight', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' }, viewport: { width: 1440, height: 900 } })

  const exits = {
    'the close button': page => page.locator('[data-film-dialog] [data-ui-dialog-close]').click(),
    Escape: page => page.keyboard.press('Escape'),
    'the night around the film': page => page.mouse.click(24, 450)
  } satisfies Record<string, (page: Page) => Promise<void>>

  for (const [name, exit] of Object.entries(exits)) {
    test(`flies the film back into its frame on ${name}`, async ({ page }) => {
      await page.goto('/')
      const opener = page.locator('[data-film-open]')
      const dialog = page.locator('[data-film-dialog]')
      const video = page.locator('[data-film-video]')

      await opener.scrollIntoViewIfNeeded()
      await opener.click()
      await expect(dialog).toBeVisible()
      await expect(video).toHaveJSProperty('controls', true)

      // Record the film's last pose before the dialog leaves the top layer.
      await page.evaluate(() => {
        const element = document.querySelector<HTMLDialogElement>('[data-film-dialog]')
        const screen = document.querySelector('[data-film-screen]')
        const close = element?.close.bind(element)

        if (!element || !screen || !close) return

        element.close = () => {
          const film = screen.getBoundingClientRect()
          const frame = document.querySelector('[data-film-artwork]')?.getBoundingClientRect()

          element.dataset.landing = JSON.stringify({
            closing: element.hasAttribute('data-film-closing'),
            offset: frame
              ? Math.max(...(['left', 'top', 'width'] as const).map(edge => Math.abs(film[edge] - frame[edge])))
              : null
          })
          close()
        }
      })
      await exit(page)
      await expect(video).toHaveJSProperty('paused', true)
      await expect(dialog).toBeHidden()
      const landing = JSON.parse((await dialog.getAttribute('data-landing')) ?? '{}')

      expect(landing.closing).toBe(true)
      expect(landing.offset).toBeLessThanOrEqual(1)
      await expect(dialog).not.toHaveAttribute('data-film-closing')
      await expect(opener).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(dialog).toBeVisible()
      await expect(video).toHaveJSProperty('controls', true)
    })
  }

  test.describe('with a mouse wheel', () => {
    test.use({ hasTouch: false, isMobile: false })

    test('keeps the layout still while the film loads and the page behind it locked', async ({ page }) => {
      let releaseMedia: (() => void) | undefined
      const mediaReady = new Promise<void>(resolve => {
        releaseMedia = resolve
      })

      await page.route('**/media/products/santi020k-products.mp4', async route => {
        await mediaReady
        await route.continue()
      })
      await page.goto('/')
      await page.locator('[data-film-open]').click()
      const video = page.locator('[data-film-video]')
      const box = () => page.locator('[data-film-screen]').boundingBox()

      try {
        await expect(video).toHaveJSProperty('controls', true)
        const loading = await box()
        const scroll = await page.evaluate(() => window.scrollY)

        await page.mouse.move(24, 450)
        await page.mouse.wheel(0, 600)
        releaseMedia?.()
        await expect(page.locator('[data-film-error]')).toBeEmpty()
        expect(await box()).toEqual(loading)
        expect(await page.evaluate(() => window.scrollY)).toBe(scroll)
      } finally {
        releaseMedia?.()
      }
    })
  })
})

test('the film opens and closes at once with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.locator('[data-film-open]').click()
  const dialog = page.locator('[data-film-dialog]')

  await expect(dialog).toBeVisible()
  expect(await dialog.evaluate(element => element.querySelector('[data-film-screen]')?.getAnimations().length)).toBe(0)
  expect(
    await dialog.evaluate(element => {
      element.querySelector<HTMLButtonElement>('[data-ui-dialog-close]')?.click()

      return element.hasAttribute('open')
    })
  ).toBe(false)
})
