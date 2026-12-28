# Developer guide

Working notes for changing the site: how the pieces fit, the content rules authors rely on, and
the checks that guard a change. The [README](../README.md) covers the quick start; agent rules live
in [AGENTS.md](../AGENTS.md).

## Architecture notes

The [Lumen integration guide](lumen-integration.md) maps the components in use, application-owned
controllers, public styling contracts, and upgrade checks. The current site uses the `lumen7` catalog:
`@santi020k/lumen`, `@santi020k/lumen-astro`, and `@santi020k/lumen-core` 7.0.0 with local
patches for the 7.1 dots and motion controls. The archived
`apps/v5` keeps the `lumen5` catalog (5.3.0); the historical sites and motion studio retain the
default 4.4.0 catalog.
The integration guide records the upstream contracts and any remaining compatibility patch.

Current pages share their components across English and Spanish (`/es/`). English remains the
primary language and translation fallback. The [language maintenance guide](i18n.md) explains
stable message keys, translation coverage, and the authored content that stays in English.

Collection helpers in `src/utils/content.ts` cache published entries during a build and return
an independent array to each caller, so page-specific sorting cannot reorder another page.
Blog slugs must be unique across year folders. The shared post loader rejects duplicate
routes with all conflicting entry IDs; drafts and scheduled posts are excluded in production.
Project frontmatter can curate up to two `relatedWriting` post references; the shared Story pair
section omits drafts, scheduled posts, and missing entries in every environment.
Article and project routes render their collection entry once and pass its typed headings to the
layout, keeping the reading sidebar aligned with the rendered content.
Article microformats keep the local permalink as hidden, non-interactive metadata and scope the
visible author link as its own `h-card`, so author properties do not become article properties.
The current site uses its own posts and project schemas; historical integrations and styles
belong to the preserved `apps/v5` site or to the frozen v1–v4 builds
(`packages/website-history/archives/`), so nothing in `src/` exists only to serve them. Keep
`apps/v5` separate when tracing unused code. New styling follows the [Monochrome style guide](monochrome-style-guide.md)
and existing Lumen contracts, rather than restoring retired utility layers.

Shared styles live in `src/styles/partials/` and load on every page through `global.css`. A
stylesheet that one route needs lives in `src/styles/pages/` and is imported by that page, and
article prose (`src/styles/prose.css`) loads only with the `Post` and `Projects` layouts.

## Content model

- **Blog:** one chronological feed for software, reading, gaming, hobbies, and everyday experiences.
  Posts take their tags from the topic vocabulary in `src/data/blog-topics.json`; each topic
  generates an archive, and personal topics (travel, gaming, hardware) stay first in the filters.
  Add a topic only when at least two posts will use it, and map any tag you retire in
  `retired` so its old URL redirects. A technology gets an archive once two projects use it;
  one project's technology links to that case study. Topics with fewer than three
  entries and technologies with fewer than five stay reachable but out of search indexes.
  Each topic archive links to up to four related topics, ranked by shared published articles
  across all its pages. Counts describe the destination's complete archive, not an intersection.
- **Travel:** Lumen `WorldMap` connects country visit counts with personal notes. Follow the
  [travel editing guide](editorial/travel.md) for data and title-only drafts.
- **Projects:** `relevanceWeight` ranks personal projects across the homepage and portfolio.
  The Projects page groups entries by `purpose`: `developer-tools`, `apps`, and `experiments`,
  preserving relevance within each group and in the archive, and matching structured data to
  the visible order. Every personal project cover is its app icon, generated with
  `pnpm run generate:project-images -- <slug>`; archived rows show the same icon.
  Category links work without JavaScript; drafts remain unpublished.
- **Project destinations:** the shared hero uses Destination brief for the website or repository.
  Named return reuses those names in the closing navigation, with a link back to product previews.
  Set `liveDemoName` when its identity differs from the case-study title. Archived website links
  are identified explicitly. Gallery links appear only when the rendered chapter exists;
  `previews.linkLabel` can name a client preview, such as F.W. Webb. Retain existing destination URLs.
  Optional `closingLinks` add named external resources to Unified return, as Lumen does for its
  playgrounds. Add only supplementary destinations; the website, previews, and repository still
  come from their existing metadata. Keep the closing paragraph focused on the project takeaway.
- **Project focus:** every project supplies two or three `focusAreas` entries with a short
  `label` and `description`. These form the sidebar's Scope ledger; summarize the actual work
  in the case study instead of repeating a generic project-type statement or technology list.
- **Project outcomes:** place one `ProjectOutcomesCard` in the MDX chapter that owns the
  `impactMetrics`, after its introduction. Pass the collection ID as `projectId`; the component
  reads the existing claims. Keep contextual galleries before the card and do not add a sidebar copy.
  Consolidate repeated results into `impactMetrics`; pass a removed section's fragment as the
  card's optional `id` to preserve existing links without repeating its heading or list.
