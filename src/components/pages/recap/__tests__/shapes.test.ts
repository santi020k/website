import { expect, it as test } from 'vitest'
import { recapCopy } from '@/i18n/recap'
import { sampleForms } from '../shapes'

test('every chapter, including the intro and goals, has a matching grid of finite points', () => {
  for (const [columns, rows] of [
    [102, 36],
    [186, 54]
  ] as const) {
    const forms = sampleForms(columns, rows)
    expect(forms).toHaveLength(recapCopy('en').chapters.length + 2)
    for (const points of forms) {
      expect(points).toHaveLength(columns * rows)
      expect(points.every(point => point.every(Number.isFinite))).toBe(true)
    }
  }
})
