import { expect, test } from '@playwright/test'
import { z } from 'astro/zod'

import { siteConfig } from '../../src/site.config'
import { requireValue } from '../helpers/assertions'

test('a landscape article reuses its listing image transforms', async ({ page }) => {
  await page.goto('/blog/')
  // The first archive page leads with the newest post as a wide landscape feature.
  const feature = page.locator('[data-latest-link]')
  const route = requireValue(await feature.getAttribute('href'))
  const ratio = await feature
    .locator('img')
    .evaluate(image => Number(image.getAttribute('width')) / Number(image.getAttribute('height')))

  expect(ratio).toBeGreaterThan(1.08)

  const listing = feature.locator('picture').first()

  const listingSources = await listing
    .locator('source, img')
    .evaluateAll(elements => elements.map(element => element.getAttribute('srcset') ?? ''))

  await page.goto(route)
  const hero = page.locator('[data-post-cover] picture')

  // v6 dropped named cover transitions (4ba572b9): an opened article rises over the archive. The
  // cover band holds exactly one picture, so the shared variants are the only cover download.
  await expect(hero).toHaveCount(1)

  const heroSources = await hero
    .locator('source, img')
    .evaluateAll(elements => elements.map(element => element.getAttribute('srcset') ?? ''))

  expect(listingSources).toHaveLength(2)
  expect(heroSources).toHaveLength(2)
  for (const [index, sources] of heroSources.entries()) {
    for (const width of [640, 1280]) {
      const candidate = sources
        .split(',')
        .map(value => value.trim())
        .find(value => value.endsWith(` ${width}w`))

      expect(candidate).toBeDefined()
      expect(listingSources[index]).toContain(candidate)
    }
  }
})

test('blog pictures keep responsive AVIF sources and compact WebP fallbacks', async ({ page, request }) => {
  await page.goto('/blog/')
  const pictures = page.locator('[data-blog-latest] picture, [data-blog-row-thumb] picture')

  expect(await pictures.count()).toBeGreaterThan(1)

  for (const picture of await pictures.all()) {
    await expect(picture.locator('source')).toHaveAttribute('type', 'image/avif')
    const fallback = picture.locator('img')

    await expect(fallback).toHaveAttribute('src', /\.webp$/u)
    await expect(fallback).toHaveAttribute('srcset', /\.webp \d+w/u)
    await expect(fallback).toHaveAttribute('sizes', /\S/u)

    const src = (await fallback.getAttribute('src')) ?? ''

    expect(src).not.toBe('')

    const response = await request.get(src)

    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain('image/webp')
  }
})

// v6 project covers are single responsive WebP images (astro:assets Image), without PNG fallbacks.
for (const [route, selector] of [
  ['/projects/', '[data-project-card-media] img'],
  ['/technologies/typescript/', '[data-technology-project-frame] img']
] as const) {
  test(`project covers use responsive WebP on ${route}`, async ({ page, request }) => {
    await page.goto(route)
    const covers = page.locator(selector)

    expect(await covers.count()).toBeGreaterThan(0)

    for (const cover of await covers.all()) {
      await expect(cover).toHaveAttribute('sizes', /\S/u)

      await expect(cover).toHaveAttribute('src', /\.webp$/u)
      await expect(cover).toHaveAttribute('srcset', /\.webp \d+w/u)
      const src = (await cover.getAttribute('src')) ?? ''

      expect(src).not.toBe('')
      const response = await request.get(src)

      expect(response.ok()).toBe(true)
      expect(response.headers()['content-type']).toContain('image/webp')
    }
  })
}

test('article covers retain responsive AVIF and WebP with natural image dimensions', async ({ page }) => {
  await page.goto('/blog/run-repo-on-mac-with-silo-dxmt/')
  const cover = page.locator('[data-post-cover] picture')

  await expect(cover.locator('source')).toHaveAttribute('type', 'image/avif')
  await expect(cover.locator('img')).toHaveAttribute('src', /\.webp$/u)
  const dimensions = await cover.locator('img').evaluate(async (image: HTMLImageElement) => {
    await image.decode()

    return {
      declaredRatio: Number(image.getAttribute('width')) / Number(image.getAttribute('height')),
      actualRatio: image.naturalWidth / image.naturalHeight
    }
  })

  expect(dimensions.declaredRatio).toBeCloseTo(dimensions.actualRatio, 1)
})

for (const route of ['/portfolio/smith-commerce/', '/portfolio/lumen-ui/']) {
  test(`project covers keep one eager cover band on ${route}`, async ({ page }) => {
    await page.goto(route)
    const cover = page.locator('[data-case-cover]')

    await expect(cover).toHaveCount(1)
    // Only the primary screen competes for the first paint. The phone is secondary.
    const images = cover.locator('img[fetchpriority="high"]')
    const phone = cover.locator('[data-case-screen="phone"]')

    await expect(cover.locator('img')).toHaveCount(2)
    await expect(images).toHaveCount(1)
    await expect(images).toHaveAttribute('loading', 'eager')
    await expect(images).toHaveAttribute('data-case-screen', 'desktop')
    await expect(phone).toHaveAttribute('loading', 'lazy')
    await expect(phone).toHaveAttribute('fetchpriority', 'low')
  })
}

