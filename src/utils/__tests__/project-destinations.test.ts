import { describe, expect, test } from 'vitest'

import { getProjectPrimaryDestination } from '@/utils/project-destinations'

describe('getProjectPrimaryDestination', () => {
  test('returns nothing when the project has neither a website nor a repository', () => {
    expect(getProjectPrimaryDestination({ title: 'Quiet' })).toBeUndefined()
  })

  test('points to the repository when there is no website', () => {
    expect(
      getProjectPrimaryDestination({
        githubUrl: 'https://github.com/santi020k/pawl',
        liveDemoName: 'Pawl site',
        title: 'Pawl'
      })
    ).toEqual({
      action: 'Open repository',
      context: 'Explore the source',
      href: 'https://github.com/santi020k/pawl',
      name: 'Pawl site'
    })
  })

  test('prefers the website over the repository and names it after the project', () => {
    expect(
      getProjectPrimaryDestination({
        githubUrl: 'https://github.com/santi020k/lumen',
        liveDemoUrl: 'https://lumen.santi020k.com/',
        title: 'Lumen'
      })
    ).toEqual({
      action: 'Visit Lumen',
      context: 'Explore the website',
      href: 'https://lumen.santi020k.com/',
      name: 'Lumen'
    })
  })

  test('labels a Wayback Machine link as an archive using the demo name', () => {
    expect(
      getProjectPrimaryDestination({
        liveDemoName: 'Old shop',
        liveDemoUrl: 'https://web.archive.org/web/2020/https://shop.example/',
        title: 'Shop'
      })
    ).toEqual({
      action: 'View Old shop archive',
      context: 'Explore the archived website',
      href: 'https://web.archive.org/web/2020/https://shop.example/',
      name: 'Old shop'
    })
  })

  test('does not treat other hosts that mention the archive as archives', () => {
    expect(
      getProjectPrimaryDestination({
        liveDemoUrl: 'https://web.archive.org.example/',
        title: 'Lookalike'
      })?.context
    ).toBe('Explore the website')
  })
})
