// The deploy step of the `site` target in quality.yml. Cloudflare Pages builds and publishes the
// site. While its Git integration still deploys every push to main (CLOUDFLARE_PAGES_GIT_DEPLOYS is
// not "false"), this step does nothing and Quality's check waits for that deployment. Once automatic
// production deployments are off in Cloudflare and the variable is "false", this step asks the
// deploy hook for a build of main, so only commits that change the site are built.
//
// When the hook is called, the step appends when it asked and how long Cloudflare took to accept to
// $GITHUB_ENV, so the Deploy workflow's timing report can separate the provider request from the
// wait for the public site (scripts/js/report-deployment-timing.mjs).
import { appendFile } from 'node:fs/promises'
import { resolve } from 'node:path'

/**
 * @typedef {{ requestedAt: number, requestMs: number }} RequestTiming
 * @typedef {{ message: string, timing?: RequestTiming }} RequestResult
 */

/**
 * @param {NodeJS.ProcessEnv} env
 * @param {typeof fetch} request
 * @param {() => number} now
 * @returns {Promise<RequestResult>} What happened, for the log, and the request timing.
 */
export const requestPagesDeployment = async (env, request = fetch, now = Date.now) => {
  if (env.CLOUDFLARE_PAGES_GIT_DEPLOYS !== 'false')
    return { message: "Cloudflare Pages deploys main from its Git integration; Quality's check waits for it." }

  const hook = env.CLOUDFLARE_DEPLOY_HOOK_URL

  if (!hook?.startsWith('https://'))
    throw new Error('CLOUDFLARE_DEPLOY_HOOK_URL must be set to the Cloudflare Pages deploy hook for main.')

  const requestedAt = now()
  const response = await request(hook, { method: 'POST', signal: AbortSignal.timeout(30_000) })
  const requestMs = now() - requestedAt

  if (!response.ok)
    throw new Error(`The Cloudflare Pages deploy hook answered ${response.status} after ${requestMs} ms.`)

  return {
    message: `Cloudflare Pages accepted the build of main in ${requestMs} ms.`,
    timing: { requestedAt, requestMs }
  }
}

/**
 * The lines for $GITHUB_ENV that hand the request timing to later workflow steps.
 * @param {RequestTiming} timing
 * @returns {string}
 */
export const timingEnvLines = ({ requestedAt, requestMs }) =>
  `PAGES_DEPLOY_REQUESTED_AT=${requestedAt}\nPAGES_DEPLOY_REQUEST_MS=${requestMs}\n`

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const { message, timing } = await requestPagesDeployment(process.env)

  console.log(message)

  if (timing && process.env.GITHUB_ENV) await appendFile(process.env.GITHUB_ENV, timingEnvLines(timing))
}
