import { sampleForms } from './shapes'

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
  const shapes = canvas.clientWidth < 480 ? sampleForms(102, 36) : sampleForms(186, 54)
  const controller = new AbortController()
  const { signal } = controller
  let frame = 0
  let active = -1
  let cursorX = 0
  let cursorY = 0
  let tiltX = 0
  let tiltY = 0

  const draw = () => {
    frame = 0
    const centers = scenes.map(scene => {
      const box = scene.getBoundingClientRect()
      return box.top + box.height / 2
    })
    const mid = innerHeight * 0.5
    const next = centers.findIndex(y => y > mid)
    const index = next < 0 ? centers.length - 1 : Math.max(0, next - 1)
    const start = centers[index] ?? mid
    const stop = centers[index + 1] ?? start + innerHeight
    const progress = clamp((mid - start) / (stop - start))
    const current = progress >= 0.5 && index < centers.length - 1 ? index + 1 : index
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
    const size = Math.min(bounds.width, bounds.height)
    const width = Math.round(bounds.width * scale)
    const height = Math.round(bounds.height * scale)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    const a = shapes[index]
    const b = shapes[index + 1] ?? a
    if (!a || !b) return
    const t = reduce ? current - index : ease(clamp((progress - 0.2) / 0.6))
    const burst = Math.sin(Math.PI * t)
    tiltX = reduce ? 0 : tiltX + (cursorX - tiltX) * 0.12
    tiltY = reduce ? 0 : tiltY + (cursorY - tiltY) * 0.12
    const yaw = tiltX + (reduce ? 0 : Math.sin(progress * 2 * Math.PI) * 0.32)
    const pitch = tiltY + (index === 5 ? 1 - t : 0) * 0.23 + (index === 4 ? t : 0) * 0.23
    const cosine = Math.cos(yaw)
    const sine = Math.sin(yaw)
    const c = Math.cos(pitch)
    const s = Math.sin(pitch)
    const night = page.dataset.theme === 'santi020k-dark'
    const colors = night
      ? ['#655897', '#846cdd', '#9b80fc', '#bc9aff', '#ddbcff', '#ffe7cb']
      : ['#c1b6ef', '#a18de2', '#8462dc', '#6335c7', '#411692', '#211347']
    const layers = colors.map(() => new Path2D())
    context.setTransform(1, 0, 0, 1, 0, 0)
    context.clearRect(0, 0, width, height)
    context.setTransform(scale, 0, 0, scale, width / 2, height / 2)
    const radius = size * 0.475
    for (let i = 0; i < a.length; i++) {
      const from = a[i]
      const to = b[i]
      if (!from || !to) continue
      const x = from[0] * (1 - t) + to[0] * t + burst * 0.22 * Math.sin(i * 37)
      const y = from[1] * (1 - t) + to[1] * t + burst * 0.22 * Math.cos(i * 13)
      const z = from[2] * (1 - t) + to[2] * t
      const depth = z * cosine - x * sine
      const shade = clamp(0.52 + (depth * c + y * s) * 0.62 + 0.13 * y - 0.1 * x)
      const layer = layers[Math.floor(shade * 5.99)]
      if (!layer) continue
      const px = radius * (x * cosine + z * sine)
      const py = radius * (y * c - depth * s)
      const r = Math.max(0.88, size * (0.0013 + shade * 0.0021)) * (size < 480 ? 1.45 : 1) * (1 - burst * 0.25)
      layer.moveTo(px + r, py)
      layer.arc(px, py, r, 0, Math.PI * 2)
    }
    layers.forEach((path, i) => {
      context.fillStyle = colors[i] ?? 'black'
      context.fill(path)
    })
    if (!reduce && Math.abs(cursorX - tiltX) + Math.abs(cursorY - tiltY) > 0.002) schedule()
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  root.addEventListener(
    'pointermove',
    event => {
      if (event.pointerType !== 'mouse' || system.matches || page.dataset.uiMotion === 'reduce') return
      cursorX = (event.clientX / innerWidth - 0.5) * 0.42
      cursorY = (event.clientY / innerHeight - 0.5) * 0.36
      schedule()
    },
    { signal }
  )
  root.addEventListener(
    'pointerleave',
    () => {
      cursorX = 0
      cursorY = 0
      schedule()
    },
    { signal }
  )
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
