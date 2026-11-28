import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import blogTopics from '../../src/data/blog-topics.json' with { type: 'json' }
import { prepareCloudflareRedirects, validateRedirectDestinations } from './cloudflare-redirects.mjs'
import { readContentFiles } from './utils/frontmatter.mjs'

const rootDirectory = fileURLToPath(new URL('../..', import.meta.url))
const projectDirectory = path.join(rootDirectory, 'src/content/project')
const baseRedirectsPath = path.join(rootDirectory, 'public/_redirects')
const outputPath = path.join(rootDirectory, 'dist/_redirects')

/** @param {string} technology */
const getTechnologySlug = technology =>
  technology
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('&', ' and ')
    .replaceAll('+', ' plus ')
    .replaceAll('#', ' sharp ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

// A technology page needs two published projects (src/data/project.ts); one project's
// technology redirects to that case study.
const MIN_TECHNOLOGY_PAGE_PROJECTS = 2

const getTechnologyRedirects = async () => {
  /** @type {Map<string, Set<string>>} */
  const labels = new Map()
  /** @type {Map<string, Set<string>>} */
  const projects = new Map()

  // Translations share the original's technologies, so English entries cover every slug.
  for (const { frontmatter, id } of await readContentFiles(projectDirectory)) {
    if (frontmatter.draft === true || !Array.isArray(frontmatter.technologies)) continue

    for (const technology of frontmatter.technologies) {
      if (typeof technology !== 'string') continue

      const slug = getTechnologySlug(technology)

      labels.set(slug, new Set([...(labels.get(slug) ?? []), technology]))

      projects.set(slug, new Set([...(projects.get(slug) ?? []), id]))
    }
  }

  /** @type {Map<string, string>} Retired technology page → its project. */
  const retiredPages = new Map()

  const rules = [...labels.keys()]
    .sort((a, b) => a.localeCompare(b))
    .flatMap(slug => {
      const canonicalPath = `/technologies/${slug}/`
      const [projectId] = projects.get(slug) ?? []
      const retired = (projects.get(slug)?.size ?? 0) < MIN_TECHNOLOGY_PAGE_PROJECTS && projectId !== undefined
      const destination = retired ? `/portfolio/${projectId}/` : canonicalPath

      if (retired) retiredPages.set(canonicalPath, destination)

      const retiredRules = retired
        ? ['', '/es'].flatMap(prefix => [
            `${prefix}/technologies/${slug}  ${prefix}${destination}  301`,
            `${prefix}${canonicalPath}  ${prefix}${destination}  301`
          ])
        : []

      // Labels from before the slug scheme (/technologies/React.js/) go straight to the destination.
      const legacyRules = [...(labels.get(slug) ?? [])]
        .sort((a, b) => a.localeCompare(b))
        .flatMap(technology => {
          const legacyPath = `/technologies/${encodeURIComponent(technology)}`

          if (legacyPath === `/technologies/${slug}`) return []

          return [`${legacyPath}  ${destination}  301`, `${legacyPath}/  ${destination}  301`]
        })

      return [...retiredRules, ...legacyRules]
    })

  return { retiredPages, rules }
}

// Topics retired in v6 point at the topic that absorbed them (src/data/blog-topics.json).
const getRetiredTopicRedirects = () =>
  Object.entries(blogTopics.retired).flatMap(([tag, topic]) =>
    ['', '/es'].flatMap(prefix => [
      `${prefix}/blog/tags/${tag}  ${prefix}/blog/tags/${topic}/  301`,
      `${prefix}/blog/tags/${tag}/  ${prefix}/blog/tags/${topic}/  301`
    ])
  )

const { retiredPages, rules: technologyRedirects } = await getTechnologyRedirects()
const topicRedirects = getRetiredTopicRedirects()

// Hand-written aliases in public/_redirects may name a technology page that has since
// been retired; send them straight to its project instead of through a second hop.
const baseRedirects = (await readFile(baseRedirectsPath, 'utf8'))
  .trimEnd()
  .split('\n')
  .map(line => {
    const [from, to, ...rest] = line.trim().split(/\s+/u)
    const destination = to && retiredPages.get(to)

    return from && !from.startsWith('#') && destination ? [from, destination, ...rest].join('  ') : line
  })
  .join('\n')

const { output, rules, staticCount, dynamicCount } = prepareCloudflareRedirects(
  [
    baseRedirects,
    '',
    '# Generated technology redirects: legacy labels and single-project technologies',
    ...technologyRedirects,
    '',
    '# Generated redirects for blog topics retired in v6',
    ...topicRedirects,
    ''
  ].join('\n')
)

await validateRedirectDestinations(rules, path.join(rootDirectory, 'dist'))

await writeFile(outputPath, output)

console.log(
  `Generated dist/_redirects: ${staticCount} static and ${dynamicCount} dynamic rules (${technologyRedirects.length} for technologies, ${topicRedirects.length} for retired topics)`
)
