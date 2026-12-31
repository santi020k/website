/**
 * The digits each odometer reel rolls through, left to right: from the digit the count starts at
 * up to the one it rests on. The last reel takes one extra turn, so the figure always moves.
 */
export const getFigureReels = ({ from, to }: Pick<ResultFigure, 'from' | 'to'>): number[][] => {
  const end = String(to)
  const start = String(from).padStart(end.length, '0').slice(-end.length)

  return [...end].map((digit, index) => {
    const first = Number(start[index])
    const turn = index === end.length - 1 && end.length > 1 ? 10 : 0
    const steps = ((Number(digit) - first + 10) % 10) + turn

    return Array.from({ length: steps + 1 }, (_, step) => (first + step) % 10)
  })
}

export interface ResultFigure {
  /** Where the count starts: the "before" value when the result names one, otherwise zero. */
  from: number
  /** The percent or plus sign written against the number. */
  suffix: string
  to: number
}

/** A whole number, with its thousands grouped as in "13,000" or the Spanish "13.000". */
const wholeNumber = String.raw`(?:[1-9]\d{0,2}(?:[.,]\d{3})+(?!\d)|\d+)`
const figurePattern = new RegExp(`(${wholeNumber})([%+]?)`, 'gu')
const rangePattern = new RegExp(String.raw`\b(?:from|de)\s+${wholeNumber}%?\s+(?:to|a)\s+\d`, 'u')

/**
 * The number inside a written result, so it can be set large beside its sentence:
 * "from 35 to 98" counts from 35 to 98, "40% better API performance" from 0 to 40%.
 * Results without a number have no figure.
 */
export const getResultFigure = (result: string | undefined): ResultFigure | undefined => {
  const numbers = [...(result ?? '').matchAll(figurePattern)].map(([, value = '', suffix = '']) => ({
    suffix,
    value: Number(value.replace(/[.,]/gu, ''))
  }))
  const [first, second] = numbers

  if (!first) return undefined
  if (second && rangePattern.test(result ?? '')) return { from: first.value, suffix: second.suffix, to: second.value }

  return { from: 0, suffix: first.suffix, to: first.value }
}
