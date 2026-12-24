# Cache Strategy

## Goals

- Keep static assets immutable and aggressively cached.
- Keep feeds and sitemaps fresh enough for crawlers.
- Let a browser reuse an HTML page for five minutes, and the CDN serve it stale while it revalidates.

## Route Policy

- `/_astro/*` (hashed assets) and `/og/*.webp`: `max-age=31536000, immutable`
- `/v1/_astro/*` through `/v5/_astro/*`: the same immutable policy for hashed archive assets
- `/fonts/*` (stable filenames): `max-age=0, must-revalidate`; CORS remains enabled for Giscus
- `/feed.xml`, `/feed.json`, `/search-index.json`, and `/sitemap*.xml`: browser revalidation,
  CDN `s-maxage=3600, stale-while-revalidate=86400`
- `/`, trailing-slash pages (`/*/`), and `/*.html`: browser `max-age=300, must-revalidate`,
  CDN `s-maxage=3600, stale-while-revalidate=86400`. The header prefetches the primary pages, and
  production HTML carries no `ETag`, so with `max-age=0` a click downloaded a prefetched page a
  second time. A returning visitor can see a page up to five minutes old after a deployment
- `/pdf/cv.pdf`, `/pdf/cv-full.pdf`, `/og/manifest.json`, and `/sw.js`: browser revalidation

