import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { checkDeployRevision } from './check-deploy-revision.mjs'
import { compareManifests, hashTree, parseArgs, renderDiff } from './compare-build-artifacts.mjs'
import {
  describeVisibility,
  formatDuration,
  probeRelease,
  renderTimingReport,
  summarizeDeploymentTiming,
  toEpochMs
} from './report-deployment-timing.mjs'
import { requestPagesDeployment, timingEnvLines } from './request-pages-deployment.mjs'
import { buildRevision } from './write-release-file.mjs'

const sha = 'a'.repeat(40)
const newer = 'b'.repeat(40)

test('the release file names the commit from the build host', () => {
  assert.equal(buildRevision({ CF_PAGES_COMMIT_SHA: sha }), sha)
  assert.equal(buildRevision({ QUALITY_DEPLOY_REVISION: sha, GITHUB_SHA: 'b'.repeat(40) }), sha)
  assert.match(buildRevision({}), /^[0-9a-f]{40}$/u)
  assert.throws(() => buildRevision({ GITHUB_SHA: 'main' }))
})

test('the deploy hook is called only once Cloudflare stops deploying every push', async () => {
  /** @type {string[]} */
  const calls = []

  /** @type {typeof fetch} */
  const request = url => {
    calls.push(String(url))

    return Promise.resolve(new Response(null, { status: 200 }))
  }

  const gitDeploys = await requestPagesDeployment({ CLOUDFLARE_DEPLOY_HOOK_URL: 'https://hook.example/' }, request)

  assert.deepEqual(calls, [])
  assert.equal(gitDeploys.timing, undefined)

  await requestPagesDeployment(
    { CLOUDFLARE_PAGES_GIT_DEPLOYS: 'false', CLOUDFLARE_DEPLOY_HOOK_URL: 'https://hook.example/' },
    request
  )

  assert.deepEqual(calls, ['https://hook.example/'])

  await assert.rejects(requestPagesDeployment({ CLOUDFLARE_PAGES_GIT_DEPLOYS: 'false' }, request))

  await assert.rejects(
    requestPagesDeployment(
      { CLOUDFLARE_PAGES_GIT_DEPLOYS: 'false', CLOUDFLARE_DEPLOY_HOOK_URL: 'https://hook.example/' },
      () => Promise.resolve(new Response(null, { status: 500 }))
    ),
    /answered 500 after \d+ ms/u
  )
})

test('the deploy hook request is timed for the later timing report', async () => {
  const clock = [1_000, 1_250]

  const result = await requestPagesDeployment(
    { CLOUDFLARE_PAGES_GIT_DEPLOYS: 'false', CLOUDFLARE_DEPLOY_HOOK_URL: 'https://hook.example/' },
    () => Promise.resolve(new Response(null, { status: 200 })),
    () => clock.shift() ?? 0
  )

  assert.deepEqual(result.timing, { requestedAt: 1_000, requestMs: 250 })
  assert.match(result.message, /250 ms/u)
  assert.equal(
    timingEnvLines({ requestedAt: 1_000, requestMs: 250 }),
    'PAGES_DEPLOY_REQUESTED_AT=1000\nPAGES_DEPLOY_REQUEST_MS=250\n'
  )
})

/**
 * @param {unknown} body
 * @param {number} status
 * @returns {{ request: typeof fetch, urls: string[] }}
 */
const githubApi = (body, status = 200) => {
  /** @type {string[]} */
  const urls = []

  return {
    urls,
    request: url => {
      urls.push(String(url))

      return Promise.resolve(Response.json(body, { status }))
    }
  }
}

const runEnv = { GITHUB_SHA: sha, GITHUB_REPOSITORY: 'owner/site', GH_TOKEN: 'token' }

test('a run deploys only while main still points at its commit', async () => {
  const current = githubApi({ object: { sha } })

  assert.deepEqual(await checkDeployRevision(runEnv, current.request), { current: true, sha, head: sha })
  assert.deepEqual(current.urls, ['https://api.github.com/repos/owner/site/git/ref/heads/main'])

  const stale = await checkDeployRevision(runEnv, githubApi({ object: { sha: newer } }).request)

  assert.deepEqual(stale, { current: false, sha, head: newer })
})

test('the revision check stops the deployment when it cannot read main', async () => {
  await assert.rejects(checkDeployRevision(runEnv, githubApi({ message: 'Not Found' }, 404).request), /404/u)
  await assert.rejects(checkDeployRevision(runEnv, githubApi({ object: {} }).request), /did not return/u)
  await assert.rejects(checkDeployRevision({ ...runEnv, GITHUB_SHA: 'main' }, githubApi({}).request))
  await assert.rejects(checkDeployRevision({ ...runEnv, GH_TOKEN: '' }, githubApi({}).request))
  await assert.rejects(
    checkDeployRevision(runEnv, () => Promise.reject(new Error('offline'))),
    /offline/u
  )
})

test('timestamps and durations read the way the workflow writes them', () => {
  assert.equal(toEpochMs('1700000000000'), 1_700_000_000_000)
  assert.equal(toEpochMs('2026-12-31T10:00:00Z'), Date.parse('2026-12-31T10:00:00Z'))
  assert.equal(toEpochMs(''), undefined)
  assert.equal(toEpochMs('soon'), undefined)
  assert.equal(formatDuration(undefined), 'unknown')
  assert.equal(formatDuration(250), '250 ms')
  assert.equal(formatDuration(42_000), '42 s')
  assert.equal(formatDuration(605_000), '10 min 5 s')
})

