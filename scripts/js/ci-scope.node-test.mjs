import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { classifyPaths, gitEnvironment, planScope, validationSteps } from './ci-scope.mjs'

// The explicit test:ci command owns this Node suite; Vitest handles *.test files.
test('only proven isolated paths select fewer checks', () => {
  for (const path of ['src/pages/index.astro', 'tests/site/seo.spec.ts', '.changeset/v5-note.md']) {
    assert.equal(classifyPaths([path]).mode, 'current')
  }

  for (const paths of [
    [],
    ['pnpm-lock.yaml'],
    ['unknown.ts'],
    ...['apps/v3/src/page.astro', 'packages/website-history/map.json', 'public/logo.svg'].map(path => [path])
  ])
    assert.equal(classifyPaths(paths).mode, 'full')
})

test('canonical checks added later force complete validation', () => {
  const { scripts } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'))

  assert.notDeepEqual(validationSteps(scripts), [['run', 'verify:quality']])

  for (const key of ['verify:quality', 'lint', 'check'])
    assert.deepEqual(validationSteps({ ...scripts, [key]: `${scripts[key]} && pnpm extra` }), [
      ['run', 'verify:quality']
    ])
})

test('release, push, manual and missing history always select full validation', () => {
  for (const env of [
    { GITHUB_HEAD_REF: 'release/v0.4.0' },
    { GITHUB_EVENT_NAME: 'push' },
    { GITHUB_EVENT_NAME: 'workflow_dispatch' }
  ]) {
    assert.equal(planScope({ base: 'HEAD', env }).mode, 'full')
  }

  assert.equal(planScope().mode, 'full')

  assert.equal(planScope({ base: '--output=/tmp/untrusted' }).mode, 'full')

  assert.deepEqual(gitEnvironment({ PATH: '/bin', GIT_DIR: '/tmp/foreign', GIT_INDEX_FILE: '/tmp/foreign-index' }), {
    PATH: '/bin'
  })
})

test('real Git comparison includes rename sources, local files and merge-base history', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'website-ci-test-'))
  const env = { ...gitEnvironment(process.env), GITHUB_EVENT_NAME: 'pull_request', GITHUB_HEAD_REF: 'ci/fixture' }
  /** @param {...string} args */
  const git = (...args) =>
    execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

  try {
    git('init', '-q', '-b', 'main')

    git('config', 'user.name', 'CI fixture')

    git('config', 'user.email', 'ci@example.test')

    mkdirSync(join(cwd, 'src/pages'), { recursive: true })

    writeFileSync(join(cwd, 'src/pages/index.astro'), 'initial')

    writeFileSync(join(cwd, 'shared.txt'), 'shared')

    git('add', '.')

    git('commit', '-qm', 'fixture')

    const base = git('rev-parse', 'HEAD')

    writeFileSync(join(cwd, 'src/pages/index.astro'), 'updated')

    assert.equal(planScope({ cwd, base, env }).mode, 'current')

    writeFileSync(join(cwd, 'unknown.txt'), 'untracked')

    assert.equal(planScope({ cwd, base, env }).mode, 'full')

    rmSync(join(cwd, 'unknown.txt'))

    git('mv', 'shared.txt', 'src/pages/renamed.md')

    assert.equal(planScope({ cwd, base, env: { ...env, GIT_DIR: '/tmp/foreign' } }).mode, 'full')

    git('add', '.')

    git('commit', '-qm', 'rename')

    assert.equal(planScope({ cwd, base, head: git('rev-parse', 'HEAD'), env }).mode, 'full')
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})

test('current-site selection lints the whole workspace and generates Astro types before type checks', () => {
  const { scripts } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'))
  const steps = validationSteps(scripts).map(args => args.join(' '))
  const sync = steps.indexOf('exec astro sync')
  const check = steps.indexOf('run check:current')

  assert.ok(steps.includes('run lint'))
  assert.ok(sync >= 0 && sync < check)
})

test('the required gate rejects missing selection evidence and skipped selected jobs', () => {
  const workflow = readFileSync(new URL('../../.github/workflows/build.yml', import.meta.url), 'utf8')
  const gate = workflow.split('  quality:\n')[1]?.split('        run: |\n')[1]

  assert.ok(gate)

  const success = {
    IMPACT_RESULT: 'success',
    STATIC_RESULT: 'success',
    BUILD_RESULT: 'success',
    BROWSER_RESULT: 'success',
    LIGHTHOUSE_RESULT: 'success',
    FULL_BUILD: 'true'
  }

  /** @param {Record<string, string>} overrides */
  const run = overrides =>
    spawnSync('bash', ['-c', gate], {
      env: { PATH: process.env.PATH, ...success, ...overrides },
      encoding: 'utf8'
    }).status

  assert.equal(run({}), 0)

  for (const job of ['IMPACT_RESULT', 'STATIC_RESULT', 'BUILD_RESULT', 'BROWSER_RESULT', 'LIGHTHOUSE_RESULT']) {
    for (const result of ['skipped', 'cancelled', 'failure', '']) assert.equal(run({ [job]: result }), 1)
  }

  for (const value of ['', 'unknown']) assert.equal(run({ FULL_BUILD: value }), 1)

  assert.equal(run({ FULL_BUILD: 'false', BROWSER_RESULT: 'skipped', LIGHTHOUSE_RESULT: 'skipped' }), 0)
})
