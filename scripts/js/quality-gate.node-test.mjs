import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// The explicit test:ci command owns this Node suite; Vitest handles *.test files.
test('the required gate accepts skipped jobs only when the plan leaves the site out', () => {
  const workflow = readFileSync(new URL('../../.github/workflows/build.yml', import.meta.url), 'utf8')
  const gate = workflow.split('  quality:\n')[1]?.split('        run: |\n')[1]

  assert.ok(gate)

  const success = {
    IMPACT_RESULT: 'success',
    STATIC_RESULT: 'success',
    BUILD_RESULT: 'success',
    BROWSER_RESULT: 'success',
    LIGHTHOUSE_RESULT: 'success',
    SITE: 'true'
  }

  const siteJobs = { BUILD_RESULT: 'skipped', BROWSER_RESULT: 'skipped', LIGHTHOUSE_RESULT: 'skipped' }

  /** @param {Record<string, string>} overrides */
  const run = overrides =>
    spawnSync('bash', ['-c', gate], {
      env: { PATH: process.env.PATH, ...success, ...overrides },
      encoding: 'utf8'
    }).status

  assert.equal(run({}), 0)

  assert.equal(run({ SITE: 'false', ...siteJobs }), 0)

  for (const SITE of ['true', '', 'unknown']) assert.equal(run({ SITE, ...siteJobs }), 1)

  for (const job of ['IMPACT_RESULT', 'STATIC_RESULT', 'BUILD_RESULT', 'BROWSER_RESULT', 'LIGHTHOUSE_RESULT']) {
    for (const result of ['skipped', 'cancelled', 'failure', '']) assert.equal(run({ [job]: result }), 1)

    for (const result of ['cancelled', 'failure', '']) {
      assert.equal(run({ SITE: 'false', ...siteJobs, [job]: result }), 1)
    }
  }

  for (const job of ['IMPACT_RESULT', 'STATIC_RESULT']) {
    assert.equal(run({ SITE: 'false', ...siteJobs, [job]: 'skipped' }), 1)
  }
})
