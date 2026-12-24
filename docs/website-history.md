# Website history

The current website stays at `/`. `/history/` is an indexable timeline of six
visual eras, with authentic desktop and mobile captures and usable archives.

The page follows the v6 studio shape (`docs/monochrome-style-guide.md`,
"Studio pages"). A `MonoStage` opens with the title, the introduction, and an
Explore the versions pill. Its aside is a `StageIndex` of every era, oldest
first, with each month and year and the current era marked, and their home pages
stand in a `StageFan` that ends on the current one. The stage meta
counts the chapters from the data, so the number never needs editing.

The timeline sits on the page sheet under a `MonoHeading`, newest first. Each era
is one ruled row: a drawn rule, the chapter number, the version at title size,
and its `YearMark`. The detail column holds the status (current or preserved
chapter), the title and description, the facts (date, release, address), and
the action. The current era links to the homepage; each archive opens with a
full document load, because archived sites keep their own script policy. The
desktop and mobile captures sit in mono frames, with a version chip on the
desktop capture and the capture size in each caption. Where motion runs, version
numbers rise letter by letter, rules draw, and captures drift. The chapter
anchors and archive links work without JavaScript.

A note on preservation closes the sheet, followed by the shared contact band.

Eras come from `packages/website-history`: `current.json` is the live chapter
and `versions.json` lists every archive. A new era needs no change to
`src/pages/history.astro`. It needs its desktop and mobile captures in
`src/assets/website-history/` (`pnpm run history:screenshots`), Spanish copy for
its title and description in `src/i18n/catalogs/page.ts`, and an update to the
release list in the preservation note (`page.v1AndV2AreCuratedDesign`).

## Preservation contract

The archive labels are curated eras, not retroactive release tags:

| Archive | Snapshot date | Source commit | Selection |
| --- | --- | --- | --- |
| `v1` (frozen) | 2026-04-01 | `9ec27f26c9cc3445d2ae8c0334d086073aa07ab5` | Mature original portfolio before the April home redesign |
| `v2` (frozen) | 2026-05-01 | `088440c28dfcafaf50042421f5ecbd4ffcb75021` | Final stable main snapshot before the v3 visual expansion |
| `v3` (frozen) | 2026-09-25 | `8dd64f95a18878638bfc08d39196718d3e5f1d46` | Final v3.11.0 snapshot before v4 |
| `v4` (frozen) | 2026-10-08 | `2e8171e9e4c8bd7b3229aae9fdf94833a33a86a4` | Published v4.0.0 before the v5 editorial redesign |
| `apps/v5` | 2026-11-16 | `a068e927f18a2ae2c918d0881cf43f9cdb78c7df` | Published v5.3.0, the last v5 commit on `main` before the v6 monochrome redesign |

V6 is the current chapter. V3, V4, V5, and V6 show their release versions; V1 and V2
remain curated era labels. The current metadata date records the design chapter,
not proof of a production deployment.

Design, local content, assets, and stored Medium feed entries are frozen. Since v6.0.0
v1–v4 are frozen as software too: each is stored as its built output, one reproducible
`.tar.zst` per version in `packages/website-history/archives/`, with its file count
and SHA-256 in `archives.json`. Assembly refuses an archive whose digest does not
match. The archives have no package manifest, so dependency updates, lint and type
checks no longer reach them. `apps/v5` still builds on the shared pnpm catalog and
lockfile; its original package version stays in its manifest for the historical footer
label, and it is excluded from Changesets versioning. Do not restore an old lockfile or
deprecated framework integrations to preserve appearance.

The v1–v4 sources were last maintained on the shared pnpm catalog during v6.0.0. They
remain in Git history: the commit before the v6 freeze still has `apps/v1`–`apps/v4`.
To repair an era, restore its app from that commit into a scratch checkout, fix and
build it there, and freeze the new `dist/` with `pnpm run history:freeze vN <dist>`.
Freeze on Linux so file names keep their case (v1 has both `GitHub` and `Github`
technology pages) and images match the production encoder.

