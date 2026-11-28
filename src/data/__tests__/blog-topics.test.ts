import { describe, expect, test } from 'vitest'

import { readContentFiles } from '../../../scripts/js/utils/frontmatter.mjs'
import { blogTopicIds, blogTopicLabels, isBlogTopic, retiredBlogTopics } from '../blog-topics'

const posts = await readContentFiles('src/content/post')

const postsPerTopic = new Map<string, number>()

for (const { frontmatter } of posts) {
  const tags = Array.isArray(frontmatter.tags) ? frontmatter.tags : []

  for (const tag of new Set(tags)) postsPerTopic.set(String(tag), (postsPerTopic.get(String(tag)) ?? 0) + 1)
}

describe('blog topic vocabulary', () => {
  test('labels every topic and keeps slugs URL-safe', () => {
    for (const topic of blogTopicIds) {
      expect(topic).toMatch(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u)
      expect(blogTopicLabels[topic]?.trim()).toBeTruthy()
    }
  })

  test('tags every post from the vocabulary', () => {
    for (const { filePath, frontmatter } of posts) {
      const tags = Array.isArray(frontmatter.tags) ? frontmatter.tags : []

      expect({ filePath, unknown: tags.filter(tag => !isBlogTopic(String(tag))) }).toEqual({ filePath, unknown: [] })
    }
  })

  // Scheduled drafts count: a topic can wait for its second post, but never stays at one.
  test.each(blogTopicIds)('%s is used by at least two posts', topic => {
    expect(postsPerTopic.get(topic) ?? 0).toBeGreaterThanOrEqual(2)
  })

  test.each(Object.entries(retiredBlogTopics))('retired %s redirects to the live %s topic', (tag, topic) => {
    expect(isBlogTopic(tag)).toBe(false)
    expect(isBlogTopic(topic)).toBe(true)
  })
})
