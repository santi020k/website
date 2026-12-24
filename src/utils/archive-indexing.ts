/**
 * Topic archives with fewer published entries than this stay reachable from navigation but ask
 * search engines not to index them: a one-entry archive repeats its only entry. The pages, the
 * sitemap, and the social-card route manifest all use these thresholds.
 */
export const MIN_INDEXED_ARCHIVE_ENTRIES = 3

/** A technology archive lists projects that already have their own pages, so it needs more of them to add something. */
export const MIN_INDEXED_TECHNOLOGY_ENTRIES = 5

/** Whether a topic archive with this many published entries should be indexed. */
export const isIndexedArchive = (entryCount: number): boolean => entryCount >= MIN_INDEXED_ARCHIVE_ENTRIES

/** Whether a technology archive with this many published entries should be indexed. */
export const isIndexedTechnology = (entryCount: number): boolean => entryCount >= MIN_INDEXED_TECHNOLOGY_ENTRIES
