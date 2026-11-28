# Website v6.0.0 release record

v6.0.0 opened the Monochrome design era. It was published on November 28, 2026. This record closes
the [release checklist](../release-checklist.md) for that release; it describes the commits and
deployments it names, not the current site.

## Scope

`release/v6.0.0` was opened on November 24, 2026 from published v5.3.0 (`a068e927`). It replaced
the home page, opened `/work/` on a Selected work stage and gallery, and moved every route to the
monochrome palette, Inter typography, the dot-led header, and the night footer
([style guide](../monochrome-style-guide.md)). The URLs v6 retired (merged blog topics and
single-project technology pages) answer with 301 redirects, so visitors needed no migration.

`release/v5.4.0` (Quality v2 and archive task caching) was merged into the release. v5.4.0 never
deployed on its own: its pull request (#170) was closed, its changelog entry stays, and tag `v5.4.0`
marks its head `6eb57b14` without a GitHub Release or deployment.

## Design-era gates

- [x] v5 frozen into `apps/v5` and assembled under `/v5/`, following the preservation contract in
      [website history](../website-history.md).
- [x] `/history/` lists v6 as the current chapter and v5 as an archive, with desktop and mobile
      captures, and `tests/archive/website-history.spec.ts` matches the monochrome markup.
- [x] macOS visual baselines regenerated for the home, about, blog, portfolio, speaking,
      technologies, not-found, and Spanish visual specs.
- [x] Footer specs updated for the single footer and `MonoContact` closing.
- [x] Social images moved to Inter in the studio style, with text drawn as paths
      (`scripts/js/render-og-card.mjs`).
- [x] v1–v4 frozen as built archives in `packages/website-history/archives/` and checked against
      `archives.json` during assembly; `apps/v1`–`apps/v4` removed.

## Validation

Recorded in pull request #171 for the release head `3526f85b`:

- `pnpm run ci:verify` passed: static checks, build, audits, and 3212/3212 Chromium tests.
- `pnpm run audit` was clean on `b7302e3b`, with no dependency changes after it.
- Social cards and `.og-cache.json` were regenerated, and the résumé PDFs were current.
- Two independent read-only reviews covered the full diff against `main`, plus a final review of
  the fixes they prompted. Their dispositions are in #171.
- The **Quality gate**, its six Chromium browser shards, Lighthouse, CodeQL, the PR-title check,
  and the Cloudflare Pages preview passed on the pull request.

### Accepted gap: E2E Matrix

**E2E Matrix (Weekly/Manual)** run
[46190186581](https://github.com/santi020k/website/actions/runs/46190186581) on `3526f85b` failed.
Every Firefox and WebKit shard failed, as did most Mobile Chrome and Mobile Safari shards and one
Chromium shard (5/8); the production build and the other Chromium shards passed. Local runs before
the final fixes showed the same failures as a clean pre-merge baseline, mostly Firefox "Page
crashed" during axe scans. The release was accepted with this gap, and the cross-browser failures
are tracked as 6.0.1 work.

## Merge, tag, and deployment

- #171 squash-merged `release/v6.0.0` into `main` as `e550f091` on November 28, 2026.
- #172, the Release workflow's `chore(release): version website` pull request, merged as
  `f028a36f`. Tag `v6.0.0` and its GitHub Release point to `f028a36f`.
- Cloudflare Pages project `private-website` deployed v6 to production as
  `5b839716-09e2-4267-8b11-4354df77bbbb`.
- The rollback target recorded before merging is v5.3.0 (`a068e927`), deployment
  `fbff52c6-6eae-4888-b15f-177c294ccda2`
  (<https://fbff52c6.private-website-5zr.pages.dev>). See [rollback](../deployment.md#rollback).
- The post-deploy smoke checks passed, so no rollback was needed.

## Cleanup

`release/v6.0.0` and `release/v5.4.0` were deleted from GitHub. The merged task branches
(`fix/v6-responsive-polish`, `feature/blog-pawl-and-draft-refresh`, `perf/page-load-speed`) and
their worktree checkouts were retired after confirming each was contained in `3526f85b`.

## Carried forward

- The `CLOUDFLARE_DEPLOY_HOOK_URL` repository secret was still missing, so scheduled publishing
  reports due posts without deploying them ([deployment](../deployment.md#future-dated-content)).
- The Renovate GitHub app showed no sign of being installed: `renovate.json` exists, but Renovate
  had opened no pull requests or Dependency Dashboard issue
  ([dependency security](../dependency-security.md)).
- Firefox, WebKit, and mobile E2E failures from the matrix run above, for 6.0.1.
