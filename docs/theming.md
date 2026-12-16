# Theming: Lumen santi020k appearance

The current website uses Lumen 6's named `santi020k-light` and `santi020k-dark`
appearances. The selective `@santi020k/lumen-astro/styles/themes/santi020k.css` import
loads this palette and its editorial component styling alongside `styles/foundation.css`. Lumen generates the colors from the shared
`@santi020k/theme/site.css` source; do not import a second color palette over it.

`src/styles/global.css` loads the adapter's `tailwind.css` bridge. The Theme package still owns
brand assets, syntax highlighting, and product URLs. The site declares its own font faces in
`src/styles/partials/base.css`, each limited by `unicode-range` to the characters it ships, and
its font stacks in `src/styles/partials/tokens.css`. Do not import
`@santi020k/theme/typography.css`: its Montserrat faces have no `unicode-range`, so any character
outside the site's faces downloads a 200 KB file (see
[upstream improvements](upstream-improvements.md)). Website-only extensions live in
`src/styles/partials/tokens.css`.

## Shared Monochrome design

The [Monochrome style guide](monochrome-style-guide.md) defines the v6 typography, surfaces,
spacing, pills, and page shapes. It builds on the same shared tokens. Studio pages share
`styles/components/mono-page.css`; each route adds its own file in `styles/pages/`. Article
prose and resume print rules retain their reading contracts.

## Token Layers

1. **Lumen appearance**: the named root theme supplies semantic colors, contrast preferences,
   and editorial primitive styles. The adapter's Tailwind bridge maps semantic color utilities.
2. **Typography**: the Theme package supplies the base stacks; `tokens.css` puts Inter Variable
   first, with Montserrat as the fallback, and the site loads both fonts.
3. **Website extensions**: local font mappings, shapes, shadows, and animation shorthands.
   `--theme-bg` aliases Lumen's `--canvas`; `--glow` aliases its `--accent`.
4. **Base and utilities**: site styles consume those tokens without a duplicate color palette.

## Key CSS Variables

- **`--theme-bg`** / `--color-canvas`: page background.
- **`--surface`**, **`--surface-muted`**, **`--surface-strong`**: card, panel, and elevated UI surfaces.
- **`--line`**: borders and dividers.
- **`--ink`**, **`--ink-soft`**, **`--ink-muted`**: text hierarchy.
- **`--brand`**, **`--brand-solid`**, **`--brand-soft`**, **`--accent`**, **`--glow`**: brand and interactive emphasis.

## Dark Mode

An explicit light or dark selection stays active during client navigation even when browser
storage is unavailable. Persistence across full reloads still requires storage access. The system
color preference applies until the visitor chooses a theme. Existing `theme` storage values
`light` and `dark` still resolve to the corresponding named appearance; new selections save
`santi020k-light` or `santi020k-dark`. The provider resynchronizes controls after Lumen's
asynchronous `ui:ready` event. Giscus continues receiving its own light/dark theme names.
The server renders `santi020k-light` as the no-JavaScript fallback.

Dark mode is controlled with `data-theme="santi020k-dark"` on `<html>`. Do not use `class="dark"` for theme switching; the Tailwind custom variant is defined against the data attribute.

