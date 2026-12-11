import { getLumenPaginationItems } from '@santi020k/lumen-core'

export const BLOG_ARCHIVE_PAGE_SIZE = 12

/** Placeholder rendered between non-adjacent page numbers in a pagination control. */
export const PAGINATION_GAP = 'gap' as const

export type PaginationItem = number | typeof PAGINATION_GAP

/**
 * Builds the canonical URL for a paginated archive page.
 *
 * Page 1 is the bare archive route; later pages append `<n>/`. Astro's own
 * `page.url.prev` / `page.url.next` omit the trailing slash, which costs a host
 * redirect and breaks the repository's trailing-slash convention, so every
 * pagination link is derived from this helper instead.
 *
 * `baseUrl` must already end with a slash (for example `/blog/`).
 */
export const getArchivePageUrl = (baseUrl: string, pageNumber: number) => (
  pageNumber <= 1 ? baseUrl : `${baseUrl}${pageNumber}/`
)

export const getPaginationItems = (currentPage: number, lastPage: number): PaginationItem[] =>
  getLumenPaginationItems({ current: currentPage, total: lastPage }).map(item =>
    item.type === 'page' ? item.page : PAGINATION_GAP
  )
