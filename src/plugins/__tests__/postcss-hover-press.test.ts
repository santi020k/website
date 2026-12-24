import { describe, expect, test } from 'vitest'

import { isPointerOnly, splitHoverSelectors } from '../postcss-hover-press'

describe('splitHoverSelectors', () => {
  test('gives a finger the look a pointer gets', () => {
    expect(splitHoverSelectors(['.row:hover .title'])).toEqual({
      pointer: ['.row:hover .title'],
      pressed: ['.row[data-pressed] .title']
    })

    expect(splitHoverSelectors(['ol:has(a:hover) a:not(:hover, :focus-visible)'])).toEqual({
      pointer: ['ol:has(a:hover) a:not(:hover, :focus-visible)'],
      pressed: ['ol:has(a[data-pressed]) a:not([data-pressed], :focus-visible)']
    })
  })

  test('keeps the other states of a shared rule on every screen', () => {
    expect(splitHoverSelectors(['.pill:is(:hover, :focus-visible)', '.pill[aria-current]'])).toEqual({
      pointer: ['.pill:is(:hover, :focus-visible)'],
      pressed: ['.pill:is([data-pressed], :focus-visible)', '.pill[aria-current]']
    })
  })

  test('covers nested rules', () => {
    expect(splitHoverSelectors(['&:hover::before'])).toEqual({
      pointer: ['&:hover::before'],
      pressed: ['&[data-pressed]::before']
    })
  })

  test.each([
    ['a resting state', '.row:not(:hover, :focus-visible)'],
    ['a resting state read from a descendant', '.list:not(:has(a:hover))'],
    ['an escaped class name', String.raw`.hover\:underline`],
    ['a rule without hover', '.row:focus-visible']
  ])('leaves %s alone', (_, selector) => {
    expect(splitHoverSelectors([selector])).toBeUndefined()
  })

  test('never emits a pressed pseudo-element, which would invalidate its rule', () => {
    expect(splitHoverSelectors(['.x::-webkit-scrollbar-thumb:hover'])).toEqual({
      pointer: ['.x::-webkit-scrollbar-thumb:hover'],
      pressed: []
    })
  })
})

describe('isPointerOnly', () => {
  test('finds a hover media query at any depth', () => {
    const media = { params: '(hover: hover) and (pointer: fine)' }

    expect(isPointerOnly({ parent: media })).toBe(true)
    expect(isPointerOnly({ parent: { params: '(width >= 40rem)', parent: media } })).toBe(true)
    expect(isPointerOnly({ parent: { params: '(any-hover:hover)' } })).toBe(true)
  })

  test('treats every other rule as one a finger can reach', () => {
    expect(isPointerOnly({})).toBe(false)
    expect(isPointerOnly({ parent: { params: '(hover: none)' } })).toBe(false)
    expect(isPointerOnly({ parent: { params: '(width >= 40rem)', parent: {} } })).toBe(false)
  })
})
