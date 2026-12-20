import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import test from 'node:test'

test('only the four archived Lumen pins have a stack exception', () => {
  const run = spawnSync('quality', ['stack', 'check', '--format', 'json'], { encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr || run.stdout)
  /** @type {unknown} */
  const report = JSON.parse(run.stdout)
  assert.ok(report && typeof report === 'object' && 'tools' in report && Array.isArray(report.tools))
  const pins = []
  for (const tool of report.tools) {
    assert.ok(Array.isArray(tool.found))
    for (const item of tool.found) {
      if (item.exception) pins.push([item.manifest, item.package, item.version])
    }
  }
  assert.deepEqual(
    pins.sort(),
    [
      ['apps/motion/package.json', '@santi020k/lumen-astro', '4.4.0'],
      ['apps/v5/package.json', '@santi020k/lumen', '5.3.0'],
      ['apps/v5/package.json', '@santi020k/lumen-astro', '5.3.0'],
      ['apps/v5/package.json', '@santi020k/lumen-core', '5.3.0']
    ].sort()
  )
})
