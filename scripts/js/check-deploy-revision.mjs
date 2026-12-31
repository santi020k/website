// Guards the Deploy workflow against stale runs. A run started for an older push to main, or a rerun
// of one after main moved, would otherwise ask Cloudflare Pages for a build (which builds the current
// main, not this commit) and then wait 30 minutes for release.json to name a commit that will never
// be published again. This reads the current head of main from the GitHub API and writes
// `current=true` only when it is the commit of this run. A newer run plans and deploys the newer head.
// Any failure to read main stops the deployment instead of deploying blind.
import { appendFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const commitSha = /^[0-9a-f]{40}$/u

/**
 * @typedef {{ current: boolean, sha: string, head: string }} RevisionCheck
 */

/**
 * @param {NodeJS.ProcessEnv} env
 * @param {typeof fetch} request
 * @returns {Promise<RevisionCheck>}
 */
export const checkDeployRevision = async (env, request = fetch) => {
  const sha = env.GITHUB_SHA ?? ''

  if (!commitSha.test(sha)) throw new Error(`GITHUB_SHA must be a full commit SHA, got "${sha}".`)

  const repository = env.GITHUB_REPOSITORY ?? ''

  if (!/^[\w.-]+\/[\w.-]+$/u.test(repository)) throw new Error('GITHUB_REPOSITORY must name owner/repository.')

  if (!env.GH_TOKEN) throw new Error('GH_TOKEN must be set to read the head of main.')

  const api = env.GITHUB_API_URL ?? 'https://api.github.com'

  const response = await request(`${api}/repos/${repository}/git/ref/heads/main`, {
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${env.GH_TOKEN}`,
      'x-github-api-version': '2022-11-28'
    },
    signal: AbortSignal.timeout(30_000)
  })

  if (!response.ok) throw new Error(`GitHub answered ${response.status} for the head of main.`)

  /** @type {unknown} */
  const body = await response.json()
  const head = readHead(body)

  if (!head) throw new Error('GitHub did not return a commit SHA for the head of main.')

  return { current: head === sha, sha, head }
}

/**
 * @param {unknown} body
 * @returns {string | undefined}
 */
const readHead = body => {
  if (typeof body !== 'object' || body === null || !('object' in body)) return

  const target = body.object

  if (typeof target !== 'object' || target === null || !('sha' in target)) return

  return typeof target.sha === 'string' && commitSha.test(target.sha) ? target.sha : undefined
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const { current, sha, head } = await checkDeployRevision(process.env)

  if (current) console.log(`main is still at ${sha}.`)
  else console.log(`::notice::Skipping outdated revision ${sha}. The current main revision is ${head}.`)

  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `current=${current}\n`)
}
