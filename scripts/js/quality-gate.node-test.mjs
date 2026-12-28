import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { selectJobs } from './ci-selection.mjs'

const reuse = { static: true, build: false, browser: false, lighthouse: false }
const full = { static: true, build: true, browser: true, lighthouse: true }

test('every consumer gets a current build and invalid plans run everything', () => {
  assert.deepEqual(selectJobs(JSON.stringify(reuse)), reuse)

  for (const job of ['browser', 'lighthouse']) {
    assert.deepEqual(selectJobs(JSON.stringify({ ...reuse, [job]: true })), { ...reuse, build: true, [job]: true })
  }

  for (const raw of [
    undefined,
    '{',
    '{}',
    JSON.stringify({ ...reuse, build: true }),
    JSON.stringify({ ...reuse, static: false })
  ]) {
    assert.deepEqual(selectJobs(raw), full)
  }
})

test('the required Quality gate checks the same selection as the runners', () => {
  const workflow = readFileSync(new URL('../../.github/workflows/build.yml', import.meta.url), 'utf8')
  const config = JSON.parse(readFileSync(new URL('../../.github/incremental-ci.json', import.meta.url), 'utf8'))
  const gate = workflow.split('  quality:\n')[1]

  assert.ok(gate)
  assert.ok(gate.includes('name: Quality gate'))
  assert.ok(gate.includes(`needs: [plan, ${Object.keys(config.jobs).join(', ')}]`))
  assert.ok(gate.includes('if: always()'))
  assert.ok(gate.includes('command: gate'))
  assert.ok(gate.includes('toJSON(needs)'))
  assert.ok(workflow.includes('steps.selection.outputs.jobs'))
  assert.equal(config.jobs.static.fresh, true)
  assert.deepEqual(
    config.jobs.browser.lanes,
    Object.fromEntries(
      Array.from({ length: 6 }, (_, i) => [
        `shard${i + 1}`,
        { name: `Browser tests (${i + 1}/6)`, matrix: { shard: i + 1 } }
      ])
    )
  )

  for (const job of ['build', 'browser', 'lighthouse']) {
    assert.ok(workflow.includes(`if: fromJSON(needs.plan.outputs.jobs).${job}`))
  }
})
