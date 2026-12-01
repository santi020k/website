# Release checklist

One page for the release in flight. The [deployment runbook](deployment.md) explains each step;
evidence from earlier releases lives in [`docs/archive/`](archive/README.md). Record new evidence in the
pull request rather than growing a log here.

## Current release: v6.1.0

`release/v6.1.0` opens from published v6.0.0 (`f028a36f`); the v6.0.0 record is
[v6.0.0 release](archive/v6-release-readiness.md). It publishes the English and Spanish guide
"How I Got My Paraguayan Residency, From Temporary to Permanent" with its cover and social cards,
and sharpens search signals after the v6 launch: Spanish topic, series and Speaking names, titles
without the "· Español" suffix, descriptive topic titles, `CreativeWork`-only case-study data,
pages opted out of Cloudflare email obfuscation, and AA contrast on the home showreel control.
It also carries the v6.0.0 release close-out and the workflow-actions update (Quality setup-pnpm
2.1.0, CodeQL 4.39.5). The minor Changeset requests v6.1.0; the Release workflow generates the
version bump and changelog after integration into `main`.

### Carried forward

- [ ] Fix the Firefox, WebKit and mobile Playwright failures from
  [E2E Matrix run 46190186581](https://github.com/santi020k/website/actions/runs/46190186581),
  accepted as 6.0.1 work.
- [ ] Add the `CLOUDFLARE_DEPLOY_HOOK_URL` repository secret so scheduled publishing can deploy
  due posts (see [deployment](deployment.md#future-dated-content)).
- [ ] Install the Renovate GitHub app for the repository (see
  [dependency security](dependency-security.md)).
- [ ] Before `feature/lumen-6-motion` merges into a release, switch Lumen from the local tarballs
  to the published 6.0.0 (a `lumen6` catalog entry, `minimumReleaseAgeExclude` entries, and no
  `@santi020k/lumen-core@^6.0.0` override), then rerun `pnpm install` and the full gate (see
  [Lumen integration](lumen-integration.md)).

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
- [ ] Merge the **Release** workflow's `chore(release): version website` pull request if one opens,
  then confirm the version tag and GitHub Release point to the merged version commit.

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