Owner-requested withdrawals also remove unpublished drafts and their unused assets
from archive sources.

Archives contain no analytics, service-worker registration, live comments,
Webmention requests, or working newsletter submissions. No newsletter RSS snapshot
was stored for v3, so that page keeps its empty-state behavior instead of showing
present-day issues. v1's Alpine tabs use native keyboard navigation. All versions
use distinct theme, search-history, and package-manager storage keys where relevant
(v5 uses `website-v5-theme`, `website-v5-search-recent`, and `website-v5-package-manager`).
V5 also drops its sitemap, `robots.txt`, `llms.txt`, `security.txt`, and web manifest,
freezes its publication clock at the snapshot date, and leaves the WhatsApp intake inert.
Its locale detection, search index, and Pagefind bundle are scoped to `/v5/`. It keeps
its own frozen timeline (v1–v4, with v5 as the then-current chapter), whose archive
links leave with a full document load.

Keyboard maintenance preserves the original appearance of each era. Mobile
navigation supports Enter and Space activation, Tab and Shift+Tab through the
visible navigation controls, Escape dismissal, and focus restoration. Closing,
reopening, resizing to desktop, and client-side navigation must not leave focus
inside a hidden panel or retain a stale scroll lock. Search owns keyboard focus
while its dialog is open. V2's scrolled header state follows the current page
after navigation. V1's unused post and series
layouts are outside the rendered archive: its routes cover the homepage,
portfolio, technologies, and error page.

Accessibility maintenance also preserves readable project content with enlarged
text. V1 long words, homepage labels, footer text, portfolio tabs, and project card labels wrap
within the available width.
V1 project badges wrap and use valid Tailwind v4 color tokens; v3 project pills, action labels, metadata and prose fit their reading column. Header controls
in v2 and v3 reflow when their enlarged contents no longer fit one row. These
repairs keep each era's content and visual identity rather than applying the
current website's editorial layout to historical pages.

Utility controls follow the same rule. The archive notice uses relative text and
wrapping links in normal document flow, after the skip link and above archived
navigation. It scrolls away with the page and works without JavaScript. It always
links to the current homepage and website history, and adds a current-page link
when an equivalent route exists. Home and utility pages omit that redundant link.
The neutral toolbar separates its archive label, version badge, date, and muted
supporting copy. The current-page link is the primary action, or the homepage when
there is no distinct current route. Secondary links remain quieter. On phones,
three-action notices place the primary link above the secondary links; enlarged
text can stack them further. System colors keep this shared wrapper independent
of each era's palette, with visible focus and at least 44px action targets.
V1's mobile header uses sticky positioning below the notice while retaining its
original content spacing. While its full-screen menu is open, the header returns
to the viewport top so it cannot cover the centered menu links. On archive pages only,
`packages/website-history/archive-banner.js` keeps keyboard focus clear of sticky
navigation after lazy content layout settles. Pointer focus and fixed controls
retain their own behavior. Hidden v2/v3 back-to-top buttons are `inert`;
activating one from the keyboard moves focus to `#main`. The v3 footer directory and
v2 contact rows choose columns from their own container width, and v2's copy-email
button reports success or failure in a polite status message.

## Workspace and build

The current Astro app stays at the root to retain existing content, CV, release,
and deployment paths. The v5 archive app lives in `apps/v5`; v1–v4 are frozen builds in
`packages/website-history/archives/`. The era metadata, the shared Astro setup
(`astro-config.mjs`), and the output transformations live in `packages/website-history`.