const manifestSchema = z.object({
  name: z.string(),
  short_name: z.string(),
  description: z.string(),
  lang: z.string(),
  id: z.string(),
  start_url: z.string(),
  scope: z.string(),
  theme_color: z.string(),
  background_color: z.string(),
  display: z.string(),
  icons: z.array(z.object({ src: z.string(), sizes: z.string(), type: z.string(), purpose: z.string().optional() }))
})

test('crawler policies preserve discovery and exclude only the duplicate search payloads', async ({ request }) => {
  const response = await request.get('/robots.txt')

  expect(response.ok()).toBe(true)
  expect(response.headers()['content-type']).toContain('text/plain')
  const robots = await response.text()
  const policies = robots
    .replace(/^Sitemap:.*$/mu, '')
    .trim()
    .split(/\n\s*\n/u)

  expect(policies).toHaveLength(5)

  for (const [index, userAgent] of [
    'OAI-SearchBot',
    'PerplexityBot',
    'Claude-SearchBot',
    'Claude-User',
    '*'
  ].entries()) {
    // Both localized title indexes and the Pagefind full-text index duplicate public pages.
    expect(policies[index]).toBe(
      `User-agent: ${userAgent}\nDisallow: /search-index.json\nDisallow: /es/search-index.json\nDisallow: /pagefind/\nAllow: /`
    )
  }

  expect(robots).toContain('Sitemap: https://santi020k.com/sitemap.xml')
})

test('install manifest keeps identity, launch scope, and generated icon contracts', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.webmanifest')
  const response = await request.get('/manifest.webmanifest')

  expect(response.ok()).toBe(true)
  expect(response.headers()['content-type']).toMatch(/application\/(?:manifest\+)?json/u)
  const data: unknown = await response.json()
  const manifest = manifestSchema.parse(data)

  expect(manifest).toEqual({
    name: siteConfig.title,
    short_name: 'santi020k',
    description: siteConfig.description,
    lang: siteConfig.lang,
    id: '/',
    start_url: '/',
    scope: '/',
    theme_color: '#0a0a0a',
    background_color: '#0a0a0a',
    display: 'standalone',
    icons: [
      { src: 'apple-touch-icon.webp', sizes: '180x180', type: 'image/webp' },
      { src: 'icons/icon-192.webp', sizes: '192x192', type: 'image/webp', purpose: 'any maskable' },
      { src: 'icons/icon-512.webp', sizes: '512x512', type: 'image/webp', purpose: 'any maskable' }
    ]
  })

  for (const icon of manifest.icons) {
    const image = await request.get(`/${icon.src}`)

    expect(image.ok()).toBe(true)
    expect(image.headers()['content-type']).toContain(icon.type)
    const dimensions = await page.evaluate(async src => {
      const image = new Image()

      image.src = `/${src}`

      await image.decode()

      return `${image.naturalWidth}x${image.naturalHeight}`
    }, icon.src)

    expect(dimensions).toBe(icon.sizes)
  }
})

for (const route of ['/portfolio/', '/portfolio/smith-commerce/']) {
  test(`portfolio artwork keeps responsive WebP without PNG fallbacks on ${route}`, async ({ page, request }) => {
    await page.goto(route)
    const artwork = page.locator('[data-portfolio-row-thumb] img, [data-case-cover] img')

    expect(await artwork.count()).toBeGreaterThan(0)
    for (const image of await artwork.all()) {
      await expect(image).toHaveAttribute('sizes', /\S/u)

      await expect(image).toHaveAttribute('src', /\.webp$/u)
      await expect(image).toHaveAttribute('srcset', /\.webp \d+w/u)
      const source = (await image.getAttribute('src')) ?? ''

      expect(source).not.toBe('')
      const response = await request.get(source)

      expect(response.ok()).toBe(true)
      expect(response.headers()['content-type']).toContain('image/webp')
    }
  })
}

test('organization logos provide bounded responsive assets', async ({ page, request }) => {
  // v6 moved the organization logos from the About carousel to the home "Trusted by" row.
  await page.goto('/')
  const logos = page.locator('[data-mono-partners] img')

  expect(await logos.count()).toBeGreaterThan(0)
  for (const logo of await logos.all()) {
    await expect(logo).toHaveAttribute('sizes', /^\d+rem$/u)
    await expect(logo).toHaveAttribute('srcset', /\.webp \d+w/u)
    const width = Number(await logo.getAttribute('width'))

    expect(width).toBeLessThanOrEqual(832)
    const source = (await logo.getAttribute('src')) ?? ''

    expect(source).not.toBe('')
    const response = await request.get(source)

    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain('image/webp')
  }
})
