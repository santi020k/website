import blogTopics from './blog-topics.json' with { type: 'json' }

/**
 * The blog's topic vocabulary. A post may only be tagged with these slugs, so a new
 * article joins an existing topic page instead of opening a page of its own.
 * Add a topic only when at least two posts will use it.
 */
export const blogTopicLabels: Readonly<Record<string, string>> = blogTopics.topics

export const blogTopicIds = Object.keys(blogTopics.topics) as [string, ...string[]]

/** Tags retired in v6, keyed by their old slug, with the topic that absorbed them. */
export const retiredBlogTopics: Readonly<Record<string, string>> = blogTopics.retired

export const isBlogTopic = (tag: string): boolean => Object.hasOwn(blogTopics.topics, tag)
