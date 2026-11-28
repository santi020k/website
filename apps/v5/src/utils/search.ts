import type { SearchIndexEntry } from '@/types/search'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isLocalPath = (value: unknown, origin: string): value is string => {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return false
  }

  try {
    return new URL(value, origin).origin === origin
  } catch {
    return false
  }
}

export const isSearchEntry = (value: unknown, origin: string): value is SearchIndexEntry => {
  if (!isRecord(value)) return false

  return (
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    typeof value.description === 'string' &&
    isLocalPath(value.path, origin) &&
    Array.isArray(value.tags) &&
    value.tags.every((tag: unknown) => typeof tag === 'string') &&
    (value.keywords === undefined ||
      (Array.isArray(value.keywords) && value.keywords.every((keyword: unknown) => typeof keyword === 'string'))) &&
    typeof value.type === 'string' &&
    ['community', 'page', 'post', 'project'].includes(value.type) &&
    (value.coverUrl === undefined || isLocalPath(value.coverUrl, origin)) &&
    (value.coverAvifUrl === undefined || isLocalPath(value.coverAvifUrl, origin))
  )
}

export const getPopularTopics = (entries: readonly SearchIndexEntry[]): string[] => {
  // Blog tags ("typescript") and project technologies ("TypeScript") name the
  // same topic with different casing; merge them by lowercase key so the list
  // doesn't show visible near-duplicates, keeping whichever casing reads best.
  const counts = new Map<string, { count: number; label: string; upperCount: number }>()

  for (const entry of entries) {
    for (const tag of entry.tags) {
      const key = tag.toLowerCase()
      const upperCount = (tag.match(/[A-Z]/g) ?? []).length
      const existing = counts.get(key)

      if (existing) {
        existing.count += 1

        if (upperCount > existing.upperCount) {
          existing.label = tag

          existing.upperCount = upperCount
        }
      } else {
        counts.set(key, { count: 1, label: tag, upperCount })
      }
    }
  }

  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, 8)
    .map(entry => entry.label)
}

// Combining Diacritical Marks (U+0300–U+036F) are the accents Latin, Greek,
// and Cyrillic text decomposes into under NFD. Marks from other blocks, such as
// Devanagari vowel signs or Arabic vowel signs, are left alone so those scripts
// keep their meaning instead of collapsing to bare consonants.
const latinDiacritics = /[\u0300-\u036F]/g

/**
 * Folds case and Latin accents so composed or NFD-decomposed "Aarón" and "AARON" compare
 * equal. Only used for matching; displayed text and the user's query keep
 * their original spelling.
 */
export const normalizeSearchText = (value: string): string =>
  value.toLowerCase().normalize('NFD').replace(latinDiacritics, '').normalize('NFC').trim()

const MIN_SEARCH_QUERY_LENGTH = 2

/**
 * Applies the two-character minimum to the matched form, so a decomposed "é"
 * (two code units) is held to the same limit as its composed spelling.
 */
export const isSearchableQuery = (query: string): boolean =>
  normalizeSearchText(query).length >= MIN_SEARCH_QUERY_LENGTH

const RECENT_SEARCHES_LIMIT = 5

/**
 * Validates saved search history on read and write: keeps the first five
 * trimmed, searchable, case-insensitively unique strings in stored order,
 * with the first spelling seen. The input is never mutated.
 */
export const normalizeRecentSearches = (value: unknown): string[] => {
  if (!Array.isArray(value)) return []

  const queries: string[] = []
  const seen = new Set<string>()

  for (const item of value.filter((entry: unknown): entry is string => typeof entry === 'string')) {
    if (queries.length >= RECENT_SEARCHES_LIMIT) break

    const query = item.trim()
    const key = query.toLowerCase()

    if (isSearchableQuery(query) && !seen.has(key)) {
      seen.add(key)

      queries.push(query)
    }
  }

  return queries
}

export const rankSearchEntry = (entry: SearchIndexEntry, query: string): number => {
  const normalizedQuery = normalizeSearchText(query)

  // A query made only of whitespace or combining marks would otherwise prefix
  // every title and match the whole index.
  if (!normalizedQuery) return 0

  const normalizedTitle = normalizeSearchText(entry.title)
  const normalizedDescription = normalizeSearchText(entry.description)
  const normalizedTags = entry.tags.map(normalizeSearchText)
  const normalizedKeywords = (entry.keywords ?? []).map(normalizeSearchText)
  const terms = normalizedQuery.split(/\s+/).filter(Boolean)
  let score = 0

  if (normalizedTitle === normalizedQuery) score += 120

  if (normalizedTitle.startsWith(normalizedQuery)) score += 90
  else if (normalizedTitle.includes(normalizedQuery)) score += 55

  if (normalizedTags.some(tag => tag === normalizedQuery)) score += 48
  else if (normalizedTags.some(tag => tag.startsWith(normalizedQuery))) score += 36

  if (normalizedKeywords.some(keyword => keyword === normalizedQuery)) score += 44
  else if (normalizedKeywords.some(keyword => keyword.startsWith(normalizedQuery))) score += 32

  if (normalizedDescription.includes(normalizedQuery)) score += 16

  for (const term of terms) {
    let termMatched = false

    if (normalizedTitle.startsWith(term)) {
      score += 22

      termMatched = true
    } else if (normalizedTitle.includes(term)) {
      score += 14

      termMatched = true
    }

    if (normalizedTags.some(tag => tag === term)) {
      score += 16

      termMatched = true
    } else if (normalizedTags.some(tag => tag.startsWith(term))) {
      score += 11

      termMatched = true
    } else if (normalizedTags.some(tag => tag.includes(term))) {
      score += 7

      termMatched = true
    }

    if (normalizedKeywords.some(keyword => keyword === term)) {
      score += 14

      termMatched = true
    } else if (normalizedKeywords.some(keyword => keyword.startsWith(term))) {
      score += 10

      termMatched = true
    } else if (normalizedKeywords.some(keyword => keyword.includes(term))) {
      score += 6

      termMatched = true
    }

    if (normalizedDescription.includes(term)) {
      score += 6

      termMatched = true
    }

    if (!termMatched) return 0
  }

  return score
}

const resultTypeOrder: Record<SearchIndexEntry['type'], number> = { community: 0, project: 1, post: 2, page: 3 }

/** Ranked title, tag and description matches: best score first, then community, projects, posts and pages, then title. */
export const rankSearchEntries = (entries: readonly SearchIndexEntry[], query: string, limit = 8): SearchIndexEntry[] =>
  entries
    .map(entry => ({ entry, score: rankSearchEntry(entry, query) }))
    .filter(item => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score

      const typeDiff = resultTypeOrder[a.entry.type] - resultTypeOrder[b.entry.type]

      if (typeDiff !== 0) return typeDiff

      return a.entry.title.localeCompare(b.entry.title)
    })
    .slice(0, limit)
    .map(item => item.entry)

/**
 * Arrow-key step through `length` results, wrapping at both ends. With nothing
 * selected (`-1`), Down starts at the first result and Up at the last.
 */
export const stepResultIndex = (current: number, length: number, direction: 1 | -1): number => {
  if (length <= 0) return -1

  if (current < 0) return direction === 1 ? 0 : length - 1

  return (current + direction + length) % length
}
