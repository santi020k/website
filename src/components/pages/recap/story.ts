import { makeChart } from './charts'

const clamp = (value: number) => Math.max(0, Math.min(1, value))
const ease = (fraction: number) => fraction * fraction * (3 - 2 * fraction)
const two = (n: number) => String(n).padStart(2, '0')

const mount = (root: HTMLElement) => {
  const canvas = root.querySelector('canvas')
  const context = canvas?.getContext('2d')
  if (!canvas || !context) return
  const scenes = Array.from(root.querySelectorAll<HTMLElement>('[data-scene]'))
  const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-deck] a'))
  const position = root.querySelector('[data-position]')
  const system = matchMedia('(prefers-reduced-motion: reduce)')
  const page = document.documentElement
  const chart = makeChart(canvas, context)
  const controller = new AbortController()
  const { signal } = controller
  let frame = 0
  let active = -1
  const draw = () => {
    frame = 0
    const boxes = scenes.map(section => section.getBoundingClientRect())
    const current = Math.max(0, boxes.filter(rect => rect.top <= innerHeight * 0.62).length - 1)
    const scene = scenes[current]
    const box = boxes[current]
    if (!box || !scene) return
    if (active !== current) {
      active = current
      links.forEach((link, i) => {
        if (i === active) link.setAttribute('aria-current', 'step')
        else link.removeAttribute('aria-current')
      })
      if (position) position.textContent = `${two(active + 1)} / ${two(scenes.length)}`
    }
    const bounds = canvas.getBoundingClientRect()
    if (bounds.bottom <= 0 || bounds.top >= innerHeight || !bounds.width) return
    const reduce = system.matches || page.dataset.uiMotion === 'reduce'
    const scale = Math.min(devicePixelRatio, 2)
    const width = Math.round(bounds.width * scale)
    const height = Math.round(bounds.height * scale)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    const offset = -box.top / innerHeight
    const p = reduce ? 1 : ease(clamp((offset + 0.62) / 0.58))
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
    const previous = scenes[current - 1]
    const blend = reduce ? 1 : ease(clamp((offset + 0.62) * 5))
    if (previous && blend < 1) {
      context.globalAlpha = 1 - blend
      chart(previous.id, 1, 0.55, compact)
    }
    context.globalAlpha = blend
    const turn =
      offset < 0
        ? Math.max(-0.35, offset)
        : Math.min(0.55, (offset * 0.55) / Math.max(0.38, box.height / innerHeight - 0.62))
    chart(scene.id, p, reduce ? 0 : turn, compact)
    context.globalAlpha = 1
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
