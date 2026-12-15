import type { CollectionEntry } from 'astro:content'
import { describe, expect, test } from 'vitest'
import { getTechnologySlug } from '@/utils/links'

import {
  createProjectCollectionSchema,
  createTechnologyLinks,
  getAllTechnologies,
  getTechnologyConnections,
  getTechnologyEntryCounts,
  getUniqueTechnologies,
  getUniqueTechnologiesWithCount
} from '../project'

const makeProject = (
  overrides: Partial<CollectionEntry<'project'>['data']> & { id?: string } = {}
): CollectionEntry<'project'> => {
  const { id = 'project-1', ...data } = overrides

  return {
    id,
    collection: 'project',
    data: {
      contentLocale: 'en',
      brand: { primary: '#620ae6', secondary: '#b78cff', surface: '#10091c' },
      description: 'A project',
      endingDate: undefined,
      draft: false,
      focusAreas: [
        { label: 'Architecture', description: 'Shared platform foundations' },
        { label: 'Delivery', description: 'Product implementation and release work' }
      ],
      impactMetrics: [],
      relevanceWeight: 0,
      startingDate: new Date('2022-01-01'),
      status: 'active',
      technologies: [],
      title: 'Project',
      kind: 'work',
      updatedDate: undefined,
      ...data
    }
  }
}

interface TechnologyInput {
  name: string
  technologies: string[][]
}

// Mirrors scripts/js/generate-og-images.js, which always labels the ci-cd slug as CI/CD.
const ciCdInputs: TechnologyInput[] = [
  { name: 'CI-CD before CI/CD', technologies: [['CI-CD'], ['CI/CD']] },
  { name: 'CI/CD before CI-CD', technologies: [['CI/CD'], ['CI-CD']] },
  { name: 'only CI-CD', technologies: [['CI-CD'], ['CI-CD']] }
]

const makeProjects = (technologies: string[][]) =>
  technologies.map((projectTechnologies, index) =>
    makeProject({
      id: `project-${index + 1}`,
      technologies: projectTechnologies
    })
  )

describe('createProjectCollectionSchema', () => {
  for (const locale of ['en', 'es'] as const) {
    test.each(['/projects/', '/work/', '/technologies/typescript/2/'])(
      'uses the %s collection path in ' + locale,
      path => {
        const prefix = locale === 'es' ? '/es' : ''
        const project = makeProject({ id: 'project-example', title: 'Project example' })

        expect(
          createProjectCollectionSchema('Projects', path, [project], new URL('https://santi020k.com'), locale)
        ).toEqual({
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Projects',
          url: `https://santi020k.com${prefix}${path}`,
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: 1,
            itemListElement: [
              {
                '@type': 'ListItem',
                name: 'Project example',
                position: 1,
                url: `https://santi020k.com${prefix}/portfolio/project-example/`
              }
            ]
          }
        })
      }
    )
  }

  test('preserves localized and fallback titles while localizing every item destination', () => {
    const projects = [
      makeProject({ id: 'translated', title: 'Proyecto traducido', contentLocale: 'es' }),
      makeProject({ id: 'fallback', title: 'English fallback' })
    ]
    const original = structuredClone(projects)

    expect(
      createProjectCollectionSchema(
        'Proyectos',
        '/es/technologies/typescript/2/',
        projects,
        new URL('https://santi020k.com'),
        'es'
      )
    ).toMatchObject({
      url: 'https://santi020k.com/es/technologies/typescript/2/',
      mainEntity: {
        numberOfItems: 2,
        itemListElement: [
          { name: 'Proyecto traducido', position: 1, url: 'https://santi020k.com/es/portfolio/translated/' },
          { name: 'English fallback', position: 2, url: 'https://santi020k.com/es/portfolio/fallback/' }
        ]
      }
    })
    expect(projects).toEqual(original)
  })

  test('represents an empty collection without inventing items', () => {
    expect(
      createProjectCollectionSchema('Projects', '/projects/', [], new URL('https://santi020k.com'), 'en')
    ).toMatchObject({
      mainEntity: { numberOfItems: 0, itemListElement: [] }
    })
  })
})

