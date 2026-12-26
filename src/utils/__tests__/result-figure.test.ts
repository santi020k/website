import { describe, expect, it as test } from 'vitest'

import { getFigureReels, getResultFigure } from '@/utils/result-figure'

describe('getFigureReels', () => {
  test('rolls every reel from its first digit to the one it rests on', () => {
    const reels = getFigureReels({ from: 35, to: 98 })

    expect(reels.map(reel => reel[0])).toEqual([3, 5])
    expect(reels.map(reel => reel.at(-1))).toEqual([9, 8])
    expect(reels[0]).toEqual([3, 4, 5, 6, 7, 8, 9])
    expect(reels[1]).toHaveLength(14)
  })

  test('keeps one reel for a single digit and turns a final zero', () => {
    expect(getFigureReels({ from: 0, to: 6 })).toEqual([[0, 1, 2, 3, 4, 5, 6]])
    expect(getFigureReels({ from: 0, to: 40 })[1]).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0])
  })
})

describe('getResultFigure', () => {
  test.each([
    ['Marcone: Lighthouse score improved from 35 to 98', { from: 35, suffix: '', to: 98 }],
    ['Marcone: la puntuación de Lighthouse pasó de 35 a 98', { from: 35, suffix: '', to: 98 }],
    ['40% better API performance', { from: 0, suffix: '%', to: 40 }],
    ['56+ pull requests merged across two codebases', { from: 0, suffix: '+', to: 56 }],
    ['Más de 56 pull requests integrados en dos bases de código', { from: 0, suffix: '', to: 56 }],
    ['More than 13,000 npm downloads', { from: 0, suffix: '', to: 13_000 }],
    ['Más de 13.000 descargas de npm', { from: 0, suffix: '', to: 13_000 }],
    ['Downloads grew from 1,000 to 13,000+', { from: 1000, suffix: '+', to: 13_000 }],
    ['Guided 2–3 mid and junior developers in parallel', { from: 0, suffix: '', to: 2 }]
  ])('reads %s', (result, figure) => {
    expect(getResultFigure(result)).toEqual(figure)
  })

  test('has no figure without a number', () => {
    expect(getResultFigure('Multiple client launches in parallel')).toBeUndefined()
    expect(getResultFigure(undefined)).toBeUndefined()
  })
})
