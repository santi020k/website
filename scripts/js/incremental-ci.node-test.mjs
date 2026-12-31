// Supply the reviewed Quality action's standalone module to exercise its real API offline.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { pathToFileURL } from 'node:url'
import { selectJobs } from './ci-selection.mjs'

const source = process.argv[2]
assert.ok(source, 'Pass the pinned crates/quality-cli/templates/incremental-ci.mjs')
const { gate, loadConfig, plan } = await import(pathToFileURL(source).href)
const raw = JSON.parse(readFileSync('.github/incremental-ci.json', 'utf8'))
const config = loadConfig(raw, JSON.parse(readFileSync(raw.impact, 'utf8')))
const previous = 'a'.repeat(40)
const context = {
  eventName: 'pull_request',
  repository: 'owner/site',
  headRepo: 'owner/site',
  headRef: 'release/candidate',
  number: 42,
  runId: 10,
  headSha: 'b'.repeat(40),
  baseSha: 'c'.repeat(40),
  labels: []
}

const reuse = { static: true, build: false, browser: false, lighthouse: false }
const full = { static: true, build: true, browser: true, lighthouse: true }

/** @param {string} filename */
const select = async (
  filename,
  { failed = '', base = context.baseSha, number = context.number, offline = false } = {}
) => {
  const run = {
    id: 9,
    path: '.github/workflows/build.yml',
    head_sha: previous,
    head_branch: context.headRef,
    head_repository: { full_name: context.headRepo },
    event: context.eventName,
    created_at: new Date().toISOString(),
    display_title: `CI base ${base}`,
    pull_requests: [{ number, base: { sha: base }, head: { sha: previous } }]
  }
  const jobs = ['Production build', ...Object.values(raw.jobs.browser.lanes).map(lane => lane.name), 'Lighthouse'].map(
    name => ({
      name,
      head_sha: previous,
      conclusion: name === failed ? 'failure' : 'success'
    })
  )
  /** @param {string} path */
  const api = path => {
    if (offline) throw new Error('unavailable')
    if (path.includes('/runs?')) return { workflow_runs: [run] }
    if (path.includes('/jobs?')) return { jobs, total_count: jobs.length }

    return { status: 'ahead', files: [{ filename }] }
  }
  const result = await plan({ config, context, api })

  return selectJobs(JSON.stringify(result.jobs))
}

test('reuse respects the input graph, PR identity and API fallback', async () => {
  assert.deepEqual(await select('docs/guide.md'), reuse)
  assert.deepEqual(await select('tests/site/home.spec.ts'), { ...reuse, build: true, browser: true })
  assert.deepEqual(await select('.lighthouserc.json'), { ...reuse, build: true, lighthouse: true })

  const fallbacks = await Promise.all([
    ...['pnpm-lock.yaml', 'src/pages/index.astro', 'unknown', '.github/workflows/build.yml'].map(file => select(file)),
    ...[{ base: previous }, { number: 43 }, { offline: true }, { failed: 'Production build' }].map(options =>
      select('README.md', options)
    ),
    select('tests/site/home.spec.ts', { failed: 'Production build' })
  ])

  for (const result of fallbacks) assert.deepEqual(result, full)

  assert.deepEqual(await select('README.md', { failed: 'Browser tests (4/6)' }), {
    ...reuse,
    build: true,
    browser: true
  })
})

test('the pinned gate rejects a skipped retry and accepts verified skips', () => {
  const needs = {
    plan: { result: 'success', outputs: { jobs: JSON.stringify(reuse) } },
    static: { result: 'success' },
    build: { result: 'skipped' },
    browser: { result: 'skipped' },
    lighthouse: { result: 'skipped' }
  }

  assert.deepEqual(gate(needs), [])
  needs.plan.outputs.jobs = JSON.stringify(full)
  assert.equal(gate(needs).length, 3)
})