describe('getTechnologyConnections', () => {
  test('counts shared entries, deduplicates aliases, excludes the archive itself and sorts ties by slug', () => {
    const projects = makeProjects([
      ['React.js', 'CI-CD', 'CI/CD', 'TypeScript', 'TypeScript'],
      ['React.js', 'TypeScript', 'ESLint'],
      ['React.js', 'Next.js'],
      ['Swift', 'Metal']
    ])
    const original = structuredClone(projects)

    expect(getTechnologyConnections(projects, 'react-js')).toEqual([
      ['TypeScript', 2],
      ['CI/CD', 1],
      ['ESLint', 1],
      ['Next.js', 1]
    ])
    expect(projects).toEqual(original)
    expect(getTechnologyConnections(projects, 'CI/CD')).toEqual([
      ['React.js', 1],
      ['TypeScript', 1]
    ])
  })

  test('does not include drafts or technologies outside the supplied entries', () => {
    const projects = [
      makeProject({ technologies: ['React.js', 'TypeScript'] }),
      makeProject({ id: 'draft', draft: true, technologies: ['React.js', 'SecretTool'] })
    ]

    expect(getTechnologyConnections(projects, 'React.js')).toEqual([['TypeScript', 1]])
  })

  test('returns no connections for empty, unknown or isolated technology archives', () => {
    expect(getTechnologyConnections([], 'React.js')).toEqual([])
    expect(getTechnologyConnections(makeProjects([['React.js']]), 'React.js')).toEqual([])
    expect(getTechnologyConnections(makeProjects([['React.js', 'TypeScript']]), 'Unknown')).toEqual([])
  })
})

describe('getTechnologyEntryCounts', () => {
  test('counts each canonical technology once per entry and sorts ties deterministically', () => {
    const projects = makeProjects([['CI-CD', 'CI/CD', 'TypeScript', 'TypeScript'], ['TypeScript', 'Astro'], ['Astro']])
    const original = structuredClone(projects)

    expect(getTechnologyEntryCounts(projects)).toEqual([
      ['Astro', 2],
      ['TypeScript', 2],
      ['CI/CD', 1]
    ])
    expect(projects).toEqual(original)
  })

  test('handles an empty portfolio and a single technology', () => {
    expect(getTechnologyEntryCounts([])).toEqual([])
    expect(getTechnologyEntryCounts(makeProjects([['CI-CD', 'CI/CD']]))).toEqual([['CI/CD', 1]])
  })
})

// ─── getAllTechnologies ───────────────────────────────────────────────────────

describe('getAllTechnologies', () => {
  test('returns a flat list of all technologies including duplicates', () => {
    const p1 = makeProject({ technologies: ['React', 'TypeScript'] })
    const p2 = makeProject({ technologies: ['TypeScript', 'Node.js'] })

    expect(getAllTechnologies([p1, p2])).toEqual(['React', 'TypeScript', 'TypeScript', 'Node.js'])
  })

  test('returns an empty array when no projects have technologies', () => {
    const p = makeProject({ technologies: [] })
    expect(getAllTechnologies([p])).toEqual([])
  })

  test('returns an empty array for empty input', () => {
    expect(getAllTechnologies([])).toEqual([])
  })
})

// ─── getUniqueTechnologies ────────────────────────────────────────────────────

