import type { CollectionEntry } from 'astro:content'
import { beforeEach, describe, expect, test, vi } from 'vitest'

type Project = CollectionEntry<'project'>

const { getCollectionMock } = vi.hoisted(() => ({
  getCollectionMock: vi.fn<(collection: string) => Promise<unknown[]>>()
}))

vi.mock('astro:content', () => ({ getCollection: getCollectionMock }))

const project = (id: string, data: Partial<Project['data']> = {}): Project =>
  ({
    id,
    data: {
      draft: false,
      kind: 'project',
      purpose: 'apps',
      relevanceWeight: 0,
      startingDate: new Date('2026-01-01T12:00:00Z'),
      status: 'active',
      technologies: ['Astro'],
      ...data
    }
  }) as Project

const related = async (current: Project, others: Project[], limit?: number) => {
  getCollectionMock.mockResolvedValue([current, ...others])
  const { getRelatedProjects } = await import('../content')

  return getRelatedProjects(current, limit)
}

const ids = (results: { project: Project }[]) => results.map(result => result.project.id)

beforeEach(() => {
  vi.resetModules()
  getCollectionMock.mockReset()
})

describe('related projects', () => {
  test('an archived project leads to the rest of the archive, its own purpose first', async () => {
    const current = project('current', { purpose: 'experiments', status: 'archived', technologies: ['Hono', 'Zod'] })

    expect(
      ids(
        await related(
          current,
          [
            project('active-twin', { purpose: 'experiments', technologies: ['Hono', 'Zod'] }),
            project('archived-app', { status: 'archived', technologies: ['Hono'] }),
            project('archived-experiment', { purpose: 'experiments', status: 'archived' })
          ],
          3
        )
      )
    ).toEqual(['archived-experiment', 'archived-app', 'active-twin'])
  })

  test('a current project stays in its purpose, then prefers current projects to archived ones', async () => {
    expect(
      ids(
        await related(
          project('current', { technologies: ['Swift'] }),
          [
            project('archived-app', { status: 'archived', technologies: ['Swift'] }),
            project('tool', { purpose: 'developer-tools', technologies: ['Swift'] }),
            project('app')
          ],
          3
        )
      )
    ).toEqual(['app', 'tool', 'archived-app'])
  })

  test('ranks one section by shared stack, then by date, and names what is shared', async () => {
    const results = await related(project('current', { technologies: ['Swift', 'CI-CD'] }), [
      project('older'),
      project('newer', { startingDate: new Date('2026-06-01T12:00:00Z') }),
      project('same-stack', { technologies: ['CI/CD', 'Swift'] })
    ])

    expect(ids(results)).toEqual(['same-stack', 'newer'])
    expect(results.map(result => [...result.sharedTechnologies].sort())).toEqual([['CI/CD', 'Swift'], []])
  })

  test('keeps personal tool recommendations within the active personal tools', async () => {
    const results = await related(project('site', { purpose: 'personal-tools' }), [
      project('app'),
      project('developer-tool', { purpose: 'developer-tools' }),
      project('retired', { purpose: 'personal-tools', status: 'archived' }),
      project('edge', { purpose: 'personal-tools' })
    ])

    expect(ids(results)).toEqual(['edge'])
  })

  test('never mixes professional work, personal projects, and community', async () => {
    const work = { kind: 'work', purpose: undefined } as const

    expect(
      ids(
        await related(project('current', work), [
          project('app'),
          project('community', { kind: 'community', purpose: undefined }),
          project('job', { ...work, technologies: [] })
        ])
      )
    ).toEqual(['job'])
  })
})

describe('projects behind a post', () => {
  const listing = (...posts: string[]) =>
    ({ relatedWriting: posts.map(id => ({ label: 'Story', post: { collection: 'post', id } })) }) as Partial<
      Project['data']
    >

  test('returns published projects that list the post, the most relevant first', async () => {
    getCollectionMock.mockResolvedValue([
      project('minor', { ...listing('story'), relevanceWeight: 1 }),
      project('major', { ...listing('other', 'story'), relevanceWeight: 9 }),
      project('draft', { ...listing('story'), draft: true }),
      project('elsewhere', listing('other')),
      project('none')
    ])
    const { getPostProjects } = await import('../content')

    expect(ids((await getPostProjects('story')).map(entry => ({ project: entry })))).toEqual(['major', 'minor'])
  })

  test('puts posts about the same project ahead of a closer topic match', async () => {
    const post = (id: string, tags: string[]) => ({
      id,
      data: { draft: false, publishDate: new Date('2026-01-01T12:00:00Z'), tags }
    })

    getCollectionMock.mockImplementation(collection =>
      Promise.resolve(
        collection === 'project'
          ? [project('app', listing('current', 'companion'))]
          : [
              post('current', ['macos', 'swift']),
              post('twin', ['macos', 'swift']),
              post('companion', ['macos', 'hardware'])
            ]
      )
    )
    const { getRelatedPosts } = await import('../content')

    expect((await getRelatedPosts({ currentPostId: 'current', tags: ['macos', 'swift'] })).map(p => p.id)).toEqual([
      'companion',
      'twin'
    ])
  })
})
