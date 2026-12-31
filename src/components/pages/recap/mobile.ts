import type { createChartRenderer } from './charts'
import { type Dot, pairDots } from './motion'

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => v * v * (3 - 2 * v)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// Each particle leaves through the side of the chart, travels in the gutter,
// then turns back into the next chart. Never interpolate across the copy.
export function streamPoint(a: Dot, b: Dot, from: DOMRect, to: DOMRect, edge: number, progress: number, seed: number) {
  const t = clamp((progress - 0.32 * seed) / 0.68)
  const depart = ease(clamp(t / 0.29))
  const travel = clamp((t - 0.29) / 0.42)
  const arrive = ease(clamp((t - 0.71) / 0.29))
  const side = a.x + b.x < 600 ? -1 : 1
  const center = from.left + from.width / 2
  const wave = Math.sin(travel * 7 + seed * 2)
  const lane = center + side * (center - edge * (0.5 + 0.21 * wave + 0.21 * Math.sin(seed * 3417)))
  const x = mix(mix(from.left + (a.x * from.width) / 600, lane, depart), to.left + (b.x * to.width) / 600, arrive)
  const exit = from.top + from.height * (0.72 + seed * 0.24)
  const entry = to.top + to.height * (0.04 + seed * 0.24)
  const y = mix(
    mix(from.top + (a.y * from.height) / 500, exit, depart),
    mix(entry, to.top + (b.y * to.height) / 500, arrive),
    travel
  )
  const r = mix(mix((a.r * from.width) / 600, 1.05, depart), (b.r * to.width) / 600, arrive)
  return { x, y, r, depart, arrive }
}

export function createMobileStory(
  root: HTMLElement,
  scenes: HTMLElement[],
  paint: ReturnType<typeof createChartRenderer>
) {
  const layer = root.querySelector<HTMLCanvasElement>('[data-stream]')
  const ctx = layer?.getContext('2d')
  if (!layer || !ctx) return
  const frames = scenes.flatMap(scene => {
    const canvas = scene.querySelector('canvas')
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return []
    return [{ canvas, context, id: scene.id, last: '' }]
  })
  const panel = root.querySelector('[data-panel]')
  const capture = (id: string, turn: number) => {
    const dots: Dot[] = []
    ctx.save()
    ctx.beginPath()
    ctx.clip()
    paint(ctx, id, turn, true, dots)
    ctx.restore()
    return dots
  }
  let key = ''
  let pairs: ReturnType<typeof pairDots> = []
  function drawStream(
    surface: HTMLCanvasElement,
    context: CanvasRenderingContext2D,
    from: string,
    to: string,
    box: DOMRect,
    next: DOMRect,
    progress: number
  ) {
    const theme = document.documentElement.dataset.theme
    const scale = Math.min(devicePixelRatio, 2)
    const token = [from, theme].join('/')
    if (token !== key) {
      pairs = pairDots(capture(from, 0.55), capture(to, 0))
      key = token
    }
    surface.hidden = false
    const width = document.documentElement.clientWidth
    const height = innerHeight
    if (surface.width !== Math.round(width * scale) || surface.height !== Math.round(height * scale)) {
      surface.width = Math.round(width * scale)
      surface.height = Math.round(height * scale)
    }
    context.setTransform(scale, 0, 0, scale, 0, 0)
    context.clearRect(0, 0, width, height)
    const edge = Math.min(26, panel?.getBoundingClientRect().left ?? 16) - 3
    context.save()
    // Clip to the two illustrations and the empty gutters, even with expanded details.
    context.beginPath()
    context.rect(0, box.top, width, box.height)
    context.rect(0, next.top, width, next.height)
    context.rect(0, 0, edge, height)
    context.rect(width - edge, 0, edge, height)
    context.clip()
    const accent = theme === 'santi020k-dark' ? '#bc9aff' : '#6432cb'
    const strength = Math.min(0.78, 13 / Math.sqrt(pairs.length))
    for (const [j, { a, b }] of pairs.entries()) {
      const { x, y, r, depart, arrive } = streamPoint(a, b, box, next, edge, progress, (j * 0.61803398875) % 1)
      if (r < 0.05 || y < -r || y > height + r) continue
      context.beginPath()
      context.arc(x, y, r, 0, 2 * Math.PI)
      context.fillStyle = accent
      if (depart < 0.65) context.fillStyle = a.color
      if (arrive > 0.35) context.fillStyle = b.color
      context.globalAlpha = mix(mix(a.alpha, strength, depart), b.alpha, arrive)
      context.fill()
    }
    context.restore()
  }
  return (mobile: boolean, reduce: boolean) => {
    if (!mobile) {
      layer.hidden = true
      return
    }
    const scale = Math.min(devicePixelRatio, 2)
    const theme = document.documentElement.dataset.theme
    const boxes = frames.map(({ canvas }) => canvas.getBoundingClientRect())
    const center = innerHeight / 2
    const hold = innerHeight * 0.11
    let source = -1
    let progress = 0
    // Hold each chart around the viewport centre before sending its dots on.
    // Leave enough room for the last one to settle before the footer takes over.
    if (!reduce && !root.hasAttribute('data-ending')) {
      for (const [i, box] of boxes.entries()) {
        const next = boxes[i + 1]
        const frame = frames[i]
        const target = frames[i + 1]
        if (!next || !frame || !target) continue
        const end =
          target.id === 'goals'
            ? Math.min(
                center + hold,
                innerHeight * 0.92 - (root.getBoundingClientRect().bottom - next.bottom) - 32 - next.height / 2
              )
            : center + hold
        const travelled = center - hold - box.top - box.height / 2
        const left = next.top + next.height / 2 - end
        if (travelled <= 0 || left <= 0) continue
        source = i
        progress = travelled / (travelled + left)
        drawStream(layer, ctx, frame.id, target.id, box, next, progress)
        break
      }
    }
    layer.hidden = source < 0
    for (const [i, frame] of frames.entries()) {
      const box = boxes[i]
      if (!box?.width || box.bottom <= 0 || box.top >= innerHeight) continue
      const offset = center - box.top - box.height / 2
      const turn = !reduce && frame.id === 'reach' ? 0.55 * ease(clamp((offset + hold) / (2 * hold))) : 0
      const moving = source >= 0 && (i === source || i === source + 1)
      const opacity = moving ? clamp(1 - 9 * (i === source ? progress : 1 - progress)) : 1
      const { canvas, context, id } = frame
      const width = Math.round(box.width * scale)
      const token = [width, theme, turn, opacity, moving].join('/')
      if (frame.last === token) continue
      frame.last = token
      if (canvas.width !== width) {
        canvas.width = width
        canvas.height = Math.round((width * 5) / 6)
      }
      context.setTransform(width / 600, 0, 0, width / 600, 0, 0)
      context.clearRect(0, 0, 600, 501)
      if (!opacity) continue
      context.globalAlpha = opacity
      paint(context, id, turn, true, moving ? null : undefined)
      context.globalAlpha = 1
    }
  }
}
