import assert from 'node:assert/strict'
import test from 'node:test'
import { unexpectedStackFindings } from './check-tool-stack.mjs'

/** @param {string} pkg @param {string} version @param {string} status */
const found = (pkg, version, status) => ({ package: pkg, version, source: 'pnpm-workspace.yaml', status })

test('the archive apps may keep their Lumen pins', () => {
  const report = {
    tools: [
      {
        id: 'pawl',
        name: 'Pawl',
        status: 'current',
        found: [found('@santi020k/pawl', '1.0.0', 'current')],
        issues: []
      },
      {
        id: 'lumen',
        name: 'Lumen UI',
        status: 'outdated',
        recommended: '6.1.0',
        found: [
          found('@santi020k/lumen', '5.3.0', 'outdated'),
          found('@santi020k/lumen', '6.1.0', 'current'),
          found('@santi020k/lumen-astro', '4.4.0', 'outdated')
        ],
        issues: []
      }
    ]
  }

  assert.deepEqual(unexpectedStackFindings(report), [])
})

test('any other outdated, missing or misconfigured tool fails', () => {
  const lumen = {
    id: 'lumen',
    name: 'Lumen UI',
    status: 'outdated',
    recommended: '6.1.0',
    found: [found('@santi020k/lumen', '6.0.0', 'outdated')],
    issues: []
  }

  const og = {
    id: 'og',
    name: 'OG',
    status: 'outdated',
    found: [found('@santi020k/og', '1.2.2', 'outdated')],
    issues: []
  }
  const tilde = { id: 'tilde', name: 'Tilde', status: 'missing', found: [], issues: [] }

  const setup = {
    id: 'astro-doctor',
    name: 'Astro Doctor',
    status: 'outdated',
    found: [found('@santi020k/lumen-astro', '4.4.0', 'outdated')],
    issues: ['setup missing']
  }

  for (const tool of [lumen, og, tilde, setup]) assert.notDeepEqual(unexpectedStackFindings({ tools: [tool] }), [])
})
