import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

import { chromium } from '@playwright/test'
import sharp from 'sharp'

import current from '../../packages/website-history/current.json' with { type: 'json' }
import versions from '../../packages/website-history/versions.json' with { type: 'json' }

const baseUrl = process.env.HISTORY_PREVIEW_URL ?? 'http://127.0.0.1:4321'
const output = resolve(import.meta.dirname, '../../src/assets/website-history')
const browser = await chromium.launch()

try {
  await mkdir(output, { recursive: true })

  for (const id of [...versions.map(version => version.id), current.id]) {
    for (const [device, viewport] of /** @type {const} */ ([
      ['desktop', { width: 1440, height: 1000 }],
      ['mobile', { width: 390, height: 844 }]
    ])) {
      const page = await browser.newPage({ viewport, colorScheme: 'light', reducedMotion: 'reduce' })
      const url = `${baseUrl}${id === current.id ? '/' : `/${id}/`}`
      const response = await page.goto(url, { waitUntil: 'networkidle' })

      if (!response?.ok())
        throw new Error(`${id}: ${url} returned ${response ? `HTTP ${response.status()}` : 'no response'}`)

      // Archives must carry their own assembled notice, so a stale or wrong build cannot pass as this era.
      const archive = versions.find(version => version.id === id)

      if (archive) {
        const notice = page.locator('.website-archive-banner strong')
        const expected = `${archive.id.toUpperCase()} · ${archive.date}`

        if ((await notice.count()) !== 1 || (await notice.textContent()) !== expected)
          throw new Error(`${id}: ${url} is missing the "${expected}" archive notice`)
      } else if ((await page.locator('.website-archive-banner').count()) > 0) {
        throw new Error(`${id}: ${url} current homepage contains an archive notice`)
      }

      await page.evaluate(async () => {
        await document.fonts.ready

        await Promise.all(
          [...document.images].map(async image => {
            image.loading = 'eager'

            await image.decode().catch(() => undefined)
          })
        )
      })

      const failedImages = await page
        .locator('img')
        .evaluateAll(images =>
          images
            .filter(image => image instanceof HTMLImageElement && (!image.complete || image.naturalWidth === 0))
            .map(image => (image instanceof HTMLImageElement ? image.src : ''))
        )

      if (failedImages.length > 0) throw new Error(`${id}: images did not load: ${failedImages.join(', ')}`)

      // The exhibit captures the design; the archive notice remains visible in the usable app. The
      // notice sits in document flow, and archive pages carry a style policy, so remove it from the
      // DOM rather than injecting a stylesheet that would leave its space or be blocked.
      await page.locator('.website-archive-banner').evaluateAll(banners => {
        for (const banner of banners) banner.remove()
      })

      await sharp(await page.screenshot({ animations: 'disabled' }))
        .webp({ quality: 86 })
        .toFile(resolve(output, `${id}-${device}.webp`))

      await page.close()

      console.log(`Captured ${id} ${device}.`)
    }
  }
} finally {
  await browser.close()
}
