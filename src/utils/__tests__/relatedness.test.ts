import { describe, expect, test } from 'vitest'

import { createRelatedness } from '../relatedness'

const entries = [['astro', 'security'], ['astro', 'testing'], ['astro'], ['astro', 'macos'], ['security']]

describe('relatedness', () => {
  test('a rare label in common counts more than one nearly every entry has', () => {
    const { score } = createRelatedness(entries)

    expect(score(['astro', 'security'], ['security', 'macos'])).toBeGreaterThan(
      score(['astro', 'security'], ['astro', 'macos'])
    )
  })

  test('scores identical labels as one and unrelated or empty labels as zero', () => {
    const { score } = createRelatedness(entries)

    expect(score(['astro', 'macos'], ['macos', 'astro'])).toBe(1)
    expect(score(['astro'], ['macos'])).toBe(0)
    expect(score([], ['astro'])).toBe(0)
    expect(createRelatedness([]).score([], [])).toBe(0)
  })

  test('a short list does not win by having little else to say', () => {
    const { score } = createRelatedness([['macos', 'swift', 'security'], ['macos'], ['macos', 'swift', 'testing']])

    expect(score(['macos', 'swift', 'security'], ['macos', 'swift', 'testing'])).toBeGreaterThan(
      score(['macos', 'swift', 'security'], ['macos'])
    )
  })

  test('lists shared labels once, the most distinctive first', () => {
    const { shared } = createRelatedness(entries)

    expect(shared(['astro', 'security', 'astro', 'macos'], ['security', 'astro', 'testing'])).toEqual([
      'security',
      'astro'
    ])
  })
})
