# Browser support

Since v6.0.0 the site supports these browsers and anything newer:

| Engine                 | Minimum | Released       |
| ---------------------- | ------- | -------------- |
| Chrome and Edge        | 117     | September 2023 |
| Firefox                | 129     | August 2024    |
| Safari (macOS and iOS) | 17.5    | May 2024       |

These are the first versions that ship everything the v6 design is built on:
`@starting-style`, registered custom properties (`@property`), `:has()`, container
queries, `color-mix()`, and CSS nesting. They also cover Tailwind CSS v4's own floor
(Safari 16.4, Chrome 111, Firefox 128).

## What this means in the code

- `astro.config.ts` compiles scripts and CSS for these engines (`vite.build.target` and
  `vite.build.cssTarget`), so no syntax is lowered for older browsers.
- Don't add `@supports` fallbacks, polyfills, or feature checks for features every
  engine above supports. Keep the vendor prefixes the floor still needs:
  `-webkit-backdrop-filter` (Safari before 18), `-webkit-mask` (Chrome before 120),
  and `-webkit-line-clamp` (no unprefixed version).
- Features newer than the floor are progressive enhancements behind `@supports` or a
  feature check, and the page must work without them. Today these are scroll-driven
  animations (`animation-timeline`) and `requestIdleCallback`, which Safari lacks.
- The archived eras under `/v1/`–`/v4/` are frozen builds and keep whatever their
  original sources supported.

## Raising the floor

Raise it in a major release. Update the table, `browserTargets` in `astro.config.ts`,
and the prefix list above, then delete the fallbacks and prefixes the new floor makes
unnecessary.
