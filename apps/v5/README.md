# Website v5 archive

This app preserves the released v5.3.0 website from commit
`a068e927f18a2ae2c918d0881cf43f9cdb78c7df` (November 16, 2026), the last v5 commit on
`main`. Its public route is `/v5/`; the root application is the current v6 design.

Source content, assets, Spanish routes, package label and layout come from that snapshot.
Unpublished drafts were removed; build-time publication filtering and year-based labels
remain fixed to the snapshot. Archive maintenance removes live comments, Webmentions,
analytics, the sitemap, crawler endpoints (`robots.txt`, `llms.txt`, `security.txt`,
the web manifest), the two legacy redirect stubs and service-worker registration. It isolates browser storage, disables
the WhatsApp intake, scopes locale detection, the search index and the Pagefind bundle to
`/v5/`, and keeps its own history timeline (v1–v4, with v5 as the then-current chapter)
whose archive links leave with a full document load. The English recovery page is
`/v5/404.html`, so its canonical URL and the Spanish language switch point there. The shared archive builder disables
form submissions, scopes local URLs, adds indexing exclusions and supplies exit links.

Use the root workspace catalog and lockfile. Do not reintroduce the historical
lockfile, deprecated framework integrations, or current-site content. Run
`pnpm run build` from the root for assembled output; run
`pnpm --filter @santi020k/website-v5 dev` for isolated development. See
[website history](../../docs/website-history.md) for captures and verification.
