# Release checklist

One page for the release in flight. The [deployment runbook](deployment.md) explains each step;
evidence from earlier releases lives in [`docs/archive/`](archive/README.md). Record new evidence in the
pull request rather than growing a log here.

## Current release: v6.3.0

`release/v6.3.0` builds on [v6.2.0](archive/v6.2-release-readiness.md). It includes the reading,
navigation and browser fixes from [#180](https://github.com/santi020k/website/pull/180) and
the Pawl announcement and Snake archive already on `main`. It brings the Parallel identity,
new bilingual articles and projects, a community collection and responsive layouts to the site.
Keep the [Changesets version PR](https://github.com/santi020k/website/pull/183) open until
the release branch lands and the version PR includes the full set of changes.

### Carried forward

- [ ] Retire `src/utils/reveal-press.ts` once Lumen stops snapping a reveal to rest when a pointer
  press focuses inside it, and drop the reduced-motion Parallax override in `partials/mono.css`
  once Lumen's Parallax rests without its zoom.
- [ ] Add the `CLOUDFLARE_DEPLOY_HOOK_URL` repository secret so scheduled publishing can deploy
  due posts (see [deployment](deployment.md#future-dated-content)).
- [ ] Install the Renovate GitHub app for the repository (see
  [dependency security](dependency-security.md)).

- [ ] Hold `feat/commitprompt-project` until Commitprompt 2 is released; do not include it in v6.4.0.
- [ ] When Commitprompt 2 is live, capture its docs home as `commitprompt-home.webp` and the phone
  view as `commitprompt-phone.webp` (see [site screenshots](../src/assets/screens/README.md)), add
  both to `src/data/project-detail-cover.ts`, and render the product films again for its new icon.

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