test('the timing report separates the provider request from public visibility', () => {
  const committedAt = Date.parse('2026-12-31T10:00:00Z')
  const startedAt = committedAt + 60_000
  const visible = { status: 200, revision: sha, cache: 'MISS' }

  const report = summarizeDeploymentTiming({
    env: {
      GITHUB_SHA: sha,
      DEPLOY_COMMITTED_AT: '2026-12-31T10:00:00Z',
      DEPLOY_STARTED_AT: String(startedAt),
      PAGES_DEPLOY_REQUESTED_AT: String(startedAt + 5_000),
      PAGES_DEPLOY_REQUEST_MS: '400',
      DEPLOY_OUTCOME: 'success'
    },
    finishedAt: startedAt + 5_400 + 600_000,
    origin: visible,
    edge: visible
  })

  assert.deepEqual(
    report.phases.map(({ ms }) => ms),
    [60_000, 400, 600_000, 665_400]
  )
  assert.equal(report.visibility, 'The public release.json names this commit.')

  const markdown = renderTimingReport(report, { origin: visible, edge: visible })

  assert.match(markdown, /\| Provider request \(deploy hook\) \| 400 ms \|/u)
  assert.match(markdown, /\| Provider build and public visibility \| 10 min 0 s \|/u)
})

test('the timing report marks Git integration builds and unconfirmed deployments', () => {
  const report = summarizeDeploymentTiming({
    env: { GITHUB_SHA: sha, DEPLOY_STARTED_AT: '1000', DEPLOY_OUTCOME: 'failure' },
    finishedAt: 31_000,
    origin: { status: 200, revision: newer },
    edge: { status: 200, revision: newer }
  })

  const markdown = renderTimingReport(report, { origin: {}, edge: {} })

  assert.match(markdown, /\| Commit to deploy step \(queue and plan\) \| unknown \|/u)
  assert.match(markdown, /\| Provider request \| not sent; Cloudflare Git integration builds the push \|/u)
  assert.match(markdown, /\| Provider build and public visibility \| 30 s, not confirmed \(deploy step failure\) \|/u)
  assert.match(report.visibility, /still serves b{40}/u)
})

test('visibility tells an unpublished build from a stale edge cache', () => {
  const current = { revision: sha }
  const old = { revision: newer }

  assert.match(describeVisibility(sha, current, old), /edge cache still answers/u)
  assert.match(describeVisibility(sha, { error: 'timeout' }, old), /could not be read/u)
  assert.match(describeVisibility(sha, old, old), /has not been published/u)
})

test('release probes read the revision and cache headers without throwing', async () => {
  const probe = await probeRelease('https://site.example/release.json', () =>
    Promise.resolve(Response.json({ revision: sha }, { headers: { 'cf-cache-status': 'HIT', age: '12' } }))
  )

  assert.deepEqual(probe, { status: 200, revision: sha, cache: 'HIT', age: '12' })

  const html = await probeRelease('https://site.example/release.json', () =>
    Promise.resolve(new Response('<html></html>', { status: 404 }))
  )

  assert.deepEqual(html, { status: 404, revision: undefined, cache: undefined, age: undefined })

  const offline = await probeRelease('https://site.example/release.json', () => Promise.reject(new Error('offline')))

  assert.deepEqual(offline, { error: 'offline' })
})

test('build artifacts compare file by file and skip per-build files', async () => {
  const root = await mkdtemp(join(tmpdir(), 'compare-build-'))

  try {
    /**
     * @param {string} dir
     * @param {Record<string, string>} files
     */
    const build = async (dir, files) => {
      await Promise.all(
        Object.entries(files).map(async ([path, content]) => {
          const target = join(root, dir, path)

          await mkdir(join(target, '..'), { recursive: true })
          await writeFile(target, content)
        })
      )

      return hashTree(join(root, dir))
    }

    const base = await build('base', {
      'index.html': 'home',
      'blog/index.html': 'blog',
      'old.html': 'old',
      'release.json': `{"revision":"${sha}"}`,
      '.well-known/security.txt': 'Expires: 2027-06-30'
    })

    const candidate = await build('candidate', {
      'index.html': 'home',
      'blog/index.html': 'blog, edited',
      'new.html': 'new',
      'release.json': `{"revision":"${newer}"}`,
      '.well-known/security.txt': 'Expires: 2027-07-01'
    })

    const diff = compareManifests(base, candidate)

    assert.deepEqual(diff, { added: ['new.html'], removed: ['old.html'], changed: ['blog/index.html'] })
    assert.match(renderDiff(diff), /^3 files differ\./u)
    assert.deepEqual(compareManifests(base, base), { added: [], removed: [], changed: [] })
    assert.match(renderDiff(compareManifests(base, base)), /The builds match/u)
    assert.deepEqual(compareManifests(base, candidate, ['blog/index.html', 'new.html', 'old.html']).changed, [
      '.well-known/security.txt',
      'release.json'
    ])
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test('the comparison takes two directories and extra ignored paths', () => {
  assert.deepEqual(parseArgs(['dist', 'staging', '--ignore', 'sitemap-0.xml'])?.ignore.at(-1), 'sitemap-0.xml')
  assert.equal(parseArgs(['dist']), undefined)
  assert.equal(parseArgs(['dist', 'staging', '--ignore']), undefined)
})
