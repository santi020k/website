import { createChartRenderer } from './charts'

import { createFinale } from './finale'
import { createMorph } from './motion'

const clamp = (value: number) => Math.max(0, Math.min(1, value))
const ease = (fraction: number) => fraction * fraction * (3 - 2 * fraction)
const two = (n: number) => String(n).padStart(2, '0')

// Each chapter owns its illustration on narrow screens. Only paint visible changes.
function inlineRenderer(paint: ReturnType<typeof createChartRenderer>, scene: HTMLElement, previous?: HTMLElement) {
  const art = scene.querySelector('canvas')
  const ctx = art?.getContext('2d')
  if (!art || !ctx) return () => undefined
  const chart = paint.bind(null, ctx)
  const morph = createMorph(ctx, chart)
  let last = ''
  return (reduce: boolean) => {
    const rect = art.getBoundingClientRect()
    if (rect.bottom <= 0 || rect.top >= innerHeight || !rect.width) return
    const entered = innerHeight - rect.top
    const progress = reduce || !previous ? 1 : clamp(entered / Math.min(rect.height, innerHeight * 0.55))
    const turn = !reduce && scene.id === 'reach' ? 0.55 * ease(clamp((entered - rect.height) / innerHeight)) : 0
    const width = Math.round(rect.width * Math.min(devicePixelRatio, 2))
    const key = [width, progress, turn, document.documentElement.dataset.theme].join('/')
    if (key === last) return
    last = key
    if (art.width !== width) {
      art.width = width
      art.height = Math.round((width * 5) / 6)
    }
    ctx.setTransform(width / 600, 0, 0, width / 600, 0, 0)
    ctx.clearRect(0, 0, 600, 501)
    if (previous && progress < 1) morph(previous.id, scene.id, progress, true)
    else chart(scene.id, turn, true)
  }
}

const mount = (root: HTMLElement) => {
  const canvas = root.querySelector('canvas')
  const context = canvas?.getContext('2d')
  if (!canvas || !context) return
  const scenes = Array.from(root.querySelectorAll<HTMLElement>('[data-scene]'))
  const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-deck] a'))
  const position = root.querySelector('[data-position]')
  const system = matchMedia('(prefers-reduced-motion: reduce)')
  const page = document.documentElement
  const paint = createChartRenderer(canvas)
  const finale = createFinale(root, paint)
  const chart = paint.bind(null, context)
  const morph = createMorph(context, chart)
  const controller = new AbortController()
  const { signal } = controller
  let inline: ReturnType<typeof inlineRenderer>[] | undefined
  let frame = 0
  let active = -1
  const draw = () => {
    frame = 0
    const boxes = scenes.map(section => section.getBoundingClientRect())
    const current = Math.max(0, boxes.filter(rect => rect.top <= innerHeight * 0.5).length - 1)
    const scene = scenes[current]
    const box = boxes[current]
    if (!box || !scene) return
    if (active !== current) {
      active = current
      links.forEach((link, i) => {
        if (i === active) {
          link.setAttribute('aria-current', 'step')
          const strip = link.parentElement
          if (strip && strip.scrollWidth > strip.clientWidth) {
            strip.scrollLeft = link.offsetLeft - (links[0]?.offsetLeft ?? 0)
          }
        } else link.removeAttribute('aria-current')
      })
      if (position) position.textContent = `${two(active + 1)} / ${two(scenes.length)}`
    }
    const bounds = canvas.getBoundingClientRect()
    const reduce = system.matches || page.dataset.uiMotion === 'reduce'
    finale?.(bounds, reduce)
    if (!bounds.width) {
      inline ??= scenes.map((section, i) => inlineRenderer(paint, section, scenes[i - 1]))
      for (const render of inline) render(reduce)
      return
    }
    if (bounds.bottom <= 0 || bounds.top >= innerHeight) return
    const scale = Math.min(devicePixelRatio, 2)
    const width = Math.round(bounds.width * scale)
    const height = Math.round(bounds.height * scale)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    const offset = -box.top / innerHeight

    const zoom = Math.min(bounds.width / 600, bounds.height / 500)
    context.resetTransform()
    context.clearRect(0, 0, width, height)
    context.setTransform(
      scale * zoom,
      0,
      0,
      scale * zoom,
      width / 2 - 300 * scale * zoom,
      height / 2 - 250 * scale * zoom
    )
    const compact = bounds.width < 490
    // Leave extra scroll space for the globe to rotate before it breaks apart.
    const start = (index: number) => (scenes[index - 1]?.id === 'reach' ? 0.61 : 0.84)
    const end = 0.09
    const destination = boxes.findIndex(
      (rect, index) => rect.top > innerHeight * end && rect.top < innerHeight * start(index)
    )
    const from = scenes[destination - 1]
    const to = scenes[destination]
    const target = boxes[destination]
    if (!reduce && from && to && target) {
      morph(from.id, to.id, (start(destination) - target.top / innerHeight) / (start(destination) - end), compact)
    } else {
      const turn = reduce ? 0 : 0.55 * ease(clamp(offset / (box.height / innerHeight - start(current + 1))))
      chart(scene.id, turn, compact)
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  window.addEventListener('scroll', schedule, { passive: true, signal })
  window.addEventListener('resize', schedule, { signal })
  system.addEventListener('change', schedule, { signal })
  const layout = new ResizeObserver(schedule)
  layout.observe(root)
  const theme = new MutationObserver(schedule)
  theme.observe(page, { attributes: true, attributeFilter: ['data-theme', 'data-ui-motion'] })
  draw()
  document.addEventListener(
    'astro:before-swap',
    () => {
      controller.abort()
      theme.disconnect()
      layout.disconnect()
      cancelAnimationFrame(frame)
    },
    { once: true }
  )
}
document.addEventListener('astro:page-load', () => {
  const root = document.querySelector<HTMLElement>('[data-recap]')
  if (root) mount(root)
})