`public/_headers` owns current-site deployment cache policy. Archive assembly appends the
rules from `archiveHeaderRules` in `packages/website-history/finalize-archive.mjs`.
Static Astro endpoints cannot carry their runtime
response headers into emitted files. Explicit root and trailing-slash patterns cover public page
URLs without applying HTML cache policy to hashed assets. Cloudflare combines headers from every
matching rule, so avoid overlapping Cache-Control values. See the
[Cloudflare header contract](https://developers.cloudflare.com/pages/configuration/headers/).
Verify actual response headers after deployment; local Astro preview does not emulate these rules.

Article JSON-LD, Open Graph, and Twitter metadata share the manifest's content-versioned
image URL. Keep the `?v=` fingerprint when referencing generated artwork: `/og/` is
immutable, so an unversioned URL can retain an older image after the content changes.

Technology archives resolve artwork from the canonical technology route in the manifest,
including paginated pages. Display labels can vary in case across projects and sort orders;
they must not determine the generated filename or replace its content fingerprint.

## Service worker

The service worker uses network-first for document navigations and for every
page route — any same-origin GET whose path is `/` or ends in `/`, matching
the trailing-slash convention for internal links. This also covers the Astro
ClientRouter, which fetches route HTML through a plain `fetch()` (mode
`"cors"`, not `"navigate"`) to diff and swap the document in place; without
this, an in-page transition could silently swap in a stale cached page. PDF, JSON, XML, and web manifest requests also use network-first, so a cached
resume or search index cannot hide an online update. Other eligible same-origin GET requests
use stale-while-revalidate, except content-hashed `/_astro/` assets, which use cache-first.
An existing hashed response is reused without a fetch, cache rewrite, or eviction scan; a new
URL is fetched and cached independently. Requests with a `Range` header
bypass the worker entirely, including partial downloads of the resume PDFs.
The Cache API cannot store partial responses or produce the requested byte
range from a cached full file.

Static page routes (`/`, trailing-slash paths, and `.html` document navigations) render the same
bytes for every query string; `?q=` and campaign tags only select client-side UI. The worker
fetches the original URL unchanged but stores and reads the response under the query-free URL, so
`/?q=term` and `/?utm_source=…` share one cached copy for the same `Vary` values and search terms
never become cache keys.
The cached network response can still retain its original URL, including the query; this is cache
deduplication, not removal of search terms from browser storage. The cache key keeps the request headers for `Vary` matching. JSON, feeds, PDFs, the
web manifest, and assets keep their exact query in the cache key because it can select different
bytes.

If the network fails or takes eight seconds to return response headers, a page
request falls back to its cached copy, then to the cached `/offline/` document. A cache miss or write
failure never blocks the response — cache storage is treated as an optional
optimization. At the header deadline, the worker keeps waiting for the network only when neither the
requested resource nor, for pages, the offline document is cached. The original request continues in the background and refreshes the cache if it
succeeds after a cached response has been served. The deadline ends when response headers arrive;
it does not interrupt a streaming body or a large download. Network responses stream immediately;
`waitUntil` keeps background cache writes
and trimming alive without holding the response. Non-page resources fall back only to their own cached response; an offline HTML
page is never substituted for JSON, feed, or PDF bytes. Every navigation is network-first, but only
page-like paths (a trailing slash, a last segment without a file extension, `.html`, or a
`/technologies/` alias such as `/technologies/Nest.js`, except JSON, feed, PDF, or manifest files)
use `/offline/`. Dotted technology aliases read only their exact cached copy before `/offline/`,
never a slash alias. A file opened in a tab, such as `/robots.txt`, `/favicon.svg`, or an `/_astro/`
image, falls back only to its exact cached response, then a network error; at the header deadline it
keeps waiting when uncached.

For an HTTP 5xx page response, the worker serves the matching cached document when available,
including the same slash alias described below. Without that document, it returns the original
server response; it never substitutes the offline shell for a resolved server error. HTTP 4xx
responses, including fresh 404 pages, and non-page downloads or data retain their network responses.

Only successful, non-redirected responses
are stored: browsers reject a cached followed redirect for a navigation, so caching one would turn
an offline visit to that URL into a network error instead of the offline document.
Firefox can stall when the worker delivers an already-followed redirect for a page fetch.
On Firefox, the worker returns the final same-origin URL as a redirect for the browser to
follow directly. Native navigations, cross-origin destinations, and other browsers keep their
original responses.

Internal links end in `/`, but a typed or externally shared `/about` still arrives as a document
navigation to the bare path. During recovery (network failure, HTTP 5xx, or the header
deadline), a navigation to a path with no file extension or trailing slash first reads its exact
cache key, then the query-free `/about/` page with the original request headers for `Vary`
matching. Network failure or the header deadline can then use `/offline/`; HTTP 5xx keeps the
original error response when both document keys miss. The cached document is returned directly, so
the address bar keeps the original path and query; the worker does not synthesize a redirect, which on a slow
connection would wait on another network request. Successful online behavior is unchanged: the original
request goes to the network as before, and a redirected response is still never stored. Ordinary
`fetch()` requests, paths with a file extension (including `.html`, PDFs, data, and assets),
`Range` requests, historical apps, and APIs never use this alias.

The `v5-cache-v1-<fingerprint>` namespace identifies the current recovery shell.
The [build generator](../scripts/js/generate-offline-worker.mjs) creates `dist/sw.js` from the source worker, adding the
current site's bundled JavaScript, CSS, and interface font to the install list.
This includes shared and dynamically imported code without parsing minified
modules or relying on the browser's HTTP cache. Images, source maps, unused lazy phone-input and
phone-flag chunks, and historical app assets are excluded. So are the fonts the home and offline pages
never draw: Lumen's own Inter, the Inter italic, and Montserrat. The worker caches those the first time
a page asks for them. The current list is about 1.6 MB before compression;
installation runs after page load and can reuse HTTP-cached responses.

The fingerprint covers those files, the home and offline documents, and the
worker template, so a changed build installs a new shell even when the handwritten
worker is unchanged. An incomplete asset download prevents activation of the new
worker, preserving the previous worker. The generator fails above 200 code/font
assets to reserve runtime cache capacity instead of silently losing shell assets.
Successful writes trim the oldest entries above 256 responses while retaining
the complete install-time shell, including its scripts, styles, and fonts.
Activation removes previous site cache namespaces and preserves unrelated application storage.

## Build cache

Generated OG images in `public/og` and their `.og-cache.json` manifest are tracked,
so CI builds use the checked-out copies and the generator validates each output
against that manifest. GitHub Actions does not cache them: restoring a cache,
including a fallback match, would overwrite a pull request's committed images or
manifest with older ones. Actions still caches Astro image transformations and
the Playwright browser.

OG cleanup only removes outputs recorded in its previous cache. An obsolete image
absent from that cache can survive regeneration and still be copied from `public/og`
into the production build. `src/utils/__tests__/og-draft-assets.test.ts` checks draft
post and project image paths independently of the cache and manifest, and verifies
that published project images and their aliases remain available. This guard covers
those entries' own images, not archive or utility-page outputs.

After previewing drafts with `OG_INCLUDE_DRAFTS=1`, regenerate without that flag.
Remove an obsolete draft image explicitly if it is absent from `.og-cache.json`;
do not delete every unlisted image, since custom artwork and utility fallbacks are valid.

### Runtime identity for task caches

Every CI job that persists Turbo outputs exports `QUALITY_TASK_RUNTIME` after
setup using the resolved Node and pnpm versions, OS and architecture. Turbo hashes
this value for all tasks, including static lint and type checks. A broad cache
restore therefore cannot reuse a success produced by a different runtime patch.
Local runs without the variable have a separate task identity. Regression checks
exercise actual Turbo hashes and execute each cached job's runtime export step.

### Archive task outputs

CI and the weekly browser matrix persist `.turbo/cache` between runs. The canonical
`pnpm run build` prepares the archive cache identity before invoking Turbo. Turbo
still checks source files, resolved dependencies and declared environment inputs;
the restored Actions cache is only a collection of candidate task outputs.

The identity also includes the exact Node runtime, OS, architecture, timezone,
calendar day and the `apps/v5` Git history its résumé metadata reads. Missing or
shallow Git history forces execution with a unique identity, so those outputs cannot
become a later verified cache hit. Use a full-history checkout in CI.

`apps/v5` owns its `dist/`. v1–v4 never build: they are frozen builds in
`packages/website-history/archives/`, verified against `archives.json` and unpacked
during assembly (see [website history](website-history.md)). The current site remains
uncached, and assembly runs only after the app builds finish; it copies v5 and unpacks
v1–v4 into root `dist/` and applies current navigation/header rules there. Tracked OG
assets are never restored from this cache. Use `node scripts/js/build-sites.mjs --force`
to rebuild the apps without reuse; run `pnpm run build` afterward for complete assembly
and audits.
Direct `turbo run build:site` bypasses context preparation and is not the supported
cached build entry point. Cloudflare deployment and its production inputs are unchanged.

### Portable OG fingerprints

The pinned `@santi020k/og@1.2.2` dependency hashes source identities relative to the configured
project root; the published release carries the fix the website previously applied as a local patch. The generator still reads and hashes every
source file and verifies output digests. The website also stores image references in card data
relative to that root; renderer paths and the `collectSpecs` helper still resolve actual local files.

Moving a checkout with its cache and generated images preserves all fingerprints, manifest URLs,
and cache hits. Inputs outside the project keep their absolute identity. The new fingerprint format
requires one regeneration of older cache metadata; subsequent moves do not regenerate cards.

The source fix and regression coverage live in the OG repository. The installed-package regression
test copies a cache between temporary roots and verifies hits, stable public URLs, changed sources,
and corrupted outputs; run it with `pnpm run test` and `pnpm run check:og` after every OG upgrade.

## Why this split

- Static hashed assets should never be re-downloaded unless URLs change. The global
  stylesheet is emitted under `/_astro/` (`build.inlineStylesheets: 'auto'`) rather than
  inlined into every document, so one cached copy serves the whole site instead of
  ~420 KiB riding along inside each of the ~440 pages and every prefetched document.
- Feed/sitemap updates need to propagate quickly for SEO freshness.
- HTML can be served stale briefly while the CDN refreshes in background.

## Quality impact rollout

`.quality-version` pins the Quality CLI, which reads pawl 1's JSON report through the `pawl` task in
`quality.yml`. Workflows install that release with Quality's shared `setup-quality` action. Every
shared Quality action and workflow is pinned to the commit of the same release. Quality verifies only
impact plans it made, so regenerate stored plans after changing the pin. `quality-impact.json` describes the
current site, historical sites, motion studio, assembled build, browser checks,
Lighthouse, documentation and fresh dependency audit. Shared or unknown paths select the
full graph. Build consumers follow their prerequisites. Quality plans commands;
it does not execute them or deploy this site.

CI saves a plan bound to the checked-out commit in a separate parallel shadow
job. Release branches and manual runs request the full graph. This job must pass
the final gate, but the plan does not replace the established checks. Regression
fixtures cover source changes, dependency propagation, renames, deletions,
lockfile changes, unknown paths and missing Git baselines. Compare shadow plans with
full runs before qualifying further selective execution.

Rollback: revert the archive cache and workflow changes, or force Turbo tasks with
`node scripts/js/build-sites.mjs --force` to rebuild every site.
Keep the normal assembly and audits through `pnpm run build` afterward.
Cloudflare Pages continues its existing Git-triggered production build. CI
artifacts are reused for browser/Lighthouse validation; production artifact
promotion requires a separately reviewed provider configuration change.
