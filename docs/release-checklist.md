# Release checklist

One page for the release in flight. The [deployment runbook](deployment.md) explains each step;
evidence from earlier releases lives in [`docs/archive/`](archive/README.md). Record new evidence in the
pull request rather than growing a log here.

## Current release: v6.0.0

`release/v6.0.0` opens the v6 Monochrome design era from published v5.3.0 (`a068e927`).
It replaces the home page, opens `/work/` on a Selected work stage and gallery, and moves
every route to the monochrome palette, Inter typography, the dot-led header, and the night
footer ([style guide](monochrome-style-guide.md)). Visitors need no migration: the URLs v6
retires (merged blog topics and single-project technology pages) answer with 301 redirects. The major Changeset requests v6.0.0; the Release workflow generates the
version bump and changelog after integration into `main`.

### Design-era gates

- [x] Freeze v5 into `apps/v5` from the last v5 commit on `main`, following the v4 preservation
  contract in [website history](website-history.md), and assemble it under `/v5/`.
- [x] Add the v6 chapter and the v5 archive to `/history/` with desktop and mobile captures
  (`pnpm run history:screenshots`), and update the history copy that names v5 as current.
- [x] Recapture the v6 history images (`pnpm run history:screenshots`) once the home page is final,
  and update `tests/archive/website-history.spec.ts` for the monochrome `/history/` markup.
- [x] Regenerate the macOS visual baselines that the new palette, type, and home change:
  `pnpm exec playwright test --update-snapshots` for the home, about, blog, portfolio,
  speaking, technologies, not-found, and Spanish visual specs.
- [x] Update the specs that still expect the removed footer invitation (every route now has
  one footer, and content routes close on `MonoContact`): `tests/site/footer.spec.ts`,
  `tests/site/arrow-exchange.spec.ts`, `tests/i18n/i18n.spec.ts` (`.maker-footer-action`),
  and `tests/blog/series-index-reading-bridge.spec.ts` (`#footer-heading`).
- [x] Social images moved to Inter in the studio style (`scripts/js/render-og-card.mjs`).
  Text is drawn as paths, so the output no longer depends on the machine's fonts.
- [x] Merge `release/v5.4.0` (Quality v2 and archive task caching) into this release. If its
  pull request lands on `main` first, rebase this branch onto `main` before opening the v6 PR.
- [x] Freeze v1–v4 as built archives in `packages/website-history/archives/`
  (`pnpm run history:freeze vN <dist>`), checked against `archives.json` during assembly, and
  remove `apps/v1`–`apps/v4`. v5 still builds from `apps/v5`.
- [x] v5.4.0 never deployed on its own: its CI changes ship inside v6.0.0, and its changelog entry
  stays. Tag `v5.4.0` on the `release/v5.4.0` head (`6eb57b14`) so the entry has a tag; do not
  create a GitHub Release or deployment for it.
  The Release workflow skips a version already tagged on a commit that declares it, so the v6
  squash merge (still 5.4.0 until the Changesets pull request) opens the 6.0.0 version pull request.

### Before the pull request

- [ ] The branch contains `origin/main` (`git merge-base --is-ancestor origin/main HEAD`).
- [ ] `pnpm run ci:verify` passes on the final revision, including static checks,
  coverage, the assembled production build, Lighthouse budgets and stable Chromium.
- [ ] `pnpm run audit` passes at moderate severity and above.
- [ ] Firefox, WebKit and the mobile Playwright projects pass against the same build.
- [x] Changed social cards were regenerated with `pnpm run generate:og` on macOS, and the refreshed
  `.og-cache.json` is committed.
- [x] Résumé PDFs are current (`pnpm run check:cv`); run `pnpm run generate:cv` after UI changes.
- [ ] A fresh independent reviewer has inspected the complete diff against `main`
  and the findings have been addressed before the first push.

### Pull request

- [ ] Push `release/v6.0.0` and open its pull request into `main`.
  The **Quality gate** check covers static checks, the production build, six
  Chromium browser shards and Lighthouse.
- [ ] Run **E2E Matrix (Weekly/Manual)** once for Firefox, WebKit and the mobile projects.
- [ ] Resolve review findings and required checks on the pull request revision.

### Merge and deploy

- [ ] Record the current healthy Cloudflare production deployment ID and its source
  commit before merging, so v5.3.0 (production until v6 deploys) can be rolled back without
  moving published tags.

- [ ] Add the `CLOUDFLARE_DEPLOY_HOOK_URL` repository secret so scheduled publishing can deploy
  due posts (see [deployment](deployment.md)), and install the Renovate GitHub app (see
  [dependency security](dependency-security.md)).
- [ ] Merge once into `main`; Cloudflare Pages deploys it. Follow [reviewed deployment](deployment.md#reviewed-deployment).
- [ ] Merge the **Release** workflow's `chore(release): version website` pull request if one opens,
  then confirm the `v6.0.0` tag and GitHub Release point to the merged version commit.

### After deploy

- [ ] Smoke-check `/`, `/es/`, `/blog/`, an article, `/portfolio/`, a case study, `/projects/`,
  `/travel/`, `/history/`, `/v4/`, `/v5/`, `/offline/`, `/sitemap.xml`, `/feed.xml`, `/es/feed.xml` and
  `/llms.txt`.
- [ ] `curl -sI https://santi020k.com/` shows a `content-security-policy` whose `script-src` has
  hashes and no `'unsafe-inline'`; `curl -sI https://santi020k.com/v4/` shows the source policy
  with `'unsafe-inline'`, and `/v4/` menus and theme toggle still work.
- [ ] Responses carry `Strict-Transport-Security`; pages carry one script-policy meta tag and the
  console shows no Content Security Policy violations while navigating, apart from the router's
  empty `data:` module (see [deployment](deployment.md#deployment-target)).
- [ ] Translated Spanish articles and case studies are self-canonical, indexable, and in the
  sitemap; missing translations remain `noindex`. Verify Spanish social cards and search.
- [ ] Delete the merged release branch and prune retired worktree checkouts.
- [ ] If a smoke check fails, follow [rollback](deployment.md#rollback).
