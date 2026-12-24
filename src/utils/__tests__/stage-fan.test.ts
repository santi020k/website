import { describe, expect, test } from 'vitest'

import { fanFromCenter, stageCardPlace } from '../stage-fan'

const placesOf = (count: number, front: 'center' | 'last') =>
  Array.from({ length: count }, (_, index) => stageCardPlace(index, count, front))

describe('stage fan order', () => {
  test('puts the first item in the middle and the next ones beside it in turn', () => {
    expect(fanFromCenter([1, 2, 3, 4, 5])).toEqual([5, 3, 1, 2, 4])
    expect(fanFromCenter([1, 2])).toEqual([1, 2])
    expect(fanFromCenter([])).toEqual([])
  })

  test('keeps the best three cards within a phone screen', () => {
    const cards = fanFromCenter([1, 2, 3, 4, 5, 6, 7])
    const shown = cards.filter((_, index) => !stageCardPlace(index, cards.length, 'center').far)

    expect(new Set(shown)).toEqual(new Set([1, 2, 3]))
  })
})

describe('stage card places', () => {
  test('has one front card, in the middle of a centered fan', () => {
    expect(placesOf(5, 'center').map(({ front }) => front)).toEqual([false, false, true, false, false])
    expect(placesOf(1, 'center').map(({ front }) => front)).toEqual([true])
  })

  test('counts cards from the middle and stacks them toward the front one', () => {
    expect(placesOf(3, 'center').map(({ style }) => style)).toEqual([
      '--at: -1; --at-phone: -1; --away: 1; z-index: 2',
      '--at: 0; --at-phone: 0; --away: 0; z-index: 3',
      '--at: 1; --at-phone: 1; --away: 1; z-index: 2'
    ])
  })

  test('marks the cards whose left edge a neighbor covers', () => {
    expect(placesOf(5, 'center').map(({ after }) => after)).toEqual([false, false, false, true, true])
    expect(placesOf(3, 'last').some(({ after }) => after)).toBe(false)
  })

  test('ends a chronological row on its front card, which a phone keeps in view', () => {
    const places = placesOf(6, 'last')

    expect(places.at(-1)).toMatchObject({ far: false, front: true })
    expect(places.map(({ far }) => far)).toEqual([true, true, true, false, false, false])
    expect(places.at(-1)?.style).toContain('--at-phone: 1;')
  })
})
