import type { CollectionEntry } from 'astro:content'
import { type Locale, localizePath } from '@/i18n'
import { getPortfolioPath, getTechnologyPath, getTechnologySlug } from '@/utils/links'

/** returns all technologies created from projects (inc duplicate technologies)
 *  Note: This function doesn't filter draft projects, pass published entries from getCachedProjects.
 *  */
export const getAllTechnologies = (projects: CollectionEntry<'project'>[]) =>
  projects.flatMap(project => [...project.data.technologies])

/** returns all unique technologies created from projects
 *  Note: This function doesn't filter draft projects, pass published entries from getCachedProjects.
 *  */
const groupTechnologyLabels = (technologies: string[]) => {
  const groups = new Map<string, string[]>()

  for (const technology of technologies) {
    const slug = getTechnologySlug(technology)
    const labels = groups.get(slug)

    if (labels) {
      if (!labels.includes(technology)) labels.push(technology)
    } else {
      groups.set(slug, [technology])
    }
  }

  return groups
}

// Matches scripts/js/generate-og-images.js, which always labels the ci-cd slug as CI/CD.
const getPreferredTechnologyLabel = (labels: string[], slug?: string) => {
  if (slug === 'ci-cd') return 'CI/CD'

  return slug === 'npm' ? (labels.find(label => label === 'NPM') ?? labels[0] ?? '') : (labels[0] ?? '')
}

export const getUniqueTechnologies = (projects: CollectionEntry<'project'>[]) =>
  [...groupTechnologyLabels(getAllTechnologies(projects))].map(([slug, labels]) =>
    getPreferredTechnologyLabel(labels, slug)
  )

/** Build a localized collection schema from the same entries used by the visible cards. */
export const createProjectCollectionSchema = (
  name: string,
  path: string,
  projects: CollectionEntry<'project'>[],
  site: URL | undefined,
  locale: Locale
): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name,
  url: new URL(localizePath(path, locale), site).href,
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: projects.length,
    itemListElement: projects.map((project, index) => ({
      '@type': 'ListItem',
      name: project.data.title,
      position: index + 1,
      url: new URL(localizePath(getPortfolioPath(project.id), locale), site).href
    }))
  }
})

/** returns a count of each unique Technology - [[TechnologyName, count], ...]
 *  Note: This function doesn't filter draft projects, pass published entries from getCachedProjects.
 *  */
export const getUniqueTechnologiesWithCount = (projects: CollectionEntry<'project'>[]): [string, number][] => {
  const technologies = getAllTechnologies(projects)
  const technologyGroups = groupTechnologyLabels(technologies)

  const counts = technologies.reduce((acc, technology) => {
    const slug = getTechnologySlug(technology)

    return acc.set(slug, (acc.get(slug) ?? 0) + 1)
  }, new Map<string, number>())

  return [...counts.entries()]
    .map(([slug, count]): [string, number] => [
      getPreferredTechnologyLabel(technologyGroups.get(slug) ?? [], slug),
      count
    ])
    .sort((a, b) => b[1] - a[1])
}

/** Counts canonical technologies once per entry; pass published entries from getCachedProjects. */
export const getTechnologyEntryCounts = (projects: CollectionEntry<'project'>[]): [string, number][] => {
  const uniqueEntries = projects.map(project => ({
    ...project,
    data: { ...project.data, technologies: getUniqueTechnologies([project]) }
  }))

  return getUniqueTechnologiesWithCount(uniqueEntries).sort(([leftLabel, leftCount], [rightLabel, rightCount]) => {
    const countDifference = rightCount - leftCount

    return countDifference || getTechnologySlug(leftLabel).localeCompare(getTechnologySlug(rightLabel), 'en')
  })
}

/** Related technologies in the supplied published archive entries, counted once per entry. */
export const getTechnologyConnections = (
  projects: CollectionEntry<'project'>[],
  technology: string
): [string, number][] => {
  const selectedSlug = getTechnologySlug(technology)

  const matchingProjects = projects.filter(
    project => !project.data.draft && project.data.technologies.some(label => getTechnologySlug(label) === selectedSlug)
  )

  return getTechnologyEntryCounts(matchingProjects).filter(([label]) => getTechnologySlug(label) !== selectedSlug)
}

/**
 * A technology gets its own archive page once two published projects use it. A technology
 * from a single project points at that project's case study instead, so no archive page
 * repeats one entry. scripts/js/generate-cloudflare-redirects.mjs redirects the retired
 * archive URLs with the same threshold.
 */
export const MIN_TECHNOLOGY_PAGE_PROJECTS = 2

/** Pass published entries from getCachedProjects. */
export const createTechnologyLinks = (projects: CollectionEntry<'project'>[]) => {
  const projectIds = new Map<string, string[]>()

  for (const project of projects) {
    for (const slug of new Set(project.data.technologies.map(getTechnologySlug))) {
      projectIds.set(slug, [...(projectIds.get(slug) ?? []), project.id])
    }
  }

  const projectsUsing = (technology: string) => projectIds.get(getTechnologySlug(technology)) ?? []
  const hasPage = (technology: string) => projectsUsing(technology).length >= MIN_TECHNOLOGY_PAGE_PROJECTS

  return {
    hasPage,
    /** The technology's archive page, or the one project that uses it, before localizePath. */
    href: (technology: string): string | undefined => {
      if (hasPage(technology)) return getTechnologyPath(technology)

      const [projectId] = projectsUsing(technology)

      return projectId ? getPortfolioPath(projectId) : undefined
    }
  }
}
