# Release checklist

One page for the release in flight. The [deployment runbook](deployment.md) explains each step;
evidence from earlier releases lives in [`docs/archive/`](archive/README.md). Record new evidence in the
pull request rather than growing a log here.

## Current release: v6.2.0

`release/v6.2.0` builds on published v6.1.0 (`4a20e6f2`); the v6.0.0 record is
[v6.0.0 release](archive/v6-release-readiness.md), and v6.1.0's evidence is in its
[release](https://github.com/santi020k/website/pull/175) and
[version](https://github.com/santi020k/website/pull/176) pull requests. It moves the site to
Lumen 6: the neutral monochrome palette replaces the lavender stages, and scroll motion moves from
the GSAP engine to Lumen's reveals, split headings, parallax, odometer year marks, the home marquee
(with its own pause control) and route-motion presets. GSAP loads only for the home stage pin and
the `/about/` chapters rail, and Lenis is gone. It also tells the full story behind each role on
`/work/` and the résumé in English and Spanish, refreshes Lumen's project artwork with its Open
light identity, and moves `cross-spawn` and `minimatch` past their advisories. Two minor
Changesets and one patch request v6.2.0; the Release workflow generates the version bump and
changelog after integration into `main`.

### Carried forward

- [ ] Fix the Firefox, WebKit and mobile Playwright failures from
  [E2E Matrix run 46190186581](https://github.com/santi020k/website/actions/runs/46190186581),
  accepted as 6.0.1 work.
- [ ] Retire `src/utils/reveal-press.ts` once Lumen stops snapping a reveal to rest when a pointer
  press focuses inside it, and drop the reduced-motion Parallax override in `partials/mono.css`
  once Lumen's Parallax rests without its zoom.
- [ ] Update the 18 Spanish project translations that `pnpm run lint:content` reports as behind
  their English source.
- [ ] Repair the **Lumen Astro candidate** workflow. Its install step expects one
  `@santi020k/lumen-astro` catalog entry, but `pnpm-workspace.yaml` now has three (the default
  catalog for the archives, `lumen5` for `apps/v5` and `lumen6` for the current site), and its
  global overrides and single-version check would also pull `apps/v5` onto the candidate. Scope
  the candidate to the `lumen6` catalog and the root package.
- [ ] Add the `CLOUDFLARE_DEPLOY_HOOK_URL` repository secret so scheduled publishing can deploy
  due posts (see [deployment](deployment.md#future-dated-content)).
- [ ] Install the Renovate GitHub app for the repository (see
  [dependency security](dependency-security.md)).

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
