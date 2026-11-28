# Lumen 4 article

Prepared on October 6, 2026 from the open [Lumen v4 PR](https://github.com/santi020k/lumen/pull/95),
candidate revision `7a34a7e1fa440c556260ce61e470dde4b349e0c8`, package changelogs, the consumer audit,
and the v3 to v4 migration guide.

- Website source: `src/content/post/2026/lumen-4-from-primitives-to-product-workflows/index.md`.
- Website state: local draft; publication timing is pending. No deployment was performed.
- Medium: [scheduled article](https://medium.com/p/f537feb6bda2/edit), with matching article text and cover.
- Medium state: scheduled for October 20, 2026 at 10:00 a.m. Bogotá time (GMT-5), still unpublished.
  Confirmed in Medium's story list after submitting the schedule. Subscriber notification is enabled.
- Canonical attribution: set the Medium canonical URL to
  `https://santi020k.com/blog/lumen-4-from-primitives-to-product-workflows/` after the website post
  is published. Do not mark it as previously published elsewhere while that URL is unavailable.

Refreshed on November 25, 2026: Lumen 4.0.0 was tagged on October 7, 2026 and Lumen 5.0.0 on
November 7, 2026. Both website copies now state that the described features shipped, point the audit
link at the `v4.0.0` tag, and link the v3 to v4 migration guide. The Medium copy was not rechecked;
align its status wording when the website post is published and its canonical URL is set.
Lumen 2's website draft was retired in the same pass because Lumen 5 superseded it and it had no
external counterpart.

Website validation: `pnpm run verify:fast` passed with Node 24.21.0 and pnpm 11.25.0,
including zero-warning lint, zero type diagnostics, Markdown/content checks, 329 tests, and build.
The sitemap generator skipped two unavailable optional sibling sites;
the SEO audit finished with zero errors and warnings. Local desktop and phone previews
were checked. The draft is excluded from the production article routes.