Article comments (`src/components/article/CommentsSection.astro`) follow the site theme. The
Giscus client loads when the comments section is within 400 pixels of the viewport or receives
keyboard focus, using the current theme at that moment. Browsers without `IntersectionObserver`
load it immediately; the GitHub Discussions link remains available without JavaScript. Pending
observation and focus listeners are removed on loading or navigation. A theme
change before the Giscus client runs updates the pending script's `data-theme`. The initial blank
lazy frame receives no messages until it loads or reports ready. Theme updates use Giscus's
documented [configuration messages](https://github.com/giscus/giscus/blob/main/ADVANCED-USAGE.md#parent-to-giscus-message-events).
Each iframe load and its first ready message synchronize the latest theme, covering either order
of loading and widget initialization. A ready message is `{ giscus: { resizeHeight } }` with a
finite positive height, from `https://giscus.app` and the current comments frame. Later resize
messages are deduplicated. When Giscus reloads the same iframe on sign-out, the `src` observer
resets readiness so the old URL's theme cannot win. That observer disconnects before page swaps;
the controller never reloads the discussion itself.

## Usage

Use Tailwind token utilities such as `bg-canvas`, `bg-surface`, `border-line`, `text-ink`, `text-ink-soft`, `text-brand`, and `bg-brand/10`. For custom CSS, use semantic variables such as `hsl(var(--surface))` or `hsl(var(--brand) / 0.12)`.

## Asset And Font Helpers

Use package assets for shared Santi020k brand surfaces:

```text
import logoUrl from '@santi020k/theme/assets/logos/logo-santi020k.webp'
import { fontFamily, staticAssets } from '@santi020k/theme'
```

- `fontFamily` and `typography` provide the canonical Montserrat stacks and metadata.
- The header, motion studio, social cards and app icons share `assets/logos/logo-square.svg`.
  Browser icons use the wider gap in `assets/favicons/favicon.svg`. Run `pnpm run generate:icons`
  to reproduce the public files.
- Versioned pnpm patches supply those two Parallel drawings to Theme 5.0.1 for the current site
  and to Theme 3.0.0 for the motion studio. Remove each patch when its pinned package ships both
  drawings. The v5 archive stays on Theme 2.
- Direct `@santi020k/theme/assets/...` imports are preferred for Vite/Astro-managed image URLs.
- `import.meta.resolve('@santi020k/theme/assets/...')` is preferred in Node scripts that need filesystem paths for Sharp or Satori.

Do not duplicate core brand values or package-owned assets in this repo. If the Santi020k palette or shared assets change, update and publish the owning package, regenerate the Lumen appearance when colors change, then update the consumer dependencies.

## Site navigation

`SiteHeader.astro` composes native navigation with Lumen buttons, icons, search, and theme
controls into a single surface. Native `nav` preserves normal Tab access to every link; the
installed Lumen navigation menu uses arrow-key groups instead. `src/styles/partials/nav.css` owns the signature tab, desktop dock, and attached
mobile menu. Both menus derive their links and active route from `menuLinks` in `src/site.config.ts`.
The desktop menu starts at 1024px; the contact button appears at 1200px to preserve link space.
The contact action uses Lumen's unstyled `ButtonLink` with a flat, contrasting label and a
separate arrow tile. It has no gradient, glow, or magnetic effect. Its mobile version fills
the menu width above a quiet resume link; both keep the same keyboard and link semantics.
Below 640px, the shell has more side padding and separation between icon controls. A container
query hides the secondary wordmark when narrow widths or enlarged text need room for the controls;
the signature tab and accessible home-link name remain available.

The mobile panel follows the header's measured position and scrolls within the available viewport.
Its keyboard loop includes the visible header controls, yields to the search dialog, and restores
focus on dismissal. Route changes and desktop resizing close it. Panel motion is disabled for
reduced-motion preferences. Navigation shadows are site tokens in `partials/tokens.css`.

`NavProgress.astro` follows Astro's navigation lifecycle, including the preparation event's
abort signal. Canceling a slow navigation through a same-page anchor clears the loading bar
and queued animation frames. A replacement navigation owns its own progress; an earlier
page-load event cannot finish it while its document is still preparing. Older aborted requests
cannot clear it. Reduced-motion preferences keep the bar hidden.

Topic-filter navigation preserves keyboard focus and the strip's viewport position immediately,
then checks the vertical offset once at the next render because newly inserted stylesheets can
change the Blog hero's height. It uses an absolute pixel position to avoid accumulating fractional
scroll offsets. A newer navigation cancels that correction; a changed URL or focus also skips it.

`SearchDialog.astro` carries the same signature tab, solid surface, and squared controls into
site search. Numbered suggestions and compact result rows share a scrollable area above keyboard
hints. The panel uses the available viewport height, with a compact header on short screens.
`SiteSearch.astro` retains query ranking, recent searches, retry and clear actions, keyboard
navigation, focus restoration, and reduced-motion-aware opening and closing.
Editing the query resets keyboard selection to the first result. Query changes preserve
Astro's history state, other URL parameters, and fragments. Dismissal clears `q` before
the close animation so Back does not reopen search after following a result; reopening
restores the retained query and selection. Modified clicks and canceled activations keep
search open; Ctrl/Cmd/Shift+Enter opens a result in another tab. Search shortcuts can
interrupt an in-progress dismissal.
Composition keys stay with the input method editor so choosing or confirming characters
does not move results, close search, or navigate away. Restoring a query from the URL
starts at its first result.

## Blog archive

The blog introduction uses a split editorial layout: writing context and browse links beside a
preview of the newest published post. On mobile, the preview follows the introduction. Counts
come from the published collection; the preview also remains in the chronological twelve-post
feed. Older archive pages use a compact heading and a direct link back to the latest posts.

The Blog landing, topic, series, and older archives share the sculpted typography and solid
Lumen surfaces. Article headings wrap in full, and long galleries render visibly without
a group reveal threshold. The shared actions and newsletter use the same solid control
treatment. Series discovery appears once below the main feed. Topic filtering restores
its viewport position after the destination page has loaded.
