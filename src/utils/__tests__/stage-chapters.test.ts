import { describe, expect, test } from 'vitest'

import { getStageChapters } from '../stage-chapters'

const chapter = (slug: string, depth = 3) => ({ depth, slug, text: slug })
const slugs = (list: string[], options?: Parameters<typeof getStageChapters>[1]) =>
  getStageChapters(
    list.map(slug => chapter(slug)),
    options
  ).map(({ slug }) => slug)

describe('getStageChapters', () => {
  test('takes the first four chapters in reading order', () => {
    expect(slugs(['outcomes', 'goals', 'what-i-built', 'technical-highlights', 'tech-stack'])).toEqual([
      'outcomes',
      'goals',
      'what-i-built',
      'technical-highlights'
    ])
  })

  test('names the outcomes once and gives the place to the next chapter', () => {
    expect(slugs(['outcomes', 'core-challenge', 'what-i-led', 'key-outcomes', 'tech-stack'])).toEqual([
      'outcomes',
      'core-challenge',
      'what-i-led',
      'tech-stack'
    ])
    expect(slugs(['outcome-summary', 'what-i-owned', 'outcomes'])).toEqual(['outcome-summary', 'what-i-owned'])
    expect(slugs(['outcomes', 'outcomes-from-that-stretch', 'results', 'impact'])).toEqual(['outcomes', 'impact'])
  })

  test('keeps a lone results chapter and words that only contain the name', () => {
    expect(slugs(['goals', 'results'])).toEqual(['goals', 'results'])
    expect(slugs(['outcomes', 'resultset-paging'])).toEqual(['outcomes', 'resultset-paging'])
  })

  test('leaves out skipped chapters and other heading levels', () => {
    expect(slugs(['inside-the-product', 'goals'], { skip: ['inside-the-product'] })).toEqual(['goals'])
    expect(getStageChapters([chapter('goals', 2), chapter('detail', 4)])).toEqual([])
  })
})
