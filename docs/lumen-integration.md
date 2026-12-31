# Lumen UI integration

The current website uses **Lumen 7.2.0 without local patches**. Run
`pnpm install --frozen-lockfile` at the repository root. `@santi020k/lumen`,
`@santi020k/lumen-astro` and `@santi020k/lumen-core` come from the npm registry at the exact
versions in the `lumen7` catalog of `pnpm-workspace.yaml`, with no overrides or local archives.
To upgrade, change the three catalog pins together, refresh the lockfile and repeat the upgrade
checks below. The packages supply
everything the site needs, including the reveal catch-up after fast jumps, the `SplitText`
heading effects, curved sheet edges and `--ui-reveal-transition`.
You can develop the site without a local Lumen checkout.
Before adding a patch for a future release, see the [upgrade checks](#upgrade-checks).

| If you are changing… | Start here |
| --- | --- |
| A component or its styles | [Setup and styling](#published-setup-and-stable-styling) |
| A page or interaction | [Component reference](#component-reference) and [site controllers](#site-controllers) |
| An article | [Prose](#article-prose-typography), [reading progress](#article-reading-progress) and [figures](#article-illustration-captions) |
| Navigation or page loading | [Route transitions](#route-transitions) and [navigation warming](#navigation-warming) |
| Scrolling, headings or the contact panel | [Reveal timing](#tall-reveal-groups) and [motion](#motion-and-effects) |

## Published setup and stable styling

[Base.astro](../src/layouts/Base.astro) imports [global.css](../src/styles/global.css)
and mounts one `UIPrimitives` runtime from `@santi020k/lumen-astro/runtime`. It loads
the behavior each page needs and initializes new markup after Astro navigation.

Keep the shared imports in this order so site utilities can override component defaults.

```css
@import "@santi020k/lumen-astro/layers.css";
@import "tailwindcss" source("../");
@import "@santi020k/lumen-astro/styles/foundation.css";
@import "@santi020k/lumen-astro/styles/themes/santi020k.css";
@import "@santi020k/lumen-core/styles/motion.css";
@import "@santi020k/lumen-core/styles/route-motion.css";
@import "@santi020k/lumen-astro/tailwind.css";
```

Import each component directly so Astro can attach its styles to the routes that use it.

```astro
---
import Button from '@santi020k/lumen-astro/components/Button'
---

<Button type="submit">Save</Button>
```

Markdown is the exception. Rehype generates code tabs and tables without rendering an
Astro component, so [prose.css](../src/styles/prose.css) imports their styles explicitly.

Use public props for behavior, semantic tokens for colors and spacing, and `data-slot`
or native roles for individual parts. Keep new `ui-*` markup inside Lumen. The site owns
its content, routing, search state and recovery policies. For failure states, see
[Lumen’s error-handling guide](https://github.com/santi020k/lumen/blob/main/docs/error-handling.md).

### Theme and saved preferences

The current site uses `data-theme="santi020k-light"` or `data-theme="santi020k-dark"`
on the document root. [ThemeProvider](../src/components/shared/ThemeProvider.astro)
reads legacy saved choices and restores the named theme across route swaps and lazy
initialization. Tailwind’s dark variant, theme controls and Giscus use the same root state.
See [theming](theming.md) for palette, font and storage ownership.

## Package versions

| Consumer | Catalog and version | Keep separate |
| --- | --- | --- |
| Current website | `lumen7` at 7.2.0 | The CLI is a development dependency. Astro and Core ship with the site. |
| Frozen `apps/v5` | `lumen5` at 5.3.0 | Preserve the Core patch and legacy imports. |
| Motion studio | `motion` at 4.4.0 | Preserve its compatibility patch. |

The active website uses the published Astro dot components, skeletons, travel map and motion toggle.
The motion preference helper reads the public Core pause state and listens for its change event.

## Upgrade checks

The [workspace configuration](../pnpm-workspace.yaml) pins the packages and the
[lockfile](../pnpm-lock.yaml) records which patches pnpm applies. The current site carries
no Lumen patch. When an upgrade changes the behavior below, check it before release.

| Behavior | What to verify |
| --- | --- |
| Reveals | A fast jump to contact shows the partly visible card. Ordinary scrolling keeps the entrances. |
| Headings | `SplitText` effects play, and presses pass through the decorative letters. |
| Edges and transitions | Curved sheet edges flatten on scroll, and revealed pills keep their hover colors. |

1. If a release needs a local fix, add one patch for the current version, list what its
   replacement must cover and carry any remaining changes forward on later versions.
2. Update the three `lumen7` pins and corresponding `minimumReleaseAgeExclude` entries.
   Keep the archived versions and unrelated patches intact. Update `patchedDependencies`,
   refresh the lockfile with `pnpm install` and verify a frozen install.
3. Run the checks below from the website root. Keep the token audit scoped to source
   files. The [canary workflow](../.github/workflows/lumen-canary.yml) excludes
   `apps/v5/` from blocking findings. Resolve every error outside that archive.
4. Compare desktop and phone layouts in English and Spanish, both themes and both motion
   modes. Check keyboard focus, 200% text, a fast jump to contact, an ordinary scroll
   through Work and a failed navigation warm-up followed by a retry.

```bash
pnpm install --frozen-lockfile
pnpm exec lumen audit-tokens src
pnpm exec lumen doctor --json
pnpm run lint
pnpm run check
```

For browser coverage, start with [motion](../tests/site/lumen-motion.spec.ts),
[the pause control](../tests/site/motion-toggle.spec.ts),
[the contact heading](../tests/site/split-text-scope.spec.ts),
[navigation timing](../tests/site/page-load-performance.spec.ts) and
[route changes](../tests/site/view-transitions.spec.ts).
If a rollout needs to be reverted, restore the catalog, patches, lockfile and consumer
changes together. Follow the [deployment guide](deployment.md) for release steps.

## Route transitions

Astro handles navigation. [Base.astro](../src/layouts/Base.astro) calls
`bindLumenRouteMotion(siteRouteMotion)` once. The [site options](../src/utils/route-motion.ts)
strip the locale before comparing paths and recognize numbered archive pages.
Header links marked with `data-ui-route-section` define the order of sections.

Lumen sets `data-ui-route-motion` on the destination root and adds `data-ui-route-glide`
when the section changes. [view-transitions.css](../src/styles/partials/view-transitions.css)
moves the header dot, crops article and project covers to the moving frame and fades
unmarked transitions. The header updates on every visit so its links, menu and search
reflect the destination. The `data-client-navigation` flag prevents the hero and logo
from replaying their first-load entrances.

### Navigation warming

The [navigation helper](../src/utils/warm-navigation.ts) uses low-priority `fetch` requests to
warm the browser cache. Astro’s automatic prefetch is disabled in
[astro.config.ts](../astro.config.ts). Cloudflare returned HTTP 503 with
`cf-speculation-refused: prefetch refused: not eligible` for speculative requests
to pages that served ordinary requests successfully.

- After load, the page waits 300 ms and schedules idle work for the header’s
  `data-warm-prefetch` links. Travel waits for hover or keyboard focus because it loads a map.
- Hover or focus for 80 ms warms an eligible same-origin page. The helper skips the
  current page, downloads, new tabs, full reloads, opted-out links, offline browsers,
  Data Saver and connections classified as `slow-2g` or `2g`.
- A failed request leaves the URL eligible for a retry. Navigation still works independently.

If a 503 recurs, compare the request’s `Sec-Purpose` and response’s
`cf-speculation-refused` headers with a direct visit. A failing direct visit needs
separate investigation. Check that the browser makes one fetch per eligible destination
and that focusing a link after a failed request retries it.

## Tall reveal groups

At normal reading speed, Lumen reveals a group when 15% of the group or 15% of the
viewport height is visible, whichever comes first. A tall list can therefore start
showing rows before 15% of the entire list fits on screen. Keep the default threshold.

During a fling or anchor jump, a one-time reveal can finish as soon as it overlaps the
viewport. This matters on the home page. Jumping to the contact panel can leave only
6% of the card visible on desktop or 13% on a phone. Waiting for 15% would leave the
card hidden until the next scroll. Repeating reveals keep their normal threshold.
Keyboard focus reveals content immediately. A pointer press keeps its target in place.

Check [reveal-entry.spec.ts](../tests/site/reveal-entry.spec.ts) for tall groups and
enlarged text. [Sequence image warming](../src/utils/sequence-image-warmup.ts)
loads screenshots ahead of fast scrolling. Lumen controls when the content appears.

## Motion and effects

| Surface | Lumen behavior | Website configuration |
| --- | --- | --- |
| Curved sections | `data-ui-curve` rounds the top edge and `data-ui-curve-end` rounds the bottom. Each edge flattens as it scrolls. | [mono.css](../src/styles/partials/mono.css) sets the depths. Existing sections keep their padding. |
| Pills, text links and filled rows | `--ui-reveal-transition` supplies opacity and transform timing while a reveal is bound. | Append it to the hover transition, as in `transition: color 150ms, var(--ui-reveal-transition, opacity 0s)`. |
| Home headings | `SplitText` applies the selected `data-effect`. Its decorative letter masks let presses pass through. | Work uses wave, projects use cascade, writing uses blur and contact uses ripple. Keep body copy selectable. |
| Contact period | A button marked `data-ui-dot-ripple` sends a ripple from its center through a `DotField` backdrop. | [MonoContact](../src/components/pages/home/MonoContact.astro) sets `interactive={false}` so ordinary clicks leave the dots alone. |
| Cover images | `Parallax` stops moving and removes its zoom when motion is reduced. | Use `overflow: clip` on the frame so it does not become the scroll container. |

The footer’s `MotionToggle` sets `data-ui-motion="reduce"` on the root when paused. Check both the site pause
control and the operating system’s reduced-motion setting. In either case, the curves
rest at a fixed depth, the contact glow stops and the ripple button disappears.
The heading and contact links remain available.

The website owns the first-load sequence in [openings.css](../src/styles/partials/openings.css)
and the pinned home and About sequences. See the [Monochrome guide](monochrome-style-guide.md)
for layout and motion direction.

### Footer and contact panel

[SiteFooter](../src/components/layout/SiteFooter.astro) owns the directory, social and
legal links, colophon and motion control. The preceding `MonoContact` panel owns the
invitation and contact actions. Keep the invitation in one place.

## Component reference

Use the [Monochrome style guide](monochrome-style-guide.md) for current layouts.
The [v5 composition notes](archive/v5-lumen-compositions.md) describe the frozen archive.

The site owns layout, typography and responsive rules around Lumen primitives.
Jump to [reading navigation](#reading-navigation), [project media](#project-media),
[project chapters](#project-chapters-and-briefs), [loading states](#motion-loading-and-decoration),
[code tabs](#copy-actions-and-code-tabs) or [the résumé](#resume).

### Reading navigation

- Articles and projects share `ReadingContents`. It builds Lumen `Anchor` links and native
  `Collapsible` chapters from `getReadingChapters` (`src/utils/reading-chapters.ts`). Sections
  without children stay direct links, and colon-separated chapter names keep their captions and
  overview links. `ReadingChapterOpener` embeds the same component in its closed mobile disclosure
  without a second panel or title. CSS shows one navigation at a time.
- The contents element follows Anchor's public `aria-current` marker to reveal the current chapter,
  so it never computes a scroll position of its own. It keeps manual choices and focus, opens
  incoming hashes and cleans up on disconnection. Only inner chapter disclosures follow the reading
  position. The outer mobile opener stays under the reader's control. A single chapter starts
  expanded. See [fragment navigation](#anchor-fragment-navigation).
- Articles opt into Chapter companion, which keeps the opener available within the story boundary.
  Its caption follows the same `aria-current` marker. The menu overlays the reading column without
  shifting layout, scrolls inside a bounded area, closes when a section is chosen and keeps native
  fragment history. Escape returns focus to the summary. Short viewports and script-free visits get
  the normal opener.
- The [reading page boundary](../src/styles/partials/utilities.css) sets `font-size: 1rem` explicitly. When it relied on inheritance,
  WebKit left descendant layout stale after root text resizing during client navigation, which
  shifted fragment targets.
- `src/styles/partials/base.css` disables CSS transitions under the system reduced-motion
  preference, matching Lumen's local preference. Without that override, the shared reset's 1ms
  fallback starts inherited font-size transitions that WebKit can defer until a fragment jump, and
  Chromium can defer rem-based header and frame spacing after text resizing. Remove the override
  once the reset stops creating these implicit transitions.
- `src/layouts/Post.astro` renders Lumen `ScrollProgress` with `targetId="article-content"` so it
  measures the prose alone. `src/layouts/Projects.astro` keeps document progress.

### Article compositions

- `rehypeArticleHeadings` (`src/plugins/rehype-article-headings.ts`) applies Section cadence to
  article body h2 elements at build time. Native headings, generated fragments and inline links stay
  intact, and a span keeps formatted titles together beside a CSS rule. Below 32rem of prose width,
  Natural headings drops the rule and uses manual hyphenation so mobile titles fit whole words
  beside the copy control.
- `ArticleSectionReferences` moves server-rendered Lumen `CopyButton` controls beside those
  headings. Each copies the local article URL with the existing fragment, syndicated posts included.
  The controls stay hidden without JavaScript. Lumen's runtime owns clipboard handling, feedback and
  announcements, and placement runs idempotently on each Astro page load.
- `ArticleUpdateNote.astro` composes Lumen `Callout` and `Icon` for dated updates. The author
  supplies its title and Markdown body in MDX. Ordinary Markdown blockquotes are unchanged.

### Project media

- `ProjectCaseStudy` composes Margin chapters from an unstyled Lumen `Card`, `RevealGroup` and an
  ordered list with semantic chapter headings. Container queries keep complete narratives readable
  in narrow and enlarged-text layouts.
- `ProjectPreviews` composes Gallery sheet with an unstyled Lumen `Card` around a semantic figure.
  Lumen `Image` keeps Astro optimization and complete screenshot proportions. Authors place it
  inside the MDX chapter with a Markdown h3 slot so Astro collects its real outline position. It
  reads validated preview data and keeps the legacy gallery fragment.
- `ProjectPreviewViewer` adapts project assets to the shared `GalleryViewer`, built with Lumen
  `Dialog`, `DialogTitle`, `DialogClose`, `MediaViewport`, `Button`, `ButtonLink` and `Icon`. Lumen
  owns the modal controls and focus return. The site element loads the full-size asset on demand,
  handles retry, reserves the image ratio and keeps the controls inert while the image loads. It
  removes its listeners on disconnection. A slow screenshot swaps the loading dots for a short fade
  unless the visitor has paused motion. The original-image link stays usable until the trigger
  binding is ready, which keeps a no-JavaScript path. Modal shortcuts stay inside the viewer so site
  search cannot open above it.
- `ProjectComparison` reuses that viewer and its typed preview contract for Comparison spread. An
  unstyled `Card` groups two figures with optimized Lumen `Image` captures. Container queries stack
  the pair, and shared grid rows align captions, images and actions. There is no comparison-slider
  runtime.
- `ProjectContextExhibit` pairs authored Markdown with a figure and Lumen `Image`. It keeps concept
  artwork small, labelled, uncropped and lazy loaded beside the copy, then stacks after it on narrow
  layouts. Keep the Markdown chapter heading outside the component so navigation still finds it.

### Project chapters and briefs

See [project detail patterns](editorial/project-detail-patterns.md) for when to use each one.
Markdown headings in the MDX stay the source of chapter links and fragments throughout.

- `ProjectContextLead` opens every project. It groups the notes label, current stage, authored
  heading and introduction, and it requires `notesLayout: context-lead`, which removes the generic
  layout preface. The project layout adds a native definition list below the heading with the
  shared reading-time helper and the rendered chapter outline, so no per-project counts are
  maintained by hand.
- `ProjectClientMasthead` separates a client name from its subtitle inside the Markdown heading
  slot, keeping the full accessible heading and its fragment. A sequence label and fine rule
  introduce each client chapter.
- `ProjectSectionHeading` wraps an authored h3 with Section cadence typography and a decorative
  trailing rule. Long labels wrap without changing their names or fragments. All projects use it for
  ordinary narrative subsections.
- `ProjectIntentBrief` presents goals as a named native list with accent opening phrases. Markdown
  list-item slots keep inline code and links, and the plain-text data form still works.
- `ProjectCapabilitySpread` and `ProjectCapabilityEntry` present product capabilities as a named
  list with ruled entries, decorative numbers and h4 labels. Entries stack below 35rem of available
  width. Professional responsibilities and results use Ownership ledger.
- `ProjectArchitectureBrief` pairs an optional native adapter list with authored definition rows
  for technical highlights. Package names and notes stack below 35rem.
- `ProjectTechnicalHighlights` composes Connected folio from an unstyled Lumen `Card`,
  inherit-style `Link` and decorative `Icon`. Grouped links resolve canonical technology routes with
  per-project counts from cached content.
- `ProjectEvidenceBrief` groups authored qualifications with named external references. Lumen
  `Link` supplies safe new-tab behavior. Each link name already includes its visible title and
  description, so it needs no extra ARIA.
- `ProjectConsumerTrail` links website-use examples to real internal destinations through
  same-tab Lumen `Link` elements, with ruled columns, responsive stacking and visible focus.
- `ProjectPrincipleClose` sets a closing principle and audience benefits as a native list with h4
  labels. Semantic accent tokens mark the policy sentence, and the perspectives stack below 35rem.
  Projects without audience groups use their first sentence as the lead with authored prose in the
  slot.
- `ProjectStoryPair` shows curated related writing with Lumen `Link`. Shared grid rows align both
  entries and container queries stack them. One eligible post fills the row, and none renders no
  section. The shared resolver excludes drafts and scheduled posts, even in development.
- `ProjectReleaseNote` pairs a current-release lead with a pending-state note rounded by
  `--radius-mono`. Both keep their authored availability qualifications. Platform preparation and
  provider approval never become active publishing controls.
- `ProjectSynthesis` lists client perspectives before a shared takeaway, inside a named section
  with a Markdown heading slot. Perspective labels add no navigation entries.
- `ProjectOutcomesCard` composes Impact rows from Lumen `Card`, `Link` and semantic lists. It
  appears once, inside the authored MDX chapter, and reads validated `impactMetrics` by
  `projectId`. Passing a heading through its slot and `headingId` lets Astro's outline feed both
  contents surfaces. The `#outcomes` heading labels the region, the wrapper keeps
  `#sidebar-outcomes`, and the optional `id` preserves a removed prose section's fragment. Its
  Context trail is a labelled native navigation region of inherit-style links to authored chapter
  fragments.
- `ProjectReplacementNotice.astro` composes Lumen `Callout` and inherit-style `Link` for the
  Successor spread notice. The site owns its context column, soft destination surface and
  typography. The named aside adds no article headings.
- Arrows in these project components and in `ResumeEvidenceNote` come from the site's
  `ArrowExchange` atom.

### People and photos

- `TestimonialCard` composes an unstyled Lumen `Card`, a decorative `Icon` and Lumen `Avatar`,
  with optimized Astro images slotted inside the avatar.
- `TestimonialSpotlight` places those cards in a Lumen `RevealGroup` with the slow slide-up
  entrance and a 90ms stagger. About uses it for recommendations.
- About photos reveal one frame at a time under Lumen's `ScrollReveal` curtain. Lumen's runtime
  keeps reduced-motion and no-JavaScript content visible.

### Motion, loading and decoration

- `MotionToggle` in `src/components/layout/SiteFooter.astro` pauses motion everywhere. Site
  scripts follow it through `src/utils/motion-preference.ts`.
- Repeated card and content grids use Lumen `RevealGroup` for tokenized motion with a built-in
  reduced-motion path.
- Travel uses `WorldMap` with `animated="assemble"`. The 404 number uses `DotShape`. The home
  contact panel limits ripples to [the button over the final period](#motion-and-effects).
- Search pairs `Skeleton pattern="dots"` with a translated loading message.
- In the WhatsApp intake, the `DotStatus` check means WhatsApp opened. The page cannot tell
  whether the message was sent, and browsers do not report a blocked tab, so there is no failure
  mark.
- `CoverSkeleton.astro` holds one template for slow thumbnails and gallery previews. Put
  `data-loading-cover` on a positioned frame with one image. Search adds the same static dots to
  thumbnails as it draws results. The image keeps its dimensions, priority and native loading, and
  the dots disappear on load or error. Only the Projects and Blog fans set `loadingPreview`, which
  marks the front link.
- Large article covers supply an `ArticleCoverPreview` template that gives Lumen `DotImage` a 96px
  inline WebP sample of the same artwork. The still dots share the picture's crop. Only a slow
  cover loads the drawing module, and `bindLumenDotImage` cleans up on load, error or navigation.

### Copy actions and code tabs

- Article and email copy actions use Lumen `CopyButton`, which announces success and failure. The
  share toolbar keeps its own controller (see Sharing and comments below). Its copy and share
  actions use the server-rendered permalink in `data-share-url`, so address-bar queries, fragments
  and preview origins are never shared.
- Package-manager `CodeTabs` come from `src/components/article/PackageManagerCodeTabs.astro` and
  from the Markdown equivalent in `src/plugins/rehype-lumen-code.ts`. Both use the
  `data-package-manager-code-tabs` attribute and Lumen's public `data-slot="code-tabs"` hook as
  their styling root.
- `src/styles/partials/ui.css`, `src/styles/prose.css` and
  `src/styles/components/package-manager-code-tabs.css` style tabs through Lumen's documented
  `[role="tablist"]`, `[role="tab"]` and `[role="tabpanel"]` contract. Avoid the private
  `.ui-code-tabs__*` classes, which `pnpm exec lumen doctor` flags as unstable. The markup keeps
  Lumen's `ui-tabs` and `ui-code-tabs` base classes and `data-ui-tabs` for runtime behavior.
- Tab folio uses nested grids so the tab list and copy toolbar share a row, while panel and figure
  semantics stay intact. The visible Copy, Copied and Copy failed labels and the shell prompt are
  decorative CSS content. Lumen supplies the accessible names and announcements. The five-row grid
  reserves optional recovery and cue rows without adding empty space. Narrow cards move the toolbar
  below the wrapping tabs. Script-free visits drop the grid and headers so every command reads in
  document order.
- Package-manager panels use the same Scroll cue as standalone code. `CodeTabs` forwards
  `scrollCue` to each `Code`, and Markdown groups reuse `createLumenScrollCue`
  (`src/plugins/lumen-scroll-cue.ts`). Lumen owns overflow detection, description IDs,
  hidden-panel updates and navigation cleanup.
- Tab activation refreshes cue visibility across selected and synchronized panels before
  scrolling. Fully visible triggers skip the scroll. Clipped triggers keep native scrolling with the
  header clearance. Keyboard focus uses `preventScroll` so activation is the single scroll owner.
  While a cue-bearing tab activates, document scroll anchoring pauses for the synchronized layout
  and two paint frames, which stops WebKit from moving on intermediate measurements.
  See [the package-manager scroll tests](../tests/article/package-manager-scroll.spec.ts)
  for synchronized groups far apart on a page.

### Links, chips and icons

- Linked technology counts use the `ToolChip` atom, a native link. Topic filters use the blog
  chips, which set `aria-current` on the selected topic and the All posts link.
- Interface icons use Lumen `Icon` when Lucide has the mark. Third-party brand logos stay on
  `astro-icon` because Lucide excludes brand assets.

### Resume

- The resume print stylesheet hides Lumen's `SkipLink` through its documented
  `[data-slot="skip-link"]` hook. Avoid the private `.ui-skip-link` class.
- Margin index is a named navigation landmark with an ordered list of inherit-style Lumen `Link`
  elements to the four resume sections. Decorative numbers stay out of accessible names. The index
  is screen-only and left out of both PDF variants.
- `ResumeEvidenceNote` links each role to its portfolio page with Lumen `Link`. Detailed roles show
  it in their impact rail and earlier roles use the compact form below their description. It is
  hidden in both print variants.
- Linked skills use Lumen `Link` for published technology archives and keep the Capability ledger
  labels. Unmatched skills and Languages stay plain text. Screen links and the comma-separated print
  paragraphs come from the same skill lists. REST resolves to the REST APIs archive.

## Site controllers

Use these sections to find the code for [search](#header-actions-and-search),
[Markdown code blocks](#markdown-code-blocks), [prose](#prose-compositions),
[tables](#tables) and [sharing or comments](#sharing-and-comments).

### Header actions and search

- `src/components/atoms/ButtonLink.astro` wraps Lumen's `ButtonLink` to keep the site's
  `primary`, `secondary`, `ghost` and `inline` action names. It uses Lumen's `unstyled` variant with
  the matching `btn-*` utility from `src/styles/partials/utilities.css` and adds no pointer effect
  or client script.
- The header search trigger (Lumen `Button` with `size="icon"`) and `ThemeToggle` keep Lumen's
  semantics and behavior. `src/styles/partials/nav.css` swaps their default glass, glow and hover
  lift for the site’s header styling and the shared header focus outline.
- The Search cover panel inside Lumen's fullscreen `Dialog` (`src/components/search/SearchDialog.astro`)
  composes `SearchField`, `Button` and `Icon` with a tinted heading and inset field. Rem-based
  container queries compact the chrome on narrow, short or enlarged-text viewports, and the results
  list stays the only scroll region.
- `SiteSearch.astro` loads its typed controller from `site-search.ts` through a processed script.
  The bundled module keeps one set of lifecycle listeners and one lazy index cache across page swaps.
  A successful response, even an empty index, is reused until a full document load. Failures
  refetch on the next open or through Retry. Index validation, ranking, topic suggestions and
  recent-search normalization (five searchable, case-insensitively unique queries) live in
  `src/utils/search.ts`.
- Completed requests render the current input, including edits made to a deep-linked query before
  the index arrives. Back or Forward that changes only the fragment and the controller's own `q`
  closes an open dialog and restores trigger focus, unless the destination carries a searchable `q`.
  Astro handles every other query or path change. Clearing an absent `q` leaves the URL untouched.

### Markdown code blocks

- `src/plugins/rehype-lumen-code.ts` hand-builds Lumen's public `Code` and `CodeTabs` DOM contract
  (`data-ui-code`, `role="tab"`, `role="tabpanel"`, `data-value`, `aria-selected`). Markdown runs
  through a Unified pipeline outside the Astro component tree, so it cannot render the real
  components.
- Its copy button mirrors the installed `Code` attributes (`data-copy-label`,
  `data-copy-copied-label`, `data-copy-error-label`, `title` and `data-state="idle"`). The runtime
  restores the label from them after each copy and falls back to generic text without them.
- Prose styles give `[data-ui-code-copy]` a 44px minimum touch target and keep Lumen's focus
  treatment. Copy buttons keep stable geometry on hover and press, because Lumen's scale animation
  could send an enlarged-text edge tap to the header. The code header `figcaption` resets prose
  caption margins so Tailwind Typography leaves no blank strip above it.
- Standalone article examples add the `data-article-code-folio` hook with a soft toolbar, Lumen's
  `code-xml` icon, visible `copy-idle`, `copy-copied` and `copy-error` slots and decorative line
  numbers. Shiki's code children and authored line-number offsets stay intact. Package-manager
  groups use the real `CodeTabs` component.
- `ArticleCode` renders imported source. It builds a literal code node and runs the same Pretty
  Code themes and `rehypeLumenCode` adapter at build time, so imported and fenced examples share
  one renderer. Notation comments stay literal, filenames are escaped, and Lumen assigns cue IDs
  when the page is enhanced. Use it for standalone imported article examples. The `Code` primitive
  remains the choice outside this editorial context.
- Example fold handles examples longer than 24 lines. The adapter emits Lumen's
  `data-ui-collapsible` disclosure with a 12-line preview. Copy uses the explicit
  `data-copy-value`, so it copies the full source even when collapsed. The preview and the full
  region each have their own `data-ui-scroll-cue` root, so Lumen observes whichever is visible.
  Preview clones omit IDs to avoid duplicate fragment targets.
- `ArticleExampleFolds` adds Fold return with Lumen `Button` and `Icon`. A bottom action closes the
  disclosure and returns focus and scroll to the summary. It moves the existing cue into a shared
  footer without breaking Lumen's region and description binding. Setup is idempotent across Astro
  navigation. The action is absent without JavaScript and hidden in print.
- `ArticleCodeRecovery` listens for the public `ui:copy-error` and `ui:copy-success` events on
  article code folios and package-manager tabs. After a failure it offers a manual selection
  fallback with Lumen `Button` and `Icon`, while Lumen keeps the clipboard operation and timed
  feedback. A native Range selection covers the whole highlighted source, opening a folded example
  first. Recovery lasts until a successful retry or navigation. Tabs also clear it on the public
  `ui:tabs-change` event, synchronized groups included, and ignore late failures from hidden panels.
  Project code is out of scope.
- Each standalone article figure uses Lumen's `data-ui-scroll-cue` contract. Lumen shows a footer
  and accessible description only on horizontal overflow, cleans up on Astro navigation and keeps
  other descriptions.
- The scroll cue controller measures every cue before changing any and skips writes that
  change nothing, so a code-heavy article pays for one layout on load. It measures again on the
  font `loadingdone` event. `document.fonts.ready` would force a style pass on every page. Keep this
  font handling until an upstream release includes it.

### Prose compositions

- Project prose lists use Ownership ledger. `rehype-project-ledger.ts` splits an authored leading
  `strong` from its explanation at build time and keeps links, code, nested lists, ordered-list
  metadata and plain or fully emphasized entries. Only project content gets this treatment. Root
  lists use neutral dividers and purple lead rules, collapsing to one column in narrow reading space.
- Checklist ledger reuses the same composer and prose styles. `rehype-article-checklists.ts` applies
  it only to labelled lists inside article checklist sections. Other article lists keep List rhythm.
- Article topics in `src/components/pages/post/PostStage.astro` are a named native `nav` with a
  list of links to the canonical topic archives.
- Series byline in `PostStage.astro` shows the series position and a native link to the series.
  Syndicated articles link to their original publisher through `ArticlePublicationImprint.astro`,
  an inherit-style Lumen `Link` with `newTab`.
- `ContentNotesHeader` sets Margin preface, a label and type margin beside a description rail, on
  project pages without Context lead. Lumen semantic tokens color the rules and text.
- Margin lead (`src/plugins/rehype-article-opening.ts`) sets a plain format label beside the
  authored first paragraph at build time. It keeps inline markup and preceding update notes, and
  container queries stack the margin on narrow screens. It skips standalone link paragraphs so the
  real introduction gets the emphasis.
- Reference ledger runs before Margin lead. `rehype-article-references.ts` groups explicitly
  labelled, standalone Related post, GitHub Repository and Previous post links that appear before the
  first chapter. It keeps the original anchors, destinations and external-link attributes, and takes
  repository names from the existing GitHub URLs. Lumen's public icon data supplies decorative
  waypoints and arrows. Inline, annotated or formatted links, chapter references and unmarked closing
  links stay where the author put them.
- Series connection reuses that renderer and CSS for a final standalone Related series link. Its
  Markdown link title supplies the series name, and the row reads Another series under Related
  reading. The series navigation still owns the next chapter.

### Tables

- `src/plugins/rehype-readable-tables.ts` wraps Markdown tables in Lumen's `ui-table-wrap` surface
  (`data-slot="table"`). The native table sits inside a focusable region named from its caption or
  preceding heading, so keyboard users can scroll wide tables in Safari and Chromium without
  JavaScript.
- Table folio styles the `data-prose-table` hook with an opaque surface, asymmetric corners, a soft
  brand header and a tinted first column. Body cells wrap with a 12-character minimum width. Below
  18rem of container width, compact insets and wrapping headers keep cells readable with enlarged
  text. Cells use site ink tokens and language badges use Lumen's code foreground token in both
  themes.
- Article tables opt into the same Lumen Scroll cue as code examples. A stationary “Scroll
  horizontally to compare” strip appears above the viewport only while columns overflow, and stays
  hidden without JavaScript. Its resize observer schedules updates in the next animation frame so
  the message cannot resize the viewport it observes. Cancel pending frames on cleanup to avoid
  WebKit resize-loop warnings.
- Anchored comparison pins the first column of article tables at the inline start with opaque cells
  and the first-column tint, and separate cell borders travel with the pinned labels. Below 12rem of
  table space, enlarged text included, labels scroll with the values so the pinned column cannot
  crowd the viewport. Project tables and the shared Lumen component are unchanged.
- `tests/article/article-table-scroll-cue.spec.ts` covers resize, themes, text zoom and navigation.
  `tests/archive/legacy-article-content.spec.ts` checks normal and enlarged text.

### Sharing and comments

- `ShareButtons` composes Dispatch sleeve from Lumen `Card`, `Button` and `Icon`, with an
  invitation beside the main action and three native social links in a tinted footer. It keeps its
  own controller because it offers the native share sheet on supported coarse-pointer devices and
  clipboard copying elsewhere. The visible label and accessible name say "Share link" or "Copy link"
  to match the available action.
- Only one share or copy runs at a time. Focus stays on the busy control, cancelling keeps the idle
  label, and leaving the article cancels pending fallback and feedback. A separate live status
  announces results and manual-copy recovery and stays silent when the button resets. The label and
  icons change at once, while the status empties and receives the result 100 ms later in a separate
  task, so a repeated identical result is still announced.
- The `colophon` variant of `ShareButtons` reuses the same primitives, controller and destinations
  with open rules and inline actions.
- Article endings use Reader colophon. `CommentsSection` owns a semantic heading and margin layout
  with a decorative Lumen `Icon` on its native GitHub reply link. Discussion fold places Giscus inside
  a Lumen `Collapsible`. Opening it loads Giscus, while scrolling past or focusing the summary does
  nothing. Closing keeps the widget and its draft, and reopening reuses the same client. Direct
  `#comments` entry and client navigation open the fold. The controller syncs the theme, announces
  load errors politely and shows a loading status until the widget is ready. Webmentions render
  between comments and sharing when present.
- With JavaScript disabled, the document-head `noscript` stylesheet shows every package-manager
  command and hides the tab, prose-copy and Copy or Share link controls. Contents links and social
  share links stay available.

<a id="anchor-runtime-patch"></a>

## Anchor fragment navigation

The current site needs no separate anchor patch. Lumen’s `Anchor` accounts for root scroll padding and heading scroll margins when
choosing the active heading. Check [responsive reading](../tests/article/responsive-reading.spec.ts)
at increased text sizes. A fragment link should land below the header and select the
same heading in the contents list.

## Article prose typography

[prose.css](../src/styles/prose.css) limits top-level paragraphs and lists to 40rem.
Nested lists inherit the text size. Level-three headings stay close to the following
paragraph, and inline code uses `font-code` with a violet accent. Tables, fenced code
and package-manager tabs keep the wider space they need.

## Article reading progress

[Post.astro](../src/layouts/Post.astro) points `targetId` at the authored prose.
The hero, series navigation, comments, sharing, recommendations and footer stay
outside the reading range. Lumen updates the indicator and its accessible value.

| Target | Expected progress |
| --- | --- |
| Long article | Starts at the root scroll-padding line and reaches 100% when the final line enters the viewport. |
| Short article | Reaches 100% when the entire article is visible. |
| Empty element | Stays at zero. |
| Missing or unresolved ID | Falls back to document progress. |

[Article progress tests](../tests/article/article-progress.spec.ts) cover scrolling back,
reflow, enlarged text, route changes and restored history.

## Article quotations

[The quote plugin](../src/plugins/rehype-article-quotes.ts) preserves the native
blockquote and its children, including nested quotations. It adds layout hooks and a
decorative quote icon from `@santi020k/lumen-core/icons` at build time. The transform
applies only to current articles and can run twice without duplicating the artwork.

## Article illustration captions

[The figure plugin](../src/plugins/rehype-article-figures.ts) turns a standalone image
with a Markdown title into a numbered figure. The title becomes plain caption text.
Keep descriptive alt text on the image. Inline images, linked images and existing
figures retain their original markup.

The plugin records the captions in `articleFigureCaptions`.
[ArticleFigureViewers](../src/components/article/ArticleFigureViewers.astro) places
each viewer’s controls below its caption. Opening the viewer reuses the optimized
image and its alt text. Without JavaScript, the illustration and caption remain
readable and inactive controls stay hidden. See the
[article figure tests](../tests/article/article-figures.spec.ts).

## Styling exceptions

Review these exceptions when upgrading the corresponding primitive.

- [ui.css](../src/styles/partials/ui.css) sets `--ui-card-gap: 0` because the site’s
  card compositions already supply their own spacing.
- [GalleryViewer](../src/components/molecules/GalleryViewer.astro) restores opacity and
  pointer events on enabled `MediaViewport` actions. Before removing the override,
  check zoom, pan, fit, keyboard access and focus return in both languages.
- [TravelMap](../src/components/pages/travel/TravelMap.astro) supplies visit data and
  lays out the picker and zoom controls. Keep Lumen’s selection, live status and zoom
  behavior intact. See the [travel editing guide](editorial/travel.md).

## Project logo artwork

The Lumen project card uses the [Open light mark](../src/content/project/lumen-ui/logo.svg).
Keep the personal site logo and archived v5 artwork separate. After replacing the approved
SVG, regenerate the 512px WebP, project covers and social images from the website root.

```bash
node --input-type=module -e '
  import sharp from "sharp"
  const base = "src/content/project/lumen-ui/logo"
  await sharp(base + ".svg", { density: 576 })
    .resize(512, 512)
    .webp({ lossless: true })
    .toFile(base + ".webp")
'
pnpm run generate:project-images -- lumen-ui
pnpm run generate:og
```

## Documentation and feedback

The README uses generated social artwork. For a visual bug, capture the affected page
and include its URL, revision, browser, viewport and steps to reproduce. Record the
locale, theme, text size, motion setting and input method when they affect the result.

Report site composition and content issues here. If a problem reproduces with the
installed primitive in isolation, file it with [Lumen](https://github.com/santi020k/lumen/issues/new/choose).
For security issues, follow the [private reporting policy](../.github/SECURITY.md).
