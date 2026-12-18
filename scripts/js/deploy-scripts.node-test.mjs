import assert from 'node:assert/strict'
import test from 'node:test'
import { requestPagesDeployment } from './request-pages-deployment.mjs'
import { buildRevision } from './write-release-file.mjs'

const sha = 'a'.repeat(40)

test('the release file names the commit from the build host', () => {
  assert.equal(buildRevision({ CF_PAGES_COMMIT_SHA: sha }), sha)
  assert.equal(buildRevision({ QUALITY_DEPLOY_REVISION: sha, GITHUB_SHA: 'b'.repeat(40) }), sha)
  assert.match(buildRevision({}), /^[0-9a-f]{40}$/u)
  assert.throws(() => buildRevision({ GITHUB_SHA: 'main' }))
})

test('the deploy hook is called only once Cloudflare stops deploying every push', async () => {
  /** @type {string[]} */
  const calls = []

  /** @type {typeof fetch} */
  const request = url => {
    calls.push(String(url))

    return Promise.resolve(new Response(null, { status: 200 }))
  }

  await requestPagesDeployment({ CLOUDFLARE_DEPLOY_HOOK_URL: 'https://hook.example/' }, request)
  assert.deepEqual(calls, [])

  await requestPagesDeployment(
    { CLOUDFLARE_PAGES_GIT_DEPLOYS: 'false', CLOUDFLARE_DEPLOY_HOOK_URL: 'https://hook.example/' },
    request
  )

  assert.deepEqual(calls, ['https://hook.example/'])

  await assert.rejects(requestPagesDeployment({ CLOUDFLARE_PAGES_GIT_DEPLOYS: 'false' }, request))

  await assert.rejects(
    requestPagesDeployment(
      { CLOUDFLARE_PAGES_GIT_DEPLOYS: 'false', CLOUDFLARE_DEPLOY_HOOK_URL: 'https://hook.example/' },
      () => Promise.resolve(new Response(null, { status: 500 }))
    )
  )
})
