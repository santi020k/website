# Release checklist

One page for the release in flight. The [deployment runbook](deployment.md) explains each step;
evidence from earlier releases lives in [`docs/archive/`](archive/README.md). Record new evidence in the
pull request rather than growing a log here.

## Current release: v6.4.0

`release/v6.4.0` builds on [v6.3.0](archive/v6.3-release-readiness.md), published on December 24,
2026. It shortens four project names on the site to Quality, Stickers, OG and Auth, in English and
Spanish, and gives Auth a fuller title for search results. Three archived project pages have new
screenshots, and both ESLint config pages say that the packages are archived. The release also
publishes the closing work already merged in [#192](https://github.com/santi020k/website/pull/192):
the v6.3.0 record, corrections to three posts and steadier browser tests.

An earlier branch with the same name was merged in
[#190](https://github.com/santi020k/website/pull/190) and published as v6.3.0. This one is new.

### Carried forward

- [ ] Retire `src/utils/reveal-press.ts` once Lumen stops snapping a reveal to rest when a pointer
  press focuses inside it, and drop the reduced-motion Parallax override in `partials/mono.css`
  once Lumen's Parallax rests without its zoom.
- [ ] Add the `CLOUDFLARE_DEPLOY_HOOK_URL` repository secret so scheduled publishing can deploy
  due posts (see [deployment](deployment.md#future-dated-content)).
- [ ] Install the Renovate GitHub app for the repository (see
  [dependency security](dependency-security.md)).
- [ ] Let Cloudflare serve Chromium's page prefetches. It answers them with 503 and
  `cf-speculation-refused: prefetch refused: not eligible`, while pages carry
  `cf-cache-status: DYNAMIC`, so links on production open without the warm-up they were built for.
- [ ] Restore the position when a reader goes Back to `/about/` on desktop. On v6.3.0 a reader who
  left at 14,972px returned to 11,564px, in Chromium and WebKit alike.
- [ ] Update the Spanish Smith Commerce case study, which is behind its English source.

### Before the pull request

- [ ] The branch contains `origin/main` (`git merge-base --is-ancestor origin/main HEAD`).
- [ ] `pnpm run ci:verify` passes on the final revision, including static checks,
  coverage, the assembled production build, Lighthouse budgets and stable Chromium.
- [ ] `pnpm run audit` passes at moderate severity and above.
- [ ] Firefox, WebKit and the mobile Playwright projects pass against the same build.
- [ ] Changed social cards were regenerated with `pnpm run generate:og` on macOS, and the refreshed
  `.og-cache.json` is committed.
- [ ] Résumé PDFs are current (`pnpm run check:cv`); run `pnpm run generate:cv` after UI changes.
- [ ] A fresh independent reviewer has inspected the complete diff against `main`
  and the findings have been addressed before the first push.

### Pull request

- [ ] Push the release branch and open its pull request into `main`.
  The **Quality gate** check covers static checks, the production build, six
  Chromium browser shards and Lighthouse.
- [ ] Run **E2E Matrix (Weekly/Manual)** once for Firefox, WebKit and the mobile projects.
- [ ] Resolve review findings and required checks on the pull request revision.

### Merge and deploy

- [ ] Record the current healthy Cloudflare production deployment ID and its source
  commit before merging, and name it in [rollback](deployment.md#rollback).
- [ ] Merge once into `main`; Cloudflare Pages deploys it. Follow [reviewed deployment](deployment.md#reviewed-deployment).
- [ ] Merge the **Release** workflow's `release/next` pull request (`quality release pr`) once its
  checks pass, then confirm the version tag and GitHub Release point to the merged version commit.

### After deploy

- [ ] Smoke-check `/`, `/es/`, `/blog/`, an article, `/work/`, `/portfolio/`, a case study,
  `/projects/`, `/travel/`, `/history/`, `/v4/`, `/v5/`, `/offline/`, `/sitemap.xml`, `/feed.xml`,
  `/es/feed.xml` and `/llms.txt`.
- [ ] `curl -sI https://santi020k.com/` shows a `content-security-policy` whose `script-src` has
  hashes and no `'unsafe-inline'`; `curl -sI https://santi020k.com/v4/` shows the source policy
  with `'unsafe-inline'`, and `/v4/` menus and theme toggle still work.
- [ ] Responses carry `Strict-Transport-Security`; pages carry one script-policy meta tag and the
  console shows no Content Security Policy violations while navigating, apart from the router's
  empty `data:` module (see [deployment](deployment.md#deployment-target)).
- [ ] Translated Spanish articles and case studies are self-canonical, indexable, and in the
  sitemap; missing translations remain `noindex`. Verify Spanish social cards and search.
- [ ] If a smoke check fails, follow [rollback](deployment.md#rollback).
- [ ] Move this release's evidence to [`docs/archive/`](archive/README.md), reset this page, delete
  the merged release branch, and prune retired worktree checkouts.
