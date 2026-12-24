/**
 * Cached content collection helpers.
 *
 * During production builds, `getCollection` is called once per collection per
 * process lifetime and its pending result is stored in a module-level cache.
 * Failed loads are cleared so later calls can retry. In
 * development, each call delegates to Astro so content edits are reflected by
 * HMR instead of leaving the long-running dev server with stale entries.
 * Each caller receives its own array so route-specific sorting and filtering
 * cannot change the cached collection seen by other pages. Entry objects remain
 * shared and must be treated as read-only.
 *
 * Usage:
 *   import { getCachedPosts, getCachedProjects } from '@/utils/content'
 *   const posts = await getCachedPosts()       // returns non-draft posts sorted by date
 *   const projects = await getCachedProjects() // returns non-draft projects
 */
import { type CollectionEntry, getCollection } from 'astro:content'

import { stripLocale } from '../i18n'

import { getPostPath, getTechnologySlug } from './links'
import { assertUniquePostPaths } from './posts'
import { getProjectSection } from './project-section'
import { createRelatedness } from './relatedness'

/** Share pending build loads and retry failures; development always asks Astro for fresh content. */
const cacheCollection = <Entry>(load: () => Promise<Entry[]>) => {
  let pending: Promise<Entry[]> | null = null

  return async (): Promise<Entry[]> => {
    if (!import.meta.env.PROD) return [...(await load())]

    pending ??= load().catch((error: unknown) => {
      pending = null

      throw error
    })

    return [...(await pending)]
  }
}

