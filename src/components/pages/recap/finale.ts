import type { createChartRenderer } from './charts'
import { createMorph, type Dot } from './motion'

const clamp = (v: number) => Math.min(1, Math.max(0, v))

// A tall viewport can reach the document end before the arc reaches the header.
export function finaleProgress(top: number, height: number, remaining: number) {
  const distance = height * 0.92 - top
  if (distance <= 0) return 0
  return clamp(distance / Math.min(height * 0.7, distance + Math.max(0, remaining)))
}

// Sample the same round dashes as the static SVG, in the charts' 600 × 500 frame.
function arcDots(svg: SVGSVGElement, dots: Dot[]) {
  const { width, height } = svg.viewBox.baseVal
  const scale = 600 / width
  const color = getComputedStyle(svg).color
  for (const ring of svg.querySelectorAll('circle')) {
    const radius = ring.r.baseVal.value
    const spacing = Number(ring.getAttribute('stroke-dasharray')?.split(' ')[1])
    if (!(spacing > 0)) continue
    const r = (Number(ring.getAttribute('stroke-width')) * scale) / 2
    const opacity = Number(ring.getAttribute('opacity'))
    for (let distance = 0; distance < 2 * Math.PI * radius; distance += spacing) {
      const angle = distance / radius
      const x = ring.cx.baseVal.value + radius * Math.cos(angle)
      const y = ring.cy.baseVal.value + radius * Math.sin(angle)
      const fade = clamp((height - y) / (height * 0.4))
      if (!fade) continue
      dots.push({
        x: x * scale,
        y: 250 + (y - height / 2) * scale,
        r,
        color,
        alpha: opacity * fade
      })
    }
  }
}

export function createFinale(root: HTMLElement, paint: ReturnType<typeof createChartRenderer>) {
  const layer = document.querySelector<HTMLCanvasElement>('[data-finale]')
  const ctx = layer?.getContext('2d')
  const inline = root.querySelector('#goals canvas')
  const close = document.querySelector('[data-recap-close]')
  const arc = close?.querySelector<SVGSVGElement>('.mono-shell > svg')
  if (!layer || !ctx || !inline || !arc || !close) return
  const morph = createMorph(ctx, (id, turn, compact, dots) => {
    if (id === 'goals') paint(ctx, id, turn, compact, dots)
    else if (dots) arcDots(arc, dots)
  })

  let last = 0
  return (stage: DOMRect, reduce: boolean) => {
    const top = close.getBoundingClientRect().top
    const remaining = document.documentElement.scrollHeight - scrollY - innerHeight
    const progress = reduce ? 0 : finaleProgress(top, innerHeight, remaining)
    const moving = progress > 0 && progress < 1
    if (!moving && last === progress) return
    last = progress
    layer.hidden = !moving
    root.toggleAttribute('data-ending', progress > 0)
    root.style.setProperty('--deck-opacity', String(1 - clamp(progress * 6)))
    arc.style.visibility = moving ? 'hidden' : ''
    if (!moving) return

    // Interpolate the frame as well as the dots so both ends line up on resize.
    const source = stage.width ? stage : inline.getBoundingClientRect()
    const target = arc.getBoundingClientRect()
    const start = Math.min(source.width / 600, source.height / 500)
    const end = target.width / 600
    const mix = (a: number, b: number) => a + (b - a) * progress
    const scale = mix(start, end)
    const x = mix(source.left + source.width / 2, target.left + target.width / 2) - 300 * scale
    const y = mix(source.top + source.height / 2, target.top + target.height / 2) - 250 * scale
    layer.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
    const density = Math.min(devicePixelRatio, 2) * Math.max(start, end)
    if (layer.width !== Math.round(600 * density)) {
      layer.width = Math.round(600 * density)
      layer.height = Math.round(500 * density)
    }
    ctx.setTransform(density, 0, 0, density, 0, 0)
    ctx.clearRect(0, 0, 601, 501)
    // Give the dots more weight while they cross the light/dark boundary.
    const weight = 1 + 0.55 * Math.sin(Math.PI * progress) ** 2
    morph('goals', 'arc', progress, !stage.width || stage.width < 490, weight)
  }
}
