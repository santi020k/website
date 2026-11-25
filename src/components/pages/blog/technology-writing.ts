import type { CollectionEntry } from 'astro:content'

import { getTechnologySlug } from '@/utils/links'
import { getAllTags, getBlogTopicLabel } from '@/utils/tags'

/**
 * Joins the technology index to the blog: a technology and a topic match when their names
 * agree once case, punctuation, and a trailing "js" are ignored ("Next.js" and `nextjs`,
 * "React.js" and `react`, "MongoDB" and the `mongo` topic labelled MongoDB). Only real
 * topics match, so a technology without writing reads as none rather than a guess.
 */
const writingKey = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]/gu, '')
    .replace(/(?<=.)js$/u, '')

export const createTechnologyWriting = (posts: { data: { tags: string[] } }[]) => {
  const topics = new Map<string, [string, number]>()

  for (const [tag, count] of getAllTags(posts)) {
    for (const key of [writingKey(tag), writingKey(getBlogTopicLabel(tag))]) {
      if (key && !topics.has(key)) topics.set(key, [tag, count])
    }
  }

  return (technology: string): { tag: string; count: number } | undefined => {
    const match = topics.get(writingKey(technology))

    return match ? { tag: match[0], count: match[1] } : undefined
  }
}

/** The first year each technology appears in the portfolio, keyed by technology slug. */
export const getTechnologyFirstYears = (projects: CollectionEntry<'project'>[]): Map<string, number> => {
  const years = new Map<string, number>()

  for (const project of projects) {
    const year = project.data.startingDate.getUTCFullYear()

    for (const technology of project.data.technologies) {
      const slug = getTechnologySlug(technology)
      const known = years.get(slug)

      if (known === undefined || year < known) years.set(slug, year)
    }
  }

  return years
}