/** Returns published posts from newest to oldest, with drafts available during development. */
export const getCachedPosts = cacheCollection(async (): Promise<CollectionEntry<'post'>[]> => {
  const now = new Date()
  const all = await getCollection('post', ({ data }) =>
    import.meta.env.PROD ? !data.draft && data.publishDate <= now : true
  )

  // Every listing, feed, and route reads this load, so they all reject a shared URL.
  assertUniquePostPaths(all, getPostPath)

  return [...all].sort((a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf())
})

/** Returns published projects, with drafts available during development. */
export const getCachedProjects = cacheCollection(() =>
  getCollection('project', ({ data }) => (import.meta.env.PROD ? !data.draft : true))
)

/** Returns published series, with drafts available during development. */
export const getCachedSeries = cacheCollection(() =>
  getCollection('series', ({ data }) => (import.meta.env.PROD ? !data.draft : true))
)

type ProjectWritingSelection = NonNullable<CollectionEntry<'project'>['data']['relatedWriting']>[number]
export type ProjectStory =
  { label: string; post: CollectionEntry<'post'> } | Extract<ProjectWritingSelection, { url: string }>

/** Curated project reading, always excluding unpublished local posts, including in dev. */
export const getProjectWriting = async (selections: CollectionEntry<'project'>['data']['relatedWriting'] = []) => {
  if (!selections.length) return []

  const posts = new Map((await getCachedPosts()).map(post => [post.id, post]))
  const now = new Date()
  const seen = new Set<string>()

  return selections.flatMap<ProjectStory>(selection => {
    if ('url' in selection) {
      if (seen.has(selection.url)) return []

      seen.add(selection.url)
      return [selection]
    }

    const post = posts.get(selection.post.id)

    if (!post || post.data.draft || post.data.publishDate > now || seen.has(post.id)) return []

    seen.add(post.id)

    return [{ label: selection.label, post }]
  })
}

/** Compare reading destinations without tracking metadata or same-site locale prefixes. */
const readingDestination = (href: string): string | undefined => {
  try {
    const site = new URL(import.meta.env.SITE)
    const url = new URL(href, site)

    if (url.protocol !== 'https:' && url.protocol !== 'http:') return

    const pathname = decodeURIComponent(url.pathname)

    return url.origin + (url.origin === site.origin ? stripLocale(pathname) : pathname).replace(/\/+$/u, '')
  } catch {
    return undefined
  }
}

/** Published projects whose case study lists the post as related writing, the most relevant first. */
export const getPostProjects = async (postId: string): Promise<CollectionEntry<'project'>[]> =>
  (await getCachedProjects())
    .filter(
      ({ data }) =>
        !data.draft &&
        data.relatedWriting?.some(selection => 'post' in selection && selection.post.id === postId) === true
    )
    .sort(
      (a, b) =>
        b.data.relevanceWeight - a.data.relevanceWeight || b.data.startingDate.getTime() - a.data.startingDate.getTime()
    )

/**
 * Returns the posts closest to the current one. Posts about the same project come first, then posts
 * sharing the most distinctive topics, then the newest. Every result shares at least one tag.
 * Excludes unpublished posts, the current post, and optional series/recommendation destinations.
 */
export const getRelatedPosts = async ({
  currentPostId,
  excludeSeriesId,
  excludeUrls = [],
  limit = 3,
  tags
}: {
  currentPostId: string
  excludeSeriesId?: string
  excludeUrls?: string[]
  limit?: number
  tags: string[]
}): Promise<CollectionEntry<'post'>[]> => {
  const now = new Date()
  const posts = (await getCachedPosts()).filter(({ data }) => !data.draft && data.publishDate <= now)
  const { score } = createRelatedness(posts.map(post => post.data.tags))
  const tagSet = new Set(tags)
  const companions = new Set(
    (await getPostProjects(currentPostId)).flatMap(({ data }) =>
      (data.relatedWriting ?? []).flatMap(selection => ('post' in selection ? [selection.post.id] : []))
    )
  )
  const excluded = new Set(excludeUrls.map(readingDestination).filter(url => url !== undefined))

  return (
    posts
      .filter(p => {
        if (p.id === currentPostId) return false

        if (excludeSeriesId && p.data.seriesId === excludeSeriesId) return false

        if (
          [getPostPath(p.id), p.data.canonicalUrl, p.data.syndicatedUrl].some(href => {
            if (!href) return false

            const destination = readingDestination(href)

            return destination !== undefined && excluded.has(destination)
          })
        )
          return false

        return p.data.tags.some(t => tagSet.has(t))
      })
      // Posts carry few tags, so only a clear difference in topic outranks a newer article.
      .map(p => ({ companion: companions.has(p.id), post: p, score: Math.round(score(tags, p.data.tags) * 20) }))
      .sort(
        (a, b) =>
          Number(b.companion) - Number(a.companion) ||
          b.score - a.score ||
          b.post.data.publishDate.getTime() - a.post.data.publishDate.getTime()
      )
      .slice(0, limit)
      .map(item => item.post)
  )
}

/** Explain the displayed recommendations with at most two real shared topics. */
export const getRelatedTopics = (
  tags: readonly string[],
  posts: readonly { data: { tags: readonly string[] } }[]
): string[] => {
  const uniqueTags = [...new Set(tags)]
  const selected = new Set<string>()

  // Give each displayed article a connection before filling a spare topic slot.
  for (const post of posts) {
    const topic = uniqueTags.find(tag => post.data.tags.includes(tag))

    if (topic !== undefined && selected.size < 2) selected.add(topic)
  }

  for (const tag of uniqueTags) {
    if (selected.size < 2 && posts.some(post => post.data.tags.includes(tag))) selected.add(tag)
  }

  return uniqueTags.filter(tag => selected.has(tag))
}

export interface RelatedProject {
  project: CollectionEntry<'project'>
  /** Technologies both projects use, the most distinctive first. */
  sharedTechnologies: string[]
}

/**
 * Returns the projects that continue the section the reader is in: an archived project leads to the
 * rest of the archive, an app to other apps, client work to client work. Within a section, the same
 * purpose comes first, then the closest stack, then the newest. Other sections of the same kind only
 * fill the places left, with current projects ahead of archived ones. Personal tools stay in their
 * own section so tools for others never appear under “More personal tools”.
 */
export const getRelatedProjects = async (current: CollectionEntry<'project'>, limit = 2): Promise<RelatedProject[]> => {
  const projects = await getCachedProjects()
  const stack = (project: CollectionEntry<'project'>) => project.data.technologies.map(getTechnologySlug)
  const { score, shared } = createRelatedness(projects.map(stack))
  const currentStack = stack(current)
  const section = getProjectSection(current.data)

  return projects
    .filter(project => project.id !== current.id && project.data.kind === current.data.kind)
    .filter(project => section !== 'personal-tools' || getProjectSection(project.data) === section)
    .map(project => {
      const projectStack = stack(project)

      return {
        project,
        active: project.data.status === 'active',
        sameSection: getProjectSection(project.data) === section,
        samePurpose: project.data.purpose === current.data.purpose,
        score: score(currentStack, projectStack),
        sharedTechnologies: shared(currentStack, projectStack).flatMap(
          slug => project.data.technologies.find(technology => getTechnologySlug(technology) === slug) ?? []
        )
      }
    })
    .sort(
      (a, b) =>
        Number(b.sameSection) - Number(a.sameSection) ||
        Number(b.active) - Number(a.active) ||
        Number(b.samePurpose) - Number(a.samePurpose) ||
        b.score - a.score ||
        b.project.data.startingDate.getTime() - a.project.data.startingDate.getTime()
    )
    .slice(0, limit)
    .map(({ project, sharedTechnologies }) => ({ project, sharedTechnologies }))
}
