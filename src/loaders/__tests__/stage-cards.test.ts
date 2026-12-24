import type { CollectionEntry } from 'astro:content'
import type { ImageMetadata } from 'astro'
import { describe, expect, test } from 'vitest'

import { getSignedScene, projectIllustrations } from '@/data/project-illustrations'

import { posterStageCards, postStageCards, projectStageCards, windowStageCards } from '../stage-cards'

type Post = CollectionEntry<'post'>
type Project = CollectionEntry<'project'>

const picture = (src: string): ImageMetadata => ({ format: 'webp', height: 900, src, width: 1600 })

const post = (id: string, cover?: string) =>
  ({ id, data: cover ? { coverImage: { alt: '', src: picture(cover) } } : {} }) as Post

const project = (id: string, coverImage?: Record<string, ImageMetadata>) =>
  ({ id, data: { brand: { surface: '#123456' }, coverImage } }) as Project

describe('stage cards', () => {
  test('shows the first posts that have a cover, in order and in the page language', () => {
    const cards = postStageCards([post('one', '/1.webp'), post('two'), post('three', '/3.webp')], 'es')

    expect(cards.map(card => card.image)).toEqual([picture('/1.webp'), picture('/3.webp')])
    expect(cards.every(card => card.href?.startsWith('/es/'))).toBe(true)
  })

  test('stops at the size of the fan', () => {
    const posts = Array.from({ length: 9 }, (_, index) => post(`post-${index}`, `/${index}.webp`))

    expect(postStageCards(posts, 'en')).toHaveLength(5)
    expect(postStageCards(posts, 'en', 3)).toHaveLength(3)
  })

  test('opens a window only for projects with a wide screen, on their own surface', () => {
    const cards = windowStageCards([project('unknown'), project('auth')], 'en')

    expect(cards).toHaveLength(1)
    expect(cards[0]).toMatchObject({ href: '/portfolio/auth/', style: '--card-surface: #123456' })
  })

  test('falls back to the brand cover and leaves out projects without a picture', () => {
    const horizontal = picture('/horizontal.webp')
    const cards = projectStageCards([project('unknown', { horizontal }), project('bare')], 'en')

    expect(cards).toEqual([{ href: '/portfolio/unknown/', image: horizontal }])
  })

  test('shows the scene of each role around its subject, and never a brand cover', () => {
    const vertical = picture('/vertical.webp')
    const cards = posterStageCards([project('datagran', { vertical }), project('unknown', { vertical })], 'en')

    expect(cards).toHaveLength(1)
    expect(cards[0]).toMatchObject({ href: '/portfolio/datagran/', style: '--card-focus: 80%' })
    expect(cards[0]?.image).toEqual(getSignedScene('datagran'))
    expect(cards[0]?.image).not.toEqual(projectIllustrations.get('datagran')?.src)
  })
})
