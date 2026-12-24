const SHORT_BRAND_SUFFIX = ' | santi020k'
/** Search results cut titles at about this length, so the brand gives way to the subject. */
const MAX_BRANDED_TITLE_LENGTH = 60
const normalizeWhitespace = (value: string) => value.replace(/\s+/g, ' ').trim()

/** Prevent content strings from closing the JSON-LD script element. */
export const serializeStructuredData = (value: Record<string, unknown> | Record<string, unknown>[]) =>
  JSON.stringify(value).replaceAll('<', '\\u003c')

const removeTrailingBrand = (title: string) => {
  const withoutShortBrand = title.replace(/\s*\|\s*santi020k$/i, '')

  return withoutShortBrand.replace(/\s+(?:—|-)\s+Santiago Molina$/i, '').trim()
}

/**
 * Creates a consistently branded document title without changing the
 * visible page heading or the Open Graph title. The brand is left out when
 * it would push the title past the length search results show.
 */
export const createSeoTitle = (title: string, siteTitle: string) => {
  const normalizedTitle = normalizeWhitespace(title)

  if (normalizedTitle === siteTitle) return normalizedTitle

  const unbrandedTitle = removeTrailingBrand(normalizedTitle)

  const brandedTitle = `${unbrandedTitle}${SHORT_BRAND_SUFFIX}`

  return brandedTitle.length > MAX_BRANDED_TITLE_LENGTH ? unbrandedTitle : brandedTitle
}

/** Preserve authored descriptions; snippet length is an editorial choice. */
export const createSeoDescription = (description: string) => normalizeWhitespace(description)