- `pnpm install`: install the entire workspace with Node 24 and pnpm 12.
- `pnpm run build`: generate current assets, build the current site and `apps/v5` with
  Turborepo, unpack each frozen era into `dist/vN/`, then assemble one static `dist/`
  deployment. `apps/v5/turbo.json` caches its `dist/`, so a rebuild replays an unchanged era
  in under a second. The cache key covers the app's tracked files, its resolved dependencies,
  `pnpm-workspace.yaml`, `packages/website-history/`, and the variables in the root
  `globalEnv`, plus the runtime, calendar day and archive Git metadata described in
  [the cache contract](cache-strategy.md#archive-task-outputs). The current site always
  rebuilds. Run `node scripts/js/build-sites.mjs --force` to ignore cached archives.
  Assembly checks each frozen archive against the file count and SHA-256 in
  `packages/website-history/archives.json`.
- `pnpm run dev`: develop the current app and timeline.
- `pnpm run preview`: serve the assembled production output. Use this for checking
  archive URL rewriting, notices, disabled forms, and version switching.
- `pnpm run lint` and `pnpm run check`: validate the current site, `apps/v5` and the motion workspace.

`pnpm run lint` runs pawl once from the root, so it covers the current site, the v5 archive and the
motion workspace in one Biome pass. Type checks still run per app. All lint and type checks remain enabled.

- `pnpm run history:freeze vN <dist>`: pack an era's built output into
  `packages/website-history/archives/vN.tar.zst` and record its digest. The era must
  already be in `versions.json`.

To freeze a new era, build its last commit as an archive app: Astro's `/vN/` base and
`archiveConfig` from `packages/website-history/astro-config.mjs`, whose build hook
prefixes historical root-relative navigation, media, CSS URLs, and search indexes.
It marks absolute same-origin links leaving an archive for a full document load,
including the v4 footer wordmark, so another app never inherits its script state.
Assembly adds the top archive notice with full-document links to `/history/`, `/`,
and the current equivalent route when it exists.
The current service worker bypasses all `/vN` namespaces, including assets.

Every archive HTML document has `noindex, follow`. Assembly also adds
`X-Robots-Tag: noindex, follow` to `/vN` and `/vN/*` in Cloudflare `_headers`, covering
non-HTML assets. Archives have no sitemap integration and never enter the current
sitemap. Do not block them in robots.txt: crawlers must read the exclusion signal.
The timeline and current pages retain ordinary canonical URLs and remain indexable.
Content-hashed `/vN/_astro/*` assets receive one-year immutable caching; archive
HTML and stable asset names retain their existing revalidation policy. The archive
audit checks both header policies and the full-document exit markers.

## Captures and verification

After a complete build, start `pnpm run preview --host 127.0.0.1 --port 4321`, then
run `pnpm run history:screenshots`. Set `HISTORY_PREVIEW_URL` for another local port.
The script captures actual rendered homepages at 1440 × 1000 and 390 × 844 in light
mode with reduced motion. Before saving each capture, it requires a successful
page response and the matching version/date archive notice for historical eras.
The current homepage must not contain an archive notice.
It also checks loaded images and hides only the preservation notice for the exhibit.
The resulting WebP files in `src/assets/website-history`
are intentional product assets. Rebuild after updating them. Do not replace them
with fabricated previews.

Changes to archive plumbing require unit coverage of URL, storage, and submission
boundaries, plus `tests/archive/website-history.spec.ts` against combined production output.
`tests/archive/archive-keyboard.spec.ts` covers mobile menu activation, focus order,
interrupted closing animations, desktop resizing, and client navigation.
`tests/archive/legacy-project-reflow.spec.ts` covers project readability and header
controls at normal and doubled text sizes in light and dark themes.
Inspect mobile/desktop and light/dark behavior, keyboard controls, search results,
archive notices, and current-page return links. Run the repository completion gate.

Deployment remains the existing GitHub Actions / Cloudflare static pipeline.
Rollback is a deployment of the previous main commit; archives have no persisted
server data or migrations. Freeze new eras explicitly rather than silently copying
new content into an existing archive.

## Motion studio

The private [website motion studio](../apps/motion/README.md) turns the same era
metadata and authentic captures into a short film. Preview it with
`pnpm --filter @santi020k/website-motion dev`, or build and test it with
`pnpm run test:motion`. It exports three video formats locally and is excluded
from the assembled website deployment. Playback is optional; reduced motion keeps
chapter stills available. The studio README is the source of truth for timing,
render commands, prerequisites, and the visual description.
