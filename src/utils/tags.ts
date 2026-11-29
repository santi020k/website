import { blogTopicLabels } from '@/data/blog-topics'
import type { Locale } from '@/i18n'
import { spanishTopicLabels } from '@/i18n/catalogs/topic-labels'

/**
 * Counts tag occurrences across a list of posts and returns all tags
 * sorted by frequency (descending). Posts must expose a `data.tags` string array.
 */
export const getAllTags = (posts: { data: { tags: string[] } }[]): [string, number][] =>
  [
    ...posts
      .flatMap(post => post.data.tags)
      .reduce((acc, tag) => acc.set(tag, (acc.get(tag) ?? 0) + 1), new Map<string, number>())
  ].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))

/** Keep personal interests discoverable alongside the most frequent software topics. */
export const getBlogBrowseTags = (tags: [string, number][]): [string, number][] => {
  const interests = ['travel', 'gaming', 'hardware']
  const featured = tags.filter(([tag]) => interests.includes(tag))
  const remaining = tags.filter(([tag]) => !interests.includes(tag))

  return [...featured, ...remaining].slice(0, 8)
}

/** Rank connected topics across the full published archive; display destination totals. */
export const getRelatedBlogTags = (posts: { data: { tags: string[] } }[], activeTag: string): [string, number][] => {
  const sharedCounts = new Map(
    getAllTags(
      posts
        .filter(post => post.data.tags.includes(activeTag))
        .map(post => ({ data: { tags: [...new Set(post.data.tags)] } }))
    )
  )

  return getAllTags(posts)
    .filter(([tag]) => tag !== activeTag && sharedCounts.has(tag))
    .sort(([a], [b]) => (sharedCounts.get(b) ?? 0) - (sharedCounts.get(a) ?? 0) || a.localeCompare(b))
    .slice(0, 4)
}

/** Presentation labels only: the original tag remains the archive identifier. */
export const getBlogTopicLabel = (tag: string, locale: Locale = 'en'): string =>
  (locale === 'es' ? spanishTopicLabels[tag] : undefined) ??
  blogTopicLabels[tag] ??
  tag.replaceAll('-', ' ').replace(/^\p{L}/u, letter => letter.toUpperCase())
