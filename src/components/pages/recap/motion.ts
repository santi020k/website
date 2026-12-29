export type Dot = { x: number; y: number; r: number; color: string; alpha: number }

const ease = (t: number) => t * t * (3 - 2 * t)
const clamp = (t: number) => Math.min(1, Math.max(0, t))

// Divide both pictures into matching neighbourhoods. When a cluster
// divides, all but one of its children start at radius zero.
export function pairDots(from: Dot[], to: Dot[]) {
  const pairs: { a: Dot; b: Dot }[] = []
  function split(left: Dot[], right: Dot[], horizontal: boolean) {
    if (!left.length || !right.length) return
    if (left.length === 1 || right.length === 1) {
      for (let i = 0; i < Math.max(left.length, right.length); i++) {
        const a = left[i] ?? left[0],
          b = right[i] ?? right[0]
        if (a && b) pairs.push({ a: left[i] ? a : { ...a, r: 0 }, b: right[i] ? b : { ...b, r: 0 } })
      }
      return
    }
    const axis = horizontal ? 'x' : 'y'
    const compare = (a: Dot, b: Dot) => a[axis] - b[axis]
    left.sort(compare)
    right.sort(compare)
    const l = Math.floor(left.length / 2),
      r = Math.floor(right.length / 2)
    split(left.slice(0, l), right.slice(0, r), !horizontal)
    split(left.slice(l), right.slice(r), !horizontal)
  }
  split([...from], [...to], true)
  return pairs
}

export function tween(a: Dot, b: Dot, progress: number) {
  const delay = (0.24 * (a.x + b.x)) / 1200
  const t = ease(clamp((progress - delay) / 0.76))
  const bend = t * (1 - t) * 0.65
  return {
    x: a.x + (b.x - a.x) * t - (b.y - a.y) * bend,
    y: a.y + (b.y - a.y) * t + (b.x - a.x) * bend,
    r: a.r + (b.r - a.r) * t,
    alpha: a.alpha + (b.alpha - a.alpha) * t,
    t
  }
}

export function createMorph(
  context: CanvasRenderingContext2D,
  chart: (id: string, turn: number, compact: boolean, dots?: Dot[] | null) => void
) {
  let key = ''
  let pairs: ReturnType<typeof pairDots> = []
  function capture(id: string, turn: number, compact: boolean) {
    const dots: Dot[] = []
    context.save()
    context.beginPath()
    context.clip()
    chart(id, turn, compact, dots)
    context.restore()
    return dots
  }
  return (from: string, to: string, progress: number, compact: boolean, weight = 1) => {
    const next = [from, to, compact, document.documentElement.dataset.theme].join('/')
    if (key !== next) {
      pairs = pairDots(capture(from, 0.55, compact), capture(to, 0, compact))
      key = next
    }
    // Keep type still as the marks move. Only the captions dissolve.
    if (progress < 0.25 || progress > 0.75) {
      context.save()
      context.globalAlpha = ease(clamp(Math.abs(progress - 0.5) * 4 - 1))
      if (progress < 0.5) chart(from, 0.55, compact, null)
      else chart(to, 0, compact, null)
      context.restore()
    }
    for (const { a, b } of pairs) {
      const { x, y, r, alpha, t } = tween(a, b, progress)
      if (r < 0.06) continue
      context.beginPath()
      context.arc(x, y, r * weight, 0, 2 * Math.PI)
      context.fillStyle = a.color
      context.globalAlpha = alpha * (a.color === b.color ? 1 : 1 - t)
      context.fill()
      if (a.color !== b.color) {
        context.globalAlpha = alpha * t
        context.fillStyle = b.color
        context.fill()
      }
    }
    context.globalAlpha = 1
  }
}
