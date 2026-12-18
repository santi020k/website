import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const gitEnvironment = (environment = process.env) =>
  Object.fromEntries(Object.entries(environment).filter(([key]) => !key.startsWith('GIT_')))

/** @param {readonly string[]} paths */
export const classifyPaths = paths => {
  if (paths.length > 0 && paths.every(path => path === 'README.md' || /^docs\/.*\.md$/su.test(path)))
    return { mode: 'docs', checks: true, full: false }

  return {
    mode: paths.length > 0 && paths.every(path => /^(?:src|tests|\.changeset)\//u.test(path)) ? 'current' : 'full',
    checks: true,
    full: true
  }
}

/** @param {Record<string, string>} scripts */
export const validationSteps = scripts =>
  Object.entries({
    'verify:quality':
      'pnpm run test:ci && npm-run-all --silent --serial spellcheck lint lint:astro check lint:md lint:content check:cv test test:motion',
    lint: 'pawl check',
    check: 'pnpm run check:current && pnpm run check:apps'
  }).every(([key, value]) => scripts[key] === value)
    ? [
        ['run', 'test:ci'],
        ['run', 'spellcheck'],
        ['run', 'lint'],
        ['run', 'lint:astro'],
        ['exec', 'astro', 'sync'],
        ['run', 'check:current'],
        ['run', 'lint:md'],
        ['run', 'lint:content'],
        ['run', 'check:cv'],
        ['run', 'test'],
        ['run', 'test:motion']
      ]
    : [['run', 'verify:quality']]

/** @param {NodeJS.ProcessEnv} env */
const fullEvent = env =>
  Boolean(env.GITHUB_EVENT_NAME && env.GITHUB_EVENT_NAME !== 'pull_request') ||
  /^(release\/|changeset-release\/)/u.test(env.GITHUB_HEAD_REF ?? '')

/** @param {{cwd: string, base: string, head: string, env: NodeJS.ProcessEnv}} options */
const readPaths = ({ cwd, base, head, env }) => {
  /** @param {string[]} args */
  const git = args =>
    execFileSync('git', args, {
      cwd,
      env: gitEnvironment(env),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    })

  /** @param {string} ref */
  const revision = ref => git(['rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`]).trim()
  const commands = [['diff', '--no-renames', '--name-only', '-z', `${revision(base)}...${revision(head)}`]]

  if (head === 'HEAD')
    commands.push(
      ['diff', '--no-renames', '--name-only', '-z', '--cached'],
      ['diff', '--no-renames', '--name-only', '-z'],
      ['ls-files', '--others', '--exclude-standard', '-z']
    )

  return [...new Set(commands.flatMap(args => git(args).split('\0').filter(Boolean)))]
}

/**
 * @param {{ cwd?: string, base?: string | undefined, head?: string, full?: boolean, env?: NodeJS.ProcessEnv }} [options]
 */
export const planScope = ({ cwd = process.cwd(), base, head = 'HEAD', full = false, env = process.env } = {}) => {
  if (full || !base || fullEvent(env)) return classifyPaths([])

  try {
    return classifyPaths(readPaths({ cwd, base, head, env }))
  } catch {
    return classifyPaths([])
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const plan = planScope({
    base: process.env.CI_BASE_SHA,
    head: process.env.CI_HEAD_SHA || 'HEAD',
    full: process.argv.includes('--full')
  })

  process.stdout.write(`${JSON.stringify(plan)}\n`)

  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `${Object.entries(plan)
        .map(([key, value]) => `${key}=${value}`)
        .join('\n')}\n`
    )
  }
}
