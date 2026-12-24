const numberPattern = /-?\d+(?:\.\d+)?/gu

const numbersIn = (path: string) => [...path.matchAll(numberPattern)].map(([value]) => Number(value))

const extentOf = (values: readonly number[]) => {
  let low = Number.POSITIVE_INFINITY
  let high = Number.NEGATIVE_INFINITY

  for (const value of values) {
    low = Math.min(low, value)
    high = Math.max(high, value)
  }

  return high - low
}

/** Steps per unit that keep every point within a thousandth of the shape's size, and never below a hundredth. */
const precisionFor = (path: string) => {
  const values = numbersIn(path)
  const isX = (_: number, index: number) => index % 2 === 0
  const isY = (_: number, index: number) => index % 2 === 1
  const size = Math.max(extentOf(values.filter(isX)), extentOf(values.filter(isY)))

  if (size >= 5) return 100

  return size >= 0.5 ? 1000 : 10_000
}

/** Joins numbers with a space only where the next one could be read as part of the last. */
const joinNumbers = (numbers: readonly string[]) => {
  let text = ''
  let previous = ''

  for (const number of numbers) {
    const standsAlone = number.startsWith('-') || (number.startsWith('.') && previous.includes('.'))

    text += previous === '' || standsAlone ? number : ` ${number}`
    previous = number
  }

  return text
}

const compactOutline = (outline: string, precision: number) => {
  // Shortest text: ".5" for 0.5 and "-12" for -12.
  const toText = (amount: number) => String(amount / precision).replace(/^(-?)0\./u, '$1.')
  const values = numbersIn(outline).map(value => Math.round(value * precision))
  const [startX, startY] = values

  if (startX === undefined || startY === undefined) return ''

  const steps: string[] = []
  let x = startX
  let y = startY

  for (let index = 2; index + 1 < values.length; index += 2) {
    const nextX = values[index] ?? x
    const nextY = values[index + 1] ?? y

    if (nextX === x && nextY === y) continue

    steps.push(toText(nextX - x), toText(nextY - y))

    x = nextX
    y = nextY
  }

  return `M${joinNumbers([toText(startX), toText(startY)])}${steps.length > 0 ? `l${joinNumbers(steps)}` : ''}z`
}

/**
 * Rewrites an SVG path of closed straight outlines (`M`, `L` and `Z` only) as steps from one point
 * to the next. The text takes about half the space, because neighbouring points share most of their
 * digits, and the shape stays the same at any size: Monaco keeps more decimals than Brazil.
 */
export const compactPath = (path: string) => {
  const precision = precisionFor(path)

  return path
    .split('Z')
    .map(outline => compactOutline(outline, precision))
    .join('')
}
