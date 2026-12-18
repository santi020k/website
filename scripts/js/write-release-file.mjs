// Writes dist/release.json with the commit the build came from. After a deployment, `quality deploy`
// reads https://santi020k.com/release.json and waits until its revision is the deployed commit,
// because an older build also answers every page. It runs after Turbo and archive assembly, so a
// restored cache can never carry an older commit.
import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

/**
 * Cloudflare Pages, GitHub Actions and Quality name the commit in their own variables. A local
 * build falls back to Git.
 * @param {NodeJS.ProcessEnv} env
 * @returns {string}
 */
export const buildRevision = env => {
  const named = env.QUALITY_DEPLOY_REVISION || env.CF_PAGES_COMMIT_SHA || env.GITHUB_SHA

  const revision =
    named || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })

  const trimmed = revision.trim()

  if (!/^[0-9a-f]{40}$/u.test(trimmed))
    throw new Error(`Expected a full commit SHA for release.json, got "${trimmed}".`)

  return trimmed
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const revision = buildRevision(process.env)
  const target = resolve(import.meta.dirname, '../../dist/release.json')

  await writeFile(target, `${JSON.stringify({ revision })}\n`)
  console.log(`Release file: dist/release.json names ${revision}.`)
}
