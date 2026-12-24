import { describe, expect, test } from 'vitest'
import { acceptsQualityVersion } from '../quality-version.mjs'

describe('acceptsQualityVersion', () => {
  test.each([
    ['4.5.1', '4.5.1', 'the pinned release'],
    ['4.5.2', '4.5.1', 'a later patch'],
    ['4.10.0', '4.9.3', 'a later minor compared as a number'],
    ['4.6.0-rc.1', '4.6.0-rc.1', 'the pinned prerelease'],
    ['4.6.0', '4.6.0-rc.1', 'the release that follows a pinned prerelease']
  ])('accepts %s for a %s pin: %s', (installed, pinned) => {
    expect(acceptsQualityVersion(installed, pinned)).toBe(true)
  })

  test.each([
    ['4.5.0', '4.5.1', 'an older patch'],
    ['4.4.9', '4.5.1', 'an older minor'],
    ['5.0.0', '4.5.1', 'a later major version'],
    ['3.9.0', '4.5.1', 'an older major version'],
    ['4.6.0-rc.1', '4.5.1', 'a later prerelease'],
    ['4.6.0-rc.1', '4.6.0', 'a prerelease of the pinned release'],
    ['', '4.5.1', 'output without a version']
  ])('refuses %s for a %s pin: %s', (installed, pinned) => {
    expect(acceptsQualityVersion(installed, pinned)).toBe(false)
  })
})
