// The deploy step of the `site` target in quality.yml. Cloudflare Pages builds and publishes the
// site. While its Git integration still deploys every push to main (CLOUDFLARE_PAGES_GIT_DEPLOYS is
// not "false"), this step does nothing and Quality's check waits for that deployment. Once automatic
// production deployments are off in Cloudflare and the variable is "false", this step asks the
// deploy hook for a build of main, so only commits that change the site are built.
import { resolve } from 'node:path'

/**
 * @param {NodeJS.ProcessEnv} env
 * @param {typeof fetch} request
 * @returns {Promise<string>} What happened, for the log.
 */
export const requestPagesDeployment = async (env, request = fetch) => {
  if (env.CLOUDFLARE_PAGES_GIT_DEPLOYS !== 'false')
    return "Cloudflare Pages deploys main from its Git integration; Quality's check waits for it."

  const hook = env.CLOUDFLARE_DEPLOY_HOOK_URL

  if (!hook?.startsWith('https://'))
    throw new Error('CLOUDFLARE_DEPLOY_HOOK_URL must be set to the Cloudflare Pages deploy hook for main.')

  const response = await request(hook, { method: 'POST', signal: AbortSignal.timeout(30_000) })

  if (!response.ok) throw new Error(`The Cloudflare Pages deploy hook answered ${response.status}.`)

  return 'Cloudflare Pages is building main.'
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  console.log(await requestPagesDeployment(process.env))
}
