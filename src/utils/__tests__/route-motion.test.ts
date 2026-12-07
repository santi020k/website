import { resolveLumenRouteMove } from '@santi020k/lumen-core'
import { describe, expect, test } from 'vitest'

import { getMenuLinks } from '@/site.config'

import { siteRouteMotion } from '../route-motion'

// The header marks these links as route sections, in menu order.
const sections = getMenuLinks().map(({ path }) => path)
const spanishSections = sections.map(path => `/es${path}`)

const move = (from: string, to: string, direction = 'forward', roots = sections) =>
  resolveLumenRouteMove({
    ...siteRouteMotion,
    direction,
    from: new URL(from, 'https://santi020k.com'),
    sections: roots,
    to: new URL(to, 'https://santi020k.com')
  })

describe('site route motion', () => {
  test('pans between header sections in menu order and lets the marker glide', () => {
    expect(move('/work/', '/blog/')).toEqual({ glide: true, motion: 'next' })
    expect(move('/blog/', '/about/')).toEqual({ glide: true, motion: 'prev' })
    expect(move('/', '/work/')).toEqual({ glide: true, motion: 'next' })
  })

  test('pans toward a section chosen from inside another section', () => {
    expect(move('/blog/some-post/', '/work/')).toEqual({ glide: true, motion: 'prev' })
    expect(move('/blog/some-post/', '/')).toEqual({ glide: true, motion: 'prev' })
  })

  test('rises into pages opened from a page', () => {
    expect(move('/blog/', '/blog/some-post/')).toEqual({ glide: false, motion: 'deeper' })
    expect(move('/', '/blog/some-post/')).toEqual({ glide: false, motion: 'deeper' })
    expect(move('/work/', '/portfolio/some-project/')).toEqual({ glide: false, motion: 'deeper' })
    expect(move('/blog/tags/astro/', '/blog/some-post/')).toEqual({ glide: false, motion: 'deeper' })
  })

  test('settles back to an enclosing page or a section index', () => {
    expect(move('/blog/some-post/', '/blog/')).toEqual({ glide: false, motion: 'up' })
    expect(move('/portfolio/some-project/', '/work/')).toEqual({ glide: false, motion: 'up' })
    expect(move('/uses/', '/')).toEqual({ glide: false, motion: 'up' })
  })

  test('pans through numbered archive pages without moving the section marker', () => {
    expect(move('/blog/', '/blog/2/')).toEqual({ glide: false, motion: 'next' })
    expect(move('/blog/tags/astro/3/', '/blog/tags/astro/2/')).toEqual({ glide: false, motion: 'prev' })
  })

  test('replays the forward move in reverse on a history step back', () => {
    expect(move('/blog/some-post/', '/blog/', 'back')).toEqual({ glide: false, motion: 'up' })
    expect(move('/blog/', '/blog/some-post/', 'back')).toEqual({ glide: false, motion: 'deeper' })
    expect(move('/blog/', '/work/', 'back')).toEqual({ glide: true, motion: 'prev' })
    expect(move('/portfolio/some-project/', '/work/', 'back')).toEqual({ glide: false, motion: 'up' })
    expect(move('/blog/3/', '/blog/2/', 'back')).toEqual({ glide: false, motion: 'prev' })
  })

  test('fades in place for the same page in another language', () => {
    expect(move('/blog/some-post/', '/es/blog/some-post/')).toEqual({ glide: false, motion: 'fade' })
    expect(move('/es/', '/', 'back')).toEqual({ glide: false, motion: 'fade' })
  })

  test('reads localized section roots like canonical ones', () => {
    expect(move('/es/work/', '/es/blog/', 'forward', spanishSections)).toEqual({ glide: true, motion: 'next' })
    expect(move('/es/blog/some-post/', '/es/blog/', 'forward', spanishSections)).toEqual({ glide: false, motion: 'up' })
  })
})