- **Technical highlights:** use `ProjectTechnicalHighlights` for chapter-specific Connected folios.
  Supply the client, existing Markdown heading and fragment, and grouped canonical technology labels.
  Use `{ label: 'React', technology: 'React.js' }` when display copy differs from the index label.
  Links and project counts come from the published collection; missing destinations fail the build.
- **Client chapters:** wrap authored Markdown headings in `ProjectClientMasthead` for Client masthead.
  Separate the client name and subtitle with the component's data attributes; retain the heading's
  full text and punctuation so chapter navigation and existing fragments stay stable.
  The desktop contents rail uses Captioned chapters for `Name: description` headings,
  deriving its two-line labels and named overview links from that same heading text.
- **Opening context:** set `notesLayout: context-lead` and wrap the authored opening heading
  and introduction in `ProjectContextLead`. Its `projectId` supplies the notes label and
  current stage; `headingId` retains the original fragment. This replaces the generic preface.
- **Narrative subsections:** wrap plain Markdown h3 headings in `ProjectSectionHeading`
  for Section cadence. The original heading and fragment remain the navigation source;
  galleries, technical folios, and other composed sections retain their own headings.
- **Closing reflection:** `ProjectSynthesis` uses Synthesis spread to pair existing client
  perspectives with one shared takeaway. Keep the authored Markdown heading in its slot
  so the original closing fragment remains part of chapter navigation.
- **Product previews:** annotated application captures complement project artwork. Follow the
  [preview provenance guide](editorial/project-previews.md) and
  [product accuracy record](editorial/product-accuracy.md) when refreshing claims or images.
- **Search:** the header searches posts and projects; open it with ⌘K or Ctrl+K.
  If the index request stalls for 10 seconds, search offers a retry and preserves the current query.
  Its typed controller is bundled once and keeps a successfully fetched index, even an empty one,
  across same-language page transitions; switching languages reloads the localized index,
  and a failed request retries on the next open.
  Recent searches keep up to five searchable queries, deduplicated case-insensitively, and saved
  history is validated on read and write. Validation, relevance, and history rules live in
  `src/utils/search.ts`. Production builds also create a lazy Pagefind index of current,
  published English and Spanish article and case-study bodies. Body matches fill the remaining slots
  below title/tag matches, keeping at most eight results. The optional module, search, and
  result fetches each time out after five seconds; failures settle without removing primary
  results. Archives, drafts, and untranslated fallback bodies stay outside the translated index. Pagefind is
  absent in `astro dev`, where title/tag search remains usable. Safe response handling lives
  in `src/utils/full-text-search.ts`; `pagefind.yml` defines the indexed scope. Pagefind files
  bypass the service-worker cache and revalidate through HTTP across deployments.
- **Reading metadata:** cards, article headers, and structured data share `src/utils/reading-time.ts`;
  the retired Markdown plugin no longer writes unused frontmatter.
- **Copies on other sites:** set `syndicatedUrl` to link a copy of the article, such as the one on
  Medium. This site stays the canonical page, so point the copy's own canonical link here too. Use
  `canonicalUrl` only when another site is the original: it takes the page out of the sitemap.
- **Original publication credits:** imported articles can set `originalPublication.name`, `url`,
  and `platform` alongside their HTTP(S) `syndicatedUrl`. The shared Publication imprint replaces
  repeated publication boilerplate, preserves both source links, and includes them in print
  Reference notes. Leave this metadata absent when the article has no explicit publisher credit.
- **Content dates:** write frontmatter dates as `2026-09-04` or `4 Sep 2026`; both mean that calendar
  day at UTC midnight in every build timezone. ISO timestamps with `Z` or an offset such as
  `-05:00` keep their exact instant, and zone-less timestamps are read as UTC. Schemas, the sitemap,
  social-card scheduling, and formatted labels share `src/utils/content-date.ts`; other formats and
  nonexistent days such as `2026-02-29` fail validation.
  CI runs quality checks in Bogotá and builds browser-test pages in Tokyo to cover both sides of UTC.
  Content lint accepts LF or CRLF frontmatter and a closing fence at end of file; body text still
  participates in the distinction between title-only drafts and drafts that require artwork.

## Source map

