import { describe, expect, it as test } from 'vitest'
import { localizePath } from '..'
import { recapCopy } from '../recap'

describe('annual recap', () => {
  test('links both languages to the same chapter', () => {
    expect(localizePath('/recap/2026/#speed', 'es')).toBe('/es/recap/2026/#speed')
    expect(localizePath('/es/recap/2026/#speed', 'en')).toBe('/recap/2026/#speed')
  })

  test('shares chapter anchors, evidence and project links across translations', () => {
    const evidence = (locale: 'es' | 'en') =>
      recapCopy(locale).chapters.map(({ id, link, comparison }) => [id, link, comparison?.rows.map(row => row.value)])
    expect(evidence('es')).toEqual(evidence('en'))
    const { chapters, targets } = recapCopy('es')
    expect(new Set(chapters.map(chapter => chapter.id)).size).toBe(6)
    expect(targets).toHaveLength(3)
  })
})
