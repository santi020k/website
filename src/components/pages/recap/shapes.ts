// Each surface has the same lattice, so a dot keeps its neighbours throughout a scroll.
type Point = [number, number, number]
const { cos, sin, PI, sqrt } = Math
const turn = 2 * PI

const knot = (t: number): Point => [(2 + cos(3 * t)) * cos(2 * t), (2 + cos(3 * t)) * sin(2 * t), 1.5 * sin(3 * t)]

const loop = (u: number, v: number): Point => {
  const t = turn * u + 0.34
  const [x, y, z] = knot(t)
  const [a, b, c] = knot(t + 0.001)
  const dx = a - x
  const dy = b - y
  const dz = c - z
  const length = Math.hypot(dx, dy, dz)
  const flat = Math.hypot(dx, dy)
  const across = 0.75 * cos(turn * v)
  const depth = 0.75 * sin(turn * v)
  return [
    (x - (across * dy) / flat - (depth * dx * dz) / (length * flat)) / 3.85,
    (y + (across * dx) / flat - (depth * dy * dz) / (length * flat)) / 3.85,
    (z + (depth * flat) / length) / 3.85
  ]
}

const packages = (u: number, v: number): Point => {
  const side = Math.floor(u * 3)
  const a = (u * 3 - side) * 2 - 1
  const b = 2 * v - 1
  const x = side === 0 ? 1 : a
  const y = side === 1 ? -1 : b
  const sideDepth = side === 1 ? b : a
  const z = side === 2 ? 1 : sideDepth
  return [(x - z) * 0.42, y * 0.48 + (x + z) * 0.23, (x + z - y) * 0.28]
}

const branches = (u: number, v: number): Point => {
  const phase = turn * v
  const wave = 2 * PI * u
  const offset = sin(wave) * 0.46
  const sign = v < 0.5 ? -1 : 1
  return [1.7 * u - 0.85, offset * sign + 0.13 * sin(phase * 2), 0.42 * cos(wave) * sign + 0.14 * cos(phase * 2)]
}

const tunnel = (u: number, v: number): Point => {
  const r = 0.08 + u * u
  const a = turn * v + u * 2.2
  return [r * cos(a) + 0.32 * (1 - u), r * sin(a) - 0.19 * (1 - u), u - 0.4]
}

const pages = (u: number, v: number): Point => {
  const leaf = Math.floor(v * 6)
  const edge = v * 6 - leaf
  const x = 2 * u - 1
  return [
    x * 0.85,
    (edge - 0.5) * 0.92 - 0.3 * sin(3 * Math.abs(x)) + 0.058 * leaf + 0.18 * x,
    edge * 0.75 - leaf * 0.12
  ]
}

const planet = (u: number, v: number): Point => {
  const latitude = (v - 0.5) * PI
  const r = 0.78 * cos(latitude)
  return [r * cos(turn * u), 0.78 * sin(latitude), r * sin(turn * u)]
}

const pulse = (u: number, v: number): Point => {
  const x = u * 2 - 1
  const angle = v * turn
  const r = 0.09 + 0.55 * Math.exp(-5 * x * x)
  return [x, 0.26 * x + sin(angle + x * 2) * r, cos(angle) * r]
}

const sunrise = (u: number, v: number): Point => {
  if (v < 0.36) {
    const r = 0.44 * sqrt(v / 0.36)
    return [r * cos(u * turn), r * sin(u * turn) - 0.32, 0.5]
  }
  const x = u * 2 - 1
  return [x, 0.08 * sin(x * 6 + v * 9) + 0.13 * sin(x * 3 + v * 7) + v - 0.32, v - 0.7]
}

const forms = [loop, packages, branches, tunnel, pages, planet, pulse, sunrise]
export const sampleForms = (columns: number, rows: number) =>
  forms.map(form =>
    Array.from({ length: columns * rows }, (_, i) => form((i % columns) / columns, Math.floor(i / columns) / rows))
  )