| Path                                                         | Responsibility                                                                                                                                                                                                                                 |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/site.config.ts`                                         | Metadata, navigation, and social links.                                                                                                                                                                                                        |
| `src/content.config.ts` / `src/content/`                     | Schemas, posts, projects, and editorial data.                                                                                                                                                                                                  |
| `src/layouts/`                                               | Page shells.                                                                                                                                                                                                                                   |
| `src/components/{article,project,search,technology,layout}/` | UI for one feature: articles and series, project case studies, site search, technology archives, and the site header and footer.                                                                                                               |
| `src/components/{atoms,molecules,organisms,shared}/`         | Shared UI used across features. New feature-specific components go in a feature folder.                                                                                                                                                        |
| `src/components/pages/`                                      | Sections used by a single page.                                                                                                                                                                                                                |
| `src/loaders/`                                               | Data a page needs, loaded and shaped outside its template so it can be unit-tested.                                                                                                                                                            |
| `src/data/`                                                  | Static data and the ids pages select, such as the résumé's projects.                                                                                                                                                                           |
| `src/config/`                                                | Build-time helpers for `astro.config.ts`, such as sitemap dates.                                                                                                                                                                               |
| `src/styles/global.css` / `src/styles/partials/`             | Shared style boundary, tokens, and styles every page loads.                                                                                                                                                                                    |
| `src/styles/pages/` / `src/styles/prose.css`                 | Route-only styles and article prose, loaded only where they are used.                                                                                                                                                                          |
| `scripts/`                                                   | Assets, content checks, CV generation, sitemap, script policy, and deployment helpers. `scripts/js/utils/frontmatter.mjs` is the one frontmatter reader for scripts and the Astro config.                                                      |
| `markdownlint.config.json`                                   | Markdown rules and file scope, checked through the engine and native file discovery.                                                                                                                                                           |
| `src/**/__tests__/`                                          | Unit tests beside the code they cover.                                                                                                                                                                                                         |
| `tests/<area>/`                                              | Browser tests against the built site, grouped by area: `about`, `accessibility`, `archive`, `article`, `blog`, `home`, `i18n`, `pages`, `project`, `search`, `site`, `technology`. Run one area with `pnpm exec playwright test tests/search`. |
| `docs/`                                                      | Editorial, UI, security, SEO, and deployment guidance.                                                                                                                                                                                         |

## Git hooks

[Quality CLI](https://github.com/santi020k/quality) 5.0.0, the version in `.quality-version`, powers
repository Git hooks. Install it with the checksum-verifying installer, then mount the hooks:

```bash
curl --proto '=https' --tlsv1.2 -fsSL \
  https://raw.githubusercontent.com/santi020k/quality/v5.0.0/install.sh \
  | sh -s -- santi020k/quality v5.0.0
pnpm run hooks:install
```

Quality refuses to run when it is older than `.quality-version` or belongs to another major version,
so upgrade it whenever that file changes. A later release of the same major version runs with a
warning. Workflows install the pinned release with the shared `setup-quality` action from the
Quality repository.

| Hook         | What it runs                                                                                |
| ------------ | ------------------------------------------------------------------------------------------- |
| `pre-commit` | `lint-staged`: Pawl on staged code and Markdown, Tilde on staged Markdown.                  |
| `commit-msg` | `quality commit check`, with the `.commitlintrc.json` rules that Commitprompt also follows. |
| `pre-push`   | Tool and dependency checks plus `pnpm run verify:full` with Lighthouse and Chrome.          |

`pnpm commit` opens Commitprompt, which writes a message that follows the same rules.

Dependency installation remains non-blocking when Quality is absent and prints recovery instructions.
Normal commands use published Lumen packages.

## Verify a change

| Command                  | Evidence                                                                                                                                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run verify:fast`   | Spellcheck, zero-warning lint, Astro Doctor, strict Astro checks, Markdown/content checks, CV consistency, unit tests, and build.                                                                                   |
| `pnpm run check:current` | Strict Astro checks for the current site, then `tsc -p scripts` over the build scripts' JSDoc.                                                                                                                      |
| `pnpm run lint`          | `pawl check` once from the root: Biome lint and format checks with the `.pawl/baseline.json` ratchet (see below).                                                                                                   |
| `pnpm run check:apps`    | Type-check the archive apps and the motion workspace through Turbo. Unchanged apps are cache hits, so this takes seconds after the first run.                                                                       |
| `pnpm run check:stack`   | `quality stack check`: fails when a santi020k tool is outdated, incompatible or deprecated, or its setup is missing. Only the archived apps' Lumen 4.4.0 and 5.3.0 pins are accepted. CI runs it in the impact job. |
| `pnpm run audit`         | Moderate-and-higher dependency vulnerability audit, including development dependencies.                                                                                                                             |
| `pnpm run ci:verify`     | Coverage, production build, Lighthouse assertions, and stable Chromium E2E alongside quality checks.                                                                                                                |
| `pnpm run audit:seo`     | Built-page metadata, canonical, and social-image audit.                                                                                                                                                             |
| `pnpm run audit:pages`   | Every built document: local links/assets within the build directory (including responsive image candidates), fragments through page aliases and redirects, duplicate IDs, and page landmarks.                       |
| `pnpm run lint:astro`    | Astro Doctor over the current site, the v5 archive and the motion workspace. `.astro-doctor-baseline.json` holds the findings that predate it, so only new ones fail.                                               |
| `pnpm run lint:content`  | Frontmatter and editorial quality checks.                                                                                                                                                                           |

