# Upstream package improvements

These findings came from integrating `@santi020k/og` 1.0.0 and Quality CLI 0.3.1 into the
`santi020k.com` production image pipeline. They are upstream opportunities, not local blockers. Each item is written to be filed as one
issue in the package's repository.

## `@santi020k/og`

- Make preset typography actually render. `loadPresetFont()` embeds the font as an `@font-face`
  data URL in the SVG `<style>`, but Sharp's librsvg (rsvg 2.63.2 in Sharp 0.35.5) ignores
  `@font-face`: a card set in an uninstalled family with an embedded face renders byte-identical to
  one that names a family that does not exist. Preset text therefore falls back to the machine's
  default sans (Helvetica on macOS, whatever fontconfig picks on Linux), `typography.file` has no
  visible effect, and the same card differs between machines, which is why this site's release
  checklist pinned generation to macOS. Either draw the text as paths (`fontkit` is already a
  dependency: lay out with `font.layout()` and emit glyph outlines) or render the preset SVG with
  Resvg and pass the font through `font.fontBuffers` with `loadSystemFonts: false`. A regression
  test can render one card with two different fonts and assert the bytes differ. The v6 site cards
  avoid the issue with a Satori renderer (`scripts/js/render-og-card.mjs`).
- Track a local `preset.brand.logo` as a cache source automatically. `definePresetConfig()` already
  adds `preset.typography.file`, but a changed local logo does not currently invalidate cards unless
  every consumer also lists it in `cache.sources`.
- Normalize or reject local embedded formats that the SVG renderer cannot decode. In this setup,
  WebP logo and cover data URLs produced valid cards with empty visual panels; converting the same
  sources to PNG data URLs before preset rendering made them visible. A preset-level normalization
  step would keep this workaround out of consumer configs.
- Validate `definePageMetadata()` values at runtime, or expose an opt-in validating companion. A
  JavaScript config can currently pass display labels such as `"Homepage"` as the Open Graph type;
  the valid contract is `website`, `profile`, or `article`, and the identity helper cannot catch it.
- Let `paginateArchive()` and `groupArchive()` derive route-manifest `title`, `description`, and
  `alt` fields from preset card data. Their current route descriptors contain only `pathname`, so
  consumers need a second enrichment pass to produce a complete public manifest.
- Decouple content variants from fallback artwork, or add an explicit `decoration: false` /
  `fallbackVisual: false` option. Today `article`, `docs`, and `product` always reserve a narrow
  visual layout and render a generic illustration when no image exists; consumers must switch to
  `simple` or return an undocumented empty string even when the semantic variant still applies.
- Support additive decoration layers before and after the built-in cover visual. The current
  `preset.decoration()` callback replaces the complete visual slot, so a consumer cannot apply the
  same ambient treatment across image-free and cover-backed cards without rebuilding the package's
  private image markup.
- Pass documented visual-slot bounds and small SVG composition helpers to `preset.decoration()`.
  The slot is powerful, but consumers currently need to infer its coordinates from the built-in
  preset implementation to align meaningful custom artwork reliably.
- Refine `santi-og migrate --report` so it recognizes existing `createCards()` usage. The current
  report recommends moving a large catalog through `createCards()` even when the config already
  does so for its static catalog.

## `@santi020k/lumen-astro`

- Stop forwarding `aria-hidden` into `Icon` from inside Lumen. `Icon` already derives
  `aria-hidden="true"` whenever no `label` is given, but `ButtonLink` (the `showArrow` chevron) and
  `ThemeToggle` (the sun and moon glyphs) still pass `aria-hidden="true"` explicitly, so the
  rendered `<span class="ui-icon">` carries the attribute twice. Consumers cannot fix this — it is
  emitted by the library — and it costs every page an HTML validity error.
- Ship the component stylesheet in slices, or document a supported subset entry point.
  `@santi020k/lumen/styles.css` is a single precompiled ~170 KiB file, so Tailwind cannot tree-shake
  it and every consumer pays for components it never renders (this site ships `ui-phone-input`
  rules without a phone input anywhere). `styles/critical.css` helps, but there is no documented
  way to opt into "critical plus the components I actually import".

- Load the phone input only where a phone input exists. The site renders no `PhoneInput`, yet the
  build emits `phone-input.*.js` (304 KB) and `phone-formatting.*.js` (214 KB): 518 KB of the
  802 KB of JavaScript in `dist/_astro`. `UIPrimitives` imports them on demand, so no page pays
  for them, but every consumer deploys and caches the metadata tables. A separate entry point
  (for example `@santi020k/lumen-astro/phone`) would let the bundler leave them out.
- Simplify the `WorldMap` geometry or ship a lower-detail variant. `/travel/` is 371 KB of HTML,
  286 KB of it the inline map paths; it is the page with the slowest first paint.
- Offer a sprite mode in `Icon`. Each inline icon costs about 270 bytes and three elements. The
  site already shares one arrow symbol through `<use>` (`src/utils/arrow-sprite.ts`), which could
  be a library feature: one `<symbol>` per icon name per page, referenced by every instance.

## `@santi020k/lumen-core`

- Bring the `santi020k-light` state colors to AA. `--success: 134 61% 41%` reads 2.9:1 and
  `--warning: 36 85% 41%` 3.2:1 on the theme's own canvas (`257 64% 98%`), so any small success or
  warning text fails WCAG 1.4.3. This site overrides them in `src/styles/partials/tokens.css` with
  `134 61% 29%` and `36 85% 31%`, the lightest values that pass 4.5:1 on canvas, surface, and
  surface-muted. Adopting those (or equivalent) upstream would let the override go. The dark
  theme's state colors already pass.

## `@santi020k/theme`

- Limit the `typography.css` Montserrat faces with `unicode-range`. Both faces cover every
  character, so a page that uses one glyph Montserrat lacks (the v6 home marquee's ✦, U+2726)
  downloads the full 200 KB normal face and still renders the glyph from a system font. The site
  dropped the import and declares scoped faces in `src/styles/partials/base.css`; shipping Latin and
  extended subsets with ranges, as that file does, would let consumers import the package again.

## Quality CLI

- Add a first-class `santi-og` adapter that can run `check` before a build and parse `audit` output
  after a build. A generic task runs the commands today, but cannot surface image path, staleness,
  dimensions, or metadata findings as structured Quality diagnostics.
- Support task dependencies or phases for work before, during, and after a build. This would let
  the OG check share generated state with the repository build without duplicating work or hiding
  the relationship inside one package script.
- Add artifact-aware changed checks. A source change to a font, logo, renderer, or content cover
  should be able to select the affected generated images through the OG manifest and cache graph
  rather than treating the generator as an opaque repository-wide task.
- Avoid parsing routine progress output such as Astro's timestamped `[content]` and `[types]` lines
  as generic warnings. Project tasks that exit successfully can currently fail the Quality gate
  because ordinary framework status lines look diagnostic-like to the generic parser.
