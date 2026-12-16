import { describe, expect, test } from 'vitest'
import { getProjectCoverForUsage, getProjectIdentityMark } from '@/utils/project-cover'

describe('getProjectCoverForUsage', () => {
  const cover = {
    background: 'background.webp',
    horizontal: 'hero.webp',
    src: 'thumbnail.webp',
    vertical: 'portrait.webp'
  }

  test.each([
    ['background', 'background.webp'],
    ['thumbnail', 'thumbnail.webp'],
    ['hero', 'hero.webp'],
    ['portrait', 'portrait.webp']
  ] as const)('selects the %s project image', (usage, expected) => {
    expect(getProjectCoverForUsage(cover, usage)).toBe(expected)
  })

  test('falls back to the thumbnail when a purpose-built variant is unavailable', () => {
    expect(getProjectCoverForUsage({ horizontal: 'hero.webp', src: 'thumbnail.webp' }, 'background')).toBe('hero.webp')
    expect(getProjectCoverForUsage({ src: 'thumbnail.webp' }, 'background')).toBe('thumbnail.webp')
    expect(getProjectCoverForUsage({ src: 'thumbnail.webp' }, 'hero')).toBe('thumbnail.webp')
    expect(getProjectCoverForUsage({ src: 'thumbnail.webp' }, 'portrait')).toBe('thumbnail.webp')
  })

  test('returns undefined when the project has no cover', () => {
    expect(getProjectCoverForUsage(undefined, 'thumbnail')).toBeUndefined()
  })
})

describe('getProjectIdentityMark', () => {
  const logo = { height: 64, width: 64 }
  const tile = { height: 80, width: 80 }
  const wordmark = { height: 120, width: 640 }

  test('prefers a square mark drawn as an app-icon tile', () => {
    expect(getProjectIdentityMark({ logo, mark: tile })).toBe(tile)
  })

  test('keeps the logo when the mark is not square', () => {
    expect(getProjectIdentityMark({ logo, mark: wordmark })).toBe(logo)
  })

  test('uses the logo when there is no mark, and nothing without artwork', () => {
    expect(getProjectIdentityMark({ logo })).toBe(logo)
    expect(getProjectIdentityMark({})).toBeUndefined()
    expect(getProjectIdentityMark(undefined)).toBeUndefined()
  })
})
