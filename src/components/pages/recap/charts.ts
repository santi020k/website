import { downloads, merges, recapCopy } from '@/i18n/recap'

const tau = 2 * Math.PI
const clamp = (v: number) => Math.max(0, Math.min(1, v))
export function makeChart(canvas: HTMLCanvasElement, c: CanvasRenderingContext2D) {
  const es = canvas.dataset.lang === 'es'
  const locale = es ? 'es' : 'en'
  const copy = recapCopy(locale)
  const format = new Intl.NumberFormat(es ? 'es-CO' : 'en-US')
  const month = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
  const months = downloads.map((_, i) => month.format(Date.UTC(2026, i, 1)).replace('.', ''))
  const total = downloads.reduce((a, b) => a + b, 0)
  let count = 0
  const cumulative = [
    0,
    ...downloads.map(value => {
      count += value
      return count / total
    })
  ]
  const points: { lon: number; x: number; y: number; tone: string }[] = []
  function add(x: number, y: number, tone: string) {
    const lat = ((84 - y * 0.36) * tau) / 360
    points.push({ lon: (x / 1000 - 0.5) * tau, x: Math.cos(lat), y: Math.sin(lat), tone })
  }
  Array.from(canvas.dataset.land ?? '').forEach((tone, i) => {
    if (tone !== '0') add((i % 250) * 4 + 2, Math.floor(i / 250) * 4 + 2, tone)
  })
  for (const pin of (canvas.dataset.pins ?? '').split(';')) {
    const [code, x, y] = pin.split(',')
    if (code) add(Number(x), Number(y), code)
  }
  return (id: string, p: number, offset: number, compact: boolean) => {
    const night = document.documentElement.dataset.theme === 'santi020k-dark'
    const ink = night ? '#fafafa' : '#15131b',
      accent = night ? '#bc9aff' : '#6432cb',
      soft = night ? '#bbb6ca' : '#605d6b',
      muted = night ? '#46414e' : '#d9d6e1'
    const type = compact ? 20 : 14
    function label(text: string, x: number, y: number, color = soft, align: CanvasTextAlign = 'left', size = type) {
      c.fillStyle = color
      c.font = `550 ${size}px Inter,system-ui,sans-serif`
      c.textAlign = align
      c.textBaseline = 'middle'
      c.fillText(text, x, y)
    }
    function dot(x: number, y: number, r: number, color: string) {
      c.fillStyle = color
      c.beginPath()
      c.arc(x, y, r, 0, tau)
      c.fill()
    }
    function rule(y: number) {
      c.fillStyle = muted
      c.fillRect(26, y, 548, 1)
    }
    if (id === 'year') {
      // The surface follows the cumulative download curve. Each ridge ends at a month boundary.
      const opacity = c.globalAlpha
      for (let j = 0; j < 65; j++) {
        const depth = j / 64
        for (let i = 0; i <= 144; i++) {
          const index = Math.floor(i / 12)
          const a = cumulative[index] ?? 1
          const h = a + (((cumulative[index + 1] ?? 1) - a) * (i % 12)) / 12
          const x = 20 + i * 3.27 + depth * 94
          const y = 310 - h * 265 + depth * 112 + Math.sin(depth * 5 + i / 25 + offset * 3) * 18
          c.globalAlpha = opacity * (0.24 + depth * 0.72)
          dot(x, y, i % 12 === 0 ? 2 : 1.25, i % 12 === 0 ? ink : accent)
        }
      }
      c.globalAlpha = opacity
      label(format.format(total), 475, 29, accent, 'right', type + 7)
      label(es ? 'Descargas acumuladas · npm' : 'Cumulative downloads · npm', 26, 473, ink)
      label('2026', 575, 473, soft, 'right')
    } else if (id === 'npm') {
      label(copy.chart, 26, 36, ink)
      label(es ? 'Hasta el 27 dic' : 'To Dec 27', 574, 36, soft, 'right')
      rule(65)
      const peak = Math.max(...downloads)
      const top = (v: number) => 402 - (288 * v) / peak
      const x = (i: number) => 42 + i * 46.5
      for (let j = 0; j <= 110 * p; j++) {
        const i = Math.floor(j / 10)
        const start = downloads[i] ?? 0
        const end = downloads[i + 1] ?? start
        const y = top(start + ((end - start) * (j % 10)) / 10)
        const left = x(j / 10)
        for (let k = 398; k > y + 5; k -= 6) {
          c.save()
          c.globalAlpha *= 0.18 + (0.7 * (398 - k)) / 288
          dot(left, k, 1.85, accent)
          c.restore()
        }
        dot(left, y, 2.45, accent)
      }
      months.forEach((name, i) => {
        const value = downloads[i] ?? 0
        const y = top(value)
        label(name, x(i), 440, soft, 'center', compact ? 18 : 14)
        if (i > 11 * p) return
        dot(x(i), y, 6, ink)
        if ([1, 7, 11].includes(i))
          label(format.format(value), x(i), y - 23, ink, i === 11 ? 'right' : 'center', type + 4)
      })
    } else if (id === 'github') {
      label(es ? 'Integraciones por mes' : 'Merged pull requests by month', 26, 36, ink)
      label(es ? 'Hasta el 28 dic' : 'To Dec 28', 574, 36, soft, 'right')
      rule(65)
      label(es ? '1 punto = 1 integración' : '1 dot = 1 merge', 26, 88)
      merges.forEach((value, i) => {
        const x = 47 + i * 46
        const progress = clamp((p * 15 - i) / 4)
        const color = i === 11 ? accent : ink
        for (let j = 0; j < value; j++) {
          dot(x + ((j % 5) - 2) * 8, 402 - Math.floor(j / 5) * 11, 3.55, j < value * progress ? color : muted)
        }
        label(months[i] ?? '', x, 440, i === 11 ? accent : soft, 'center', compact ? 18 : 14)
        if (progress > 0.95 && value > 0)
          label(format.format(value), x, 389 - Math.ceil(value / 5) * 11, color, 'center', type)
      })
    } else if (id === 'reach') {
      const angle = ((-93 + offset * 400) * tau) / 360
      const R = 208
      const project = (lon: number, lat: number) =>
        [
          300 + R * Math.sin(lon - angle) * Math.cos(lat),
          230 - R * (Math.sin(lat) * 0.94 - Math.cos(lon - angle) * Math.cos(lat) * 0.342),
          Math.cos(lon - angle) * Math.cos(lat) * 0.94 + Math.sin(lat) * 0.342
        ] as const
      c.save()
      c.beginPath()
      c.arc(300, 230, R, 0, tau)
      c.strokeStyle = muted
      c.stroke()
      c.clip()
      for (let j = -5; j < 6; j++)
        for (let i = 0; i < 360; i += 2) {
          const [x, y, z] = project((i * tau) / 360, (j * tau) / 24)
          if (z > 0) dot(x, y, 0.85, muted)
        }
      const highlights: { u: number; v: number; tone: string }[] = []
      for (const point of points) {
        const { x, y, tone, lon } = point
        const a = lon - angle
        const z = Math.cos(a) * x * 0.94 + y * 0.342
        if (z <= 0) continue
        const u = 300 + R * Math.sin(a) * x,
          v = 230 - R * (y * 0.94 - Math.cos(a) * x * 0.342)
        if (tone === '1' || tone === '2') dot(u, v, 1.05 + z * 0.97, tone === '2' ? accent : muted)
        else highlights.push({ u, v, tone })
      }
      for (const { u, v } of highlights) {
        c.save()
        c.globalAlpha *= 0.26
        dot(u, v, 10, accent)
        c.restore()
        dot(u, v, 4.7, ink)
        dot(u, v, 2.1, night ? 'black' : 'white')
      }
      c.restore()
      const leaders = copy.chapters.find(ch => ch.id === 'reach')?.comparison?.rows ?? []
      const leader = highlights
        .filter(pin => ['US', 'CN', 'SG', 'CO'].includes(pin.tone))
        .sort((a, b) => Math.abs(a.u - 300) - Math.abs(b.u - 300))[0]
      const market = leader && leaders[['US', 'CN', 'CO', 'SG'].indexOf(leader.tone)]
      if (leader && market) {
        const left = leader.u < 300
        const line = left ? 54 : 546
        c.strokeStyle = ink
        c.beginPath()
        c.moveTo(leader.u, leader.v)
        c.lineTo(line, leader.v)
        c.lineTo(line, 77)
        c.stroke()
        const align = left ? 'left' : 'right'
        label(market.label, line, 29, ink, align, type + 1)
        label(format.format(market.value), line, 56, accent, align, type + 5)
      }
      dot(40, 470, 6, accent)
      label(es ? '52 países y regiones' : '52 countries and regions', 56, 470, ink)
      label(es ? 'Visitas web' : 'Web visits', 565, 470, soft, 'right')
    } else if (id === 'writing') {
      label(es ? 'Artículos publicados' : 'Articles published', 26, 42, ink)
      rule(72)
      for (const [j, n] of [8, 41].entries()) {
        const y = 125 + j * 135
        label(String(2025 + j), 26, y, soft)
        label(String(n), 571, y, j ? accent : ink, 'right', 36)
        const tone = j ? accent : ink
        for (let k = 0; k < n; k++) dot(32 + k * 13.3, y + 46, 5.45, k < n * p ? tone : muted)
      }
      rule(366)
      label(es ? 'Un punto por artículo' : 'One dot per article', 26, 406)
      label('EN + ES', 574, 406, ink, 'right')
    } else if (id === 'site') {
      const rows = copy.chapters.find(row => row.id === id)?.comparison?.rows ?? []
      for (const [i, row] of rows.entries()) {
        const tone = i ? accent : ink
        for (let j = 0; j < 100; j++) {
          const radius = 233 - i * 55
          const a = Math.PI * (1 + j / 99)
          dot(
            300 + radius * Math.cos(a),
            322 + radius * Math.sin(a),
            i ? 2.5 : 3.2,
            j < (100 * p * row.value) / 2500 ? tone : muted
          )
        }
        label(row.label, 48, 370 + i * 44, i ? accent : ink)
        label(`${format.format(row.value)} ms`, 555, 370 + i * 44, i ? accent : ink, 'right', type + 7)
      }
      label('LCP · p75', 300, 273, soft, 'center', type + 5)
      label('0', 68, 346, soft, 'center')
      label(es ? '2,5 s' : '2.5 s', 531, 346, soft, 'center')
    } else {
      const goals = id === 'goals'
      const rows = goals
        ? ([
            ['npm', total / 1000000, `${format.format(total)} → ${format.format(1000000)}`],
            [es ? 'Artículos' : 'Articles', 41 / 52, '41 → 52'],
            ['LCP', 1200 / 1445, '1445 → 1200 ms']
          ] as const)
        : ([
            [es ? 'Antes' : 'Before', 1, '300 ms'],
            [es ? 'Con caché' : 'Cached', 0.1, '30 ms']
          ] as const)
      const benchmark = es ? 'Tilde · 9000 archivos' : 'Tilde · 9,000 files'
      label(goals ? '2026 → 2027' : benchmark, 26, 42, ink)
      rule(72)
      for (const [i, [name, value, caption]] of rows.entries()) {
        const y = goals ? 119 + i * 126 : 144 + i * 163
        label(name, 26, y, ink)
        label(caption, 574, y, accent, 'right', type + 9)
        const tone = i || goals ? accent : ink
        for (let j = 0; j < 60; j++)
          for (let k = 0; k < (goals ? 3 : 6); k++) {
            dot(30 + j * 9.2, y + 36 + k * 9, 3.65, j < 60 * value * p ? tone : muted)
          }
      }
    }
  }
}