`pnpm run lint` covers the current site, the archive apps, and the motion workspace. `pnpm run lint:fix`
runs `pawl fix`; do not run it on Markdown, because Biome 2.6's Markdown formatter rewrites YAML
front matter into invalid lists. The pre-commit hook only checks `.md` and `.mdx` files.

For a focused browser run against an existing build:

```bash
SKIP_BUILD=1 pnpm run test:e2e:ci:stable tests/site/lumen-interactions.spec.ts --retries=0
```

`pnpm run test:e2e:fast` reuses an existing build; browser-test scripts install Chromium when
needed. Chromium tests use `--disable-audio-output`, matching the motion workspace, to
keep the media clock independent of host audio devices. The film tests still verify playback,
seeking, and pause behavior. See the [motion test setup](../apps/motion/README.md).
Run `pnpm run build` first when verifying changed routes. Use `pnpm run lighthouse`
for a quick homepage lab audit. The full Lighthouse configuration also covers a long article
with code examples and the Smith Commerce case study, alongside the main landing pages.
The local Lighthouse run starts a separate foreground preview and waits for its URL
before collecting, so an existing development preview stays available.
Passing checks describe the revision tested; the README badges describe their
workflow runs and do not certify an unpublished release candidate.

## Generated assets and release boundaries

Builds regenerate favicons, fonts, and OG images before Astro renders pages.
OG 1.2.2 writes content-versioned image URLs to `public/og/manifest.json`; page
metadata uses those URLs so changed cards invalidate social preview caches.
[Portable fingerprints](cache-strategy.md#portable-og-fingerprints) keep them stable
when the checkout directory changes.
Explicit custom artwork and unlisted utility-page fallbacks remain supported.
Pawl detects Playwright from the dependencies and turns on Biome's Playwright rules for
`tests/**/*.spec.ts`. After-build scripts
assemble the cross-site sitemap, generate Cloudflare redirects, and audit SEO and local page integrity.

`pnpm run generate:project-images` discovers frontmatter and logos, producing thumbnail,
horizontal, and portrait covers. `src/utils/project-cover.ts` owns fallback selection. The
projects index and technology archives share the editorial gallery.

`pnpm run generate:cv` builds the site and regenerates résumé downloads after UI or dependency
changes. Do not edit generated files by hand.

The next release is consolidated on `release/v6.4.0`. Production publishing follows the reviewed
GitHub workflow from `main`; local validation and integration are separate from remote merge,
Cloudflare deployment, and production smoke checks. See the
[deployment runbook](deployment.md) for releases, protected checks, and rollback.
The [release checklist](release-checklist.md) lists the remaining publication gates.

## Incremental CI

Keep **Quality gate** required. No settings change is needed. The first run establishes
a baseline. On later pushes, Quality checks the same workflow, pull request, head repository,
branch and base commit. It compares each successful ancestor from the past four hours with
the new head. Each browser shard supplies its own evidence. A skipped job supplies no
evidence. An unavailable API, incomplete comparison, changed base or unknown path costs a
fresh run. Add `ci:full` before pushing or dispatch CI manually for a full check.

`quality impact plan --base origin/main` shows the cumulative scope. Static checks and the
dependency audit stay fresh. Ordinary documentation-only pull requests run the shorter
lint, spelling and workflow suite. Release branches keep full static checks. The separate
incremental plan uses the same graph for the build, browser tests and Lighthouse. After a
site change passes, a documentation fix can reuse all three. A Playwright edit runs all shards.
A failed shard retries independently with a new build and can reuse Lighthouse. Each selected
consumer downloads only the current run's artifact. Publication and scheduled jobs stay fresh.

Run the offline integration fixture with the standalone module from the Quality commit
pinned in `build.yml`. Run the remaining commands on a clean release commit with Node 24.

```sh
node scripts/js/incremental-ci.node-test.mjs /path/to/quality/crates/quality-cli/templates/incremental-ci.mjs
quality ci parity
quality release doctor --pr 123
quality ci diagnose --pr 123
out=$(mktemp -d)
result=0
quality release validate --full --repeat 2 --jobs 1 --environment "$(node -p 'process.platform + process.arch + process.version')" \
  --history "$out/history.json" --format json > "$out/validation.json" || result=$?
quality ci flaky --history "$out/history.json" --format json > "$out/flaky.json" || result=1
test "$result" = 0
```

Replace 123 with the release pull request number. Parity compares local pins. The doctor
checks the hosted gates. Repeated validation samples CI contracts and impact selection.
Keep reports outside the checkout and run `pnpm verify:full` for full release coverage.