describe('getUniqueTechnologies', () => {
  test('deduplicates technologies across projects', () => {
    const p1 = makeProject({ technologies: ['React', 'TypeScript'] })
    const p2 = makeProject({ technologies: ['TypeScript', 'Node.js'] })

    const result = getUniqueTechnologies([p1, p2])

    expect(result).toContain('React')
    expect(result).toContain('TypeScript')
    expect(result).toContain('Node.js')
    expect(result).toHaveLength(3)
  })

  test('returns an empty array when all projects have no technologies', () => {
    expect(getUniqueTechnologies([makeProject({ technologies: [] })])).toEqual([])
  })

  test.each(ciCdInputs)('labels the ci-cd slug as CI/CD for $name', ({ technologies }) => {
    const result = getUniqueTechnologies(makeProjects(technologies))

    expect(result).toEqual(['CI/CD'])
    expect(result.map(getTechnologySlug)).toEqual(['ci-cd'])
  })

  test('prefers the NPM label for the npm slug', () => {
    const result = getUniqueTechnologies(makeProjects([['npm'], ['NPM']]))

    expect(result).toEqual(['NPM'])
    expect(result.map(getTechnologySlug)).toEqual(['npm'])
  })
})

// ─── getUniqueTechnologiesWithCount ──────────────────────────────────────────

describe('getUniqueTechnologiesWithCount', () => {
  test('returns [technology, count] tuples sorted by count descending', () => {
    const p1 = makeProject({ technologies: ['React', 'TypeScript'] })
    const p2 = makeProject({ technologies: ['TypeScript', 'Node.js'] })
    const p3 = makeProject({ technologies: ['TypeScript'] })

    const result = getUniqueTechnologiesWithCount([p1, p2, p3])
    const typescriptEntry = result.find(([t]) => t === 'TypeScript')

    expect(typescriptEntry).toEqual(['TypeScript', 3])
    expect(result[0]?.[0]).toBe('TypeScript')
  })

  test('returns an empty array for empty input', () => {
    expect(getUniqueTechnologiesWithCount([])).toEqual([])
  })

  test.each(ciCdInputs)('counts every ci-cd mention under CI/CD for $name', ({ technologies }) => {
    const result = getUniqueTechnologiesWithCount(makeProjects(technologies))

    expect(result).toEqual([['CI/CD', 2]])
    expect(result.map(([technology]) => getTechnologySlug(technology))).toEqual(['ci-cd'])
  })

  test('labels the ci-cd group CI/CD alongside other technologies', () => {
    const result = getUniqueTechnologiesWithCount(
      makeProjects([['CI-CD', 'TypeScript'], ['CI/CD', 'TypeScript'], ['TypeScript']])
    )

    expect(result).toEqual([
      ['TypeScript', 3],
      ['CI/CD', 2]
    ])
  })

  test('prefers the NPM label for the npm slug', () => {
    const result = getUniqueTechnologiesWithCount(makeProjects([['npm'], ['NPM']]))

    expect(result).toEqual([['NPM', 2]])
  })
})

describe('createTechnologyLinks', () => {
  const projects = [
    makeProject({ id: 'astro-doctor', technologies: ['Astro', 'Hono'] }),
    makeProject({ id: 'lumen-ui', technologies: ['astro', 'Model Context Protocol'] })
  ]

  const links = createTechnologyLinks(projects)

  test('gives a technology its own page once two projects use it, whatever the label', () => {
    expect(links.hasPage('Astro')).toBe(true)
    expect(links.href('ASTRO')).toBe('/technologies/astro/')
  })

  test('points a single-project technology at that case study', () => {
    expect(links.hasPage('Hono')).toBe(false)
    expect(links.href('Hono')).toBe('/portfolio/astro-doctor/')
    expect(links.href('Model Context Protocol')).toBe('/portfolio/lumen-ui/')
  })

  test('counts a project once even when it repeats a technology under two labels', () => {
    expect(createTechnologyLinks([makeProject({ id: 'one', technologies: ['React', 'react'] })]).hasPage('React')).toBe(
      false
    )
  })

  test('has no destination for a technology no project uses', () => {
    expect(links.hasPage('Unused')).toBe(false)
    expect(links.href('Unused')).toBeUndefined()
  })
})
