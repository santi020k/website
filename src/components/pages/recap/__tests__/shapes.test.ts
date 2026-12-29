import { expect, it as test } from 'vitest'
import { downloads, merges, recapCopy } from '@/i18n/recap'
import { markets, sampleEarth } from '../shapes'

test('all visited markets have a pin even for islands smaller than a dot', () => {
  const { land, pins } = sampleEarth()
  expect(land).toHaveLength(25000)
  expect(new Set(pins.split(';').map(pin => pin.split(',')[0]))).toEqual(new Set(markets))
  expect(markets).toHaveLength(52)
  expect(land).toContain('2')
})
test('the twelve monthly observations reconcile with the headline figures', () => {
  for (const [id, series] of [
    ['npm', downloads],
    ['github', merges]
  ] as const) {
    expect(series).toHaveLength(12)
    expect(series.reduce((sum, value) => sum + value, 0)).toBe(
      recapCopy('en').chapters.find(chapter => chapter.id === id)?.number
    )
  }
})
