// Reports where a production deployment spent its time, after `quality deploy run` succeeds or
// fails. Quality requests the build and waits for the public site in one step, so the Deploy
// workflow records timestamps around it:
//
// - DEPLOY_COMMITTED_AT: the commit time of the pushed head (github.event.head_commit.timestamp).
// - DEPLOY_STARTED_AT: when the deploy step began (milliseconds since the epoch).
// - PAGES_DEPLOY_REQUESTED_AT / PAGES_DEPLOY_REQUEST_MS: written by request-pages-deployment.mjs
//   when it called the deploy hook. Absent while Cloudflare's Git integration deploys every push.
// - DEPLOY_OUTCOME: the deploy step's outcome.
//
// It then reads release.json twice: once with a unique query string, which misses Cloudflare's edge
// cache and shows what Pages itself serves, and once as the public URL. Comparing them separates a
// build Cloudflare has not published yet from an edge cache still serving an older release.json.
// Cloudflare's own build and queue times need its API and are not measured here.
//
// The report is diagnostic only: it never fails, and it writes to $GITHUB_STEP_SUMMARY when set.
import { appendFile } from 'node:fs/promises'
import { resolve } from 'node:path'

/**
 * @typedef {{ status?: number, revision?: string | undefined, cache?: string | undefined, age?: string | undefined, error?: string }} ReleaseProbe
 * @typedef {{ label: string, ms?: number | undefined, note?: string }} TimingPhase
 * @typedef {{ phases: TimingPhase[], visibility: string }} TimingReport
 */

/**
 * Reads epoch milliseconds or an ISO 8601 timestamp.
 * @param {string | undefined} value
 * @returns {number | undefined}
 */
export const toEpochMs = value => {
  if (!value) return

  const parsed = /^\d+$/u.test(value) ? Number(value) : Date.parse(value)

  return Number.isFinite(parsed) ? parsed : undefined
}

/**
 * @param {number | undefined} ms
 * @returns {string}
 */
export const formatDuration = ms => {
  if (ms === undefined || ms < 0) return 'unknown'

  if (ms < 1000) return `${ms} ms`

  const seconds = Math.round(ms / 1000)

  return seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`
}

/**
 * @param {number | undefined} from
 * @param {number | undefined} to
 * @returns {number | undefined}
 */
const between = (from, to) => (from === undefined || to === undefined ? undefined : to - from)

/**
 * @param {string} sha
 * @param {ReleaseProbe} origin release.json with a cache-busting query string.
 * @param {ReleaseProbe} edge release.json as the public sees it.
 * @returns {string}
 */
export const describeVisibility = (sha, origin, edge) => {
  const originCurrent = origin.revision === sha
  const edgeCurrent = edge.revision === sha

  if (originCurrent && edgeCurrent) return 'The public release.json names this commit.'

  if (originCurrent)
    return 'Cloudflare Pages serves this commit, but the edge cache still answers with an older release.json.'

  if (origin.error || origin.revision === undefined)
    return 'release.json could not be read from Cloudflare Pages; visibility is unknown.'

  return `Cloudflare Pages still serves ${origin.revision}: the build of this commit has not been published, or a newer one replaced it.`
}

/**
 * @param {{ env: NodeJS.ProcessEnv, finishedAt: number, origin: ReleaseProbe, edge: ReleaseProbe }} input
 * @returns {TimingReport}
 */
export const summarizeDeploymentTiming = ({ env, finishedAt, origin, edge }) => {
  const committedAt = toEpochMs(env.DEPLOY_COMMITTED_AT)
  const startedAt = toEpochMs(env.DEPLOY_STARTED_AT)
  const requestedAt = toEpochMs(env.PAGES_DEPLOY_REQUESTED_AT)
  const requestMs = toEpochMs(env.PAGES_DEPLOY_REQUEST_MS)
  const confirmed = env.DEPLOY_OUTCOME === 'success'
  const waitFrom = requestedAt === undefined ? startedAt : requestedAt + (requestMs ?? 0)

  /** @type {TimingPhase[]} */
  const phases = [
    { label: 'Commit to deploy step (queue and plan)', ms: between(committedAt, startedAt) },
    requestedAt === undefined
      ? { label: 'Provider request', note: 'not sent; Cloudflare Git integration builds the push' }
      : { label: 'Provider request (deploy hook)', ms: requestMs },
    confirmed
      ? { label: 'Provider build and public visibility', ms: between(waitFrom, finishedAt) }
      : {
          label: 'Provider build and public visibility',
          ms: between(waitFrom, finishedAt),
          note: `not confirmed (deploy step ${env.DEPLOY_OUTCOME || 'unknown'})`
        },
    { label: 'Commit to end of deploy step', ms: between(committedAt, finishedAt) }
  ]

  return { phases, visibility: describeVisibility(env.GITHUB_SHA ?? '', origin, edge) }
}

/**
 * @param {ReleaseProbe} probe
 * @returns {string}
 */
const describeProbe = probe =>
  probe.error
    ? `error: ${probe.error}`
    : `${probe.status ?? '?'} ${probe.revision ?? 'no revision'} (cf-cache-status ${probe.cache ?? 'none'}, age ${probe.age ?? 'none'})`

/**
 * @param {TimingReport} report
 * @param {{ origin: ReleaseProbe, edge: ReleaseProbe }} probes
 * @returns {string}
 */
export const renderTimingReport = ({ phases, visibility }, { origin, edge }) =>
  [
    '### Deployment timing',
    '',
    '| Phase | Duration |',
    '| --- | --- |',
    ...phases.map(({ label, ms, note }) => {
      const cell = [ms === undefined ? '' : formatDuration(ms), note ?? ''].filter(Boolean).join(', ')

      return `| ${label} | ${cell || 'unknown'} |`
    }),
    '',
    `- Cloudflare Pages (cache-busted): ${describeProbe(origin)}`,
    `- Public release.json: ${describeProbe(edge)}`,
    `- ${visibility}`,
    ''
  ].join('\n')

/**
 * @param {string} url
 * @param {typeof fetch} request
 * @returns {Promise<ReleaseProbe>}
 */
export const probeRelease = async (url, request = fetch) => {
  try {
    const response = await request(url, { signal: AbortSignal.timeout(15_000) })

    /** @type {unknown} */
    let body

    try {
      body = JSON.parse(await response.text())
    } catch {
      body = undefined
    }

    const revision =
      typeof body === 'object' && body !== null && 'revision' in body && typeof body.revision === 'string'
        ? body.revision
        : undefined

    return {
      status: response.status,
      revision,
      cache: response.headers.get('cf-cache-status') ?? undefined,
      age: response.headers.get('age') ?? undefined
    }
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  try {
    const finishedAt = Date.now()
    const release = new URL('/release.json', process.env.DEPLOY_ORIGIN ?? 'https://santi020k.com')
    const busted = new URL(release)

    busted.searchParams.set('timing', String(finishedAt))

    const [origin, edge] = await Promise.all([probeRelease(busted.href), probeRelease(release.href)])
    const markdown = renderTimingReport(summarizeDeploymentTiming({ env: process.env, finishedAt, origin, edge }), {
      origin,
      edge
    })

    console.log(markdown)

    if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`)
  } catch (error) {
    console.log(
      `::warning::The deployment timing report failed: ${error instanceof Error ? error.message : String(error)}`
    )
  }
}
