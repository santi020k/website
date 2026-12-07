import { test } from '@playwright/test'

for (const width of [1024, 1440]) {
  for (const size of [100, 200]) {
    test(`hero overflow magnitude ${width} ${size}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      for (const slug of ['smith-commerce', 'lumen-ui']) {
        await page.goto(`/portfolio/${slug}/`)
        await page.evaluate(value => {
          document.documentElement.style.fontSize = `${value}%`
        }, size)
        await page.evaluate(() => document.fonts.ready)
        const data = await page.locator('[data-case-facts-grid]').evaluate(element => {
          const bounds = element.getBoundingClientRect()
          const out: string[] = []
          for (const child of element.querySelectorAll('dt, dd, h2')) {
            const walker = document.createTreeWalker(child, NodeFilter.SHOW_TEXT)
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
              if (node.parentElement?.closest('details') && !node.parentElement.closest('summary')) continue
              const range = document.createRange()
              range.selectNodeContents(node)
              for (const rect of range.getClientRects()) {
                const excess = Math.max(bounds.left - rect.left, rect.right - bounds.right, bounds.top - rect.top, rect.bottom - bounds.bottom)
                if (rect.width && excess > 0) out.push(`${node.textContent}: ${excess} (right ${rect.right} vs ${bounds.right})`)
              }
            }
          }
          return out
        })
        console.log('HERO', width, size, slug, JSON.stringify(data))
      }
    })
  }
}
