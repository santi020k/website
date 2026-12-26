# Lumen UI integration

The site runs on Lumen 7: `@santi020k/lumen`, `@santi020k/lumen-astro`, and
`@santi020k/lumen-core` at the published 7.0.0, pinned by the `lumen7` catalog with matching
`minimumReleaseAgeExclude` entries.
The CLI is a development dependency; the adapter and Core remain runtime dependencies. The
archived `apps/v5` keeps the `lumen5` catalog (5.3.0) and its core patch, and the motion studio
keeps the default 4.4.0 catalog and its existing compatibility patch.

Until Lumen 7.1 ships, `pnpm install --frozen-lockfile` applies the two 7.0.0 patches for dots
and motion controls from `patches/`. This keeps local builds independent of a sibling checkout.
When 7.1 is available, update all three `lumen7` pins and their release-age exceptions together,
remove only the two 7.0.0 patches and their entries in `patchedDependencies`, and refresh the lockfile.

Import Lumen styles once from `src/styles/global.css`, mount the default export from
`@santi020k/lumen-astro/runtime` once in `src/layouts/Base.astro`, use public Lumen components
instead of recreating their `ui-*` classes, and keep site-specific wrappers only when the published
package lacks a required semantic contract.

## Published setup and stable styling

The website follows the same one-adapter setup as Lumen's README. Keep the layer order in the
shared stylesheet so Tailwind utilities can override component defaults:

```css
@import "@santi020k/lumen-astro/layers.css";
@import "tailwindcss";
@import "@santi020k/lumen-astro/styles/foundation.css";
@import "@santi020k/lumen-astro/styles/themes/santi020k.css";
@import "@santi020k/lumen-core/styles/motion.css";
@import "@santi020k/lumen-core/styles/route-motion.css";
@import "@santi020k/lumen-astro/tailwind.css";
```

`Base.astro` imports that global stylesheet and mounts `UIPrimitives` once. Import each
primitive from its public component entry, for example
`import Button from '@santi020k/lumen-astro/components/Button'`. The package root
re-exports every component; Astro can follow that shared import when assigning
component styles to pages, linking unrelated styles on routes that never render
them. Direct imports keep the component styles with the routes that use them.
The named santi020k appearance owns colors. The site's own font faces and stacks live in
`src/styles/partials/base.css` and `tokens.css` ([theming](theming.md)).

The current site loads the foundation and named santi020k appearance. Astro primitives import
their component styles automatically. `src/styles/prose.css` explicitly imports the public
`styles/components/code-tabs.css` and `styles/components/table.css` entries because rehype
generates those controls without mounting Astro components. The code-tabs entry includes
Code, Tabs, Icon, and Textarea dependencies; `UIPrimitives` supplies scroll-cue styles.
Historical sites retain their own stylesheet entries.

| Contract                 | Website usage                                                                       |
| ------------------------ | ----------------------------------------------------------------------------------- |
| Public component props   | Variants and semantic element choices for cards, actions, metrics, and disclosures. |
| Semantic variables       | Site theme values and the documented `--ui-card-gap` layout override.               |
| Public `data-slot` hooks | Styling component parts, including print visibility for `SkipLink`.                 |
| Semantic roles           | Markdown `CodeTabs` styling through tablist, tab, and tabpanel roles.               |
| Application-owned state  | Search, sorting, navigation, share-sheet selection, and travel data.                |

Prefer these contracts over private component class names. Lumen provides presentation and
accessible interaction; the website retains its content rules, routing, logging, and recovery
policy. Use the [Lumen error-handling guide](https://github.com/santi020k/lumen/blob/main/docs/error-handling.md)
when adding a failure state, rather than inventing another alert or toast system.

## Page compositions

The v6 page compositions are documented in the
[Monochrome style guide](monochrome-style-guide.md). The v5 composition notes for the
homepage, Work, Portfolio, Projects, technology and blog indexes, and covers are kept in
[the archive](archive/v5-lumen-compositions.md); they name components that v6 removed.

Lumen primitives the v6 pages still compose:

- `/work/` counts up its numbers with `AnimatedNumber`; its career rows and the toolkit
  chips (`ToolChip`, shared with `/projects/`) are native links.
- The blog topic index uses `Input` and `Toggle` for search and sort; the technology index
  uses `Input` for its search.

## Project logo artwork

The current site's Lumen project uses the Open light mark from Lumen's v6 brand assets.
`src/content/project/lumen-ui/logo.svg` is the source; the 512px `logo.webp` preserves the
existing image contract for project cards and other collection consumers. The personal website's
own logo and the frozen `apps/v5` artwork remain separate.

After replacing the source with an approved Lumen mark, regenerate its raster and derived covers
from the repository root, then refresh the social images:

```bash
node --input-type=module -e 'import sharp from "sharp"; await sharp("src/content/project/lumen-ui/logo.svg", { density: 576 }).resize(512, 512).webp({ lossless: true }).toFile("src/content/project/lumen-ui/logo.webp");'
pnpm run generate:project-images -- lumen-ui
pnpm run generate:og
```

## Documentation and feedback

The repository README uses the site's generated OG hero and project artwork, with accessible
image descriptions and links to real routes. These images are artwork, not product screenshots.
Keep generated artwork under the existing OG pipeline rather than maintaining duplicate binaries.

Website bug reports collect a page or revision, expected and actual behavior, browser/device,
and relevant keyboard, screen reader, theme, zoom, and reduced-motion context. Content corrections
have a separate form. Reproduce a library-level issue against the installed Lumen package before
reporting it to [Lumen](https://github.com/santi020k/lumen/issues/new/choose); website-specific
composition and content reports belong in this repository. Security reports follow the
[private reporting policy](../.github/SECURITY.md).

## Current primitive migrations

- About composes native profile, working-mode, and personal-photo sections around
  existing Lumen links, Stat articles, and the shared TestimonialCard. Its natural
  hero portrait uses matching Astro responsive sources, preload, and profile metadata.
- About's organization **Named index** uses Lumen `Button` with the public `ghost`
  variant. The site owns the ruled index and responsive card selection; native
  button activation, pressed state, focus preservation, and script-free cards remain intact.
- Organization **Contour backdrops** are site-owned CSS decoration around optimized
  Astro logos. They consume `getProjectBrandStyle` and the fixed logo-paper token;
  Lumen continues to own the existing selection controls and icons.
- About's **Linked counters** compose bare Lumen `Stat` articles with `Link` and
  decorative `Icon` source captions. Three desktop columns become ruled margin rows
  on narrower containers; links navigate natively to the Work timeline and matching Void.GG sections.
  The deployment figure uses the same documented 60% faster-deployments result as Work.
- About's **Practice links** retain the collaboration ledger and add Lumen `Link`
  and decorative `Icon` captions to each authored lane. The typed profile data owns
  the chapter destinations; native links work without JavaScript and keep the
  surrounding article passive.
- Articles and projects share `ReadingContents`, derived from Smith's approved Chapter
  groups and Captioned chapters. It composes Lumen `Anchor` and native `Collapsible`
  chapters from `getReadingChapters`; sections without children remain direct links.
  Colon-separated chapter names retain their captions and named overview links.
  `ReadingChapterOpener` embeds the same component without a second panel or title
  in its closed mobile disclosure. Both layouts use the same heading data and runtime;
  CSS exposes one navigation at a time. The former `TocCard` implementation is removed.
  Articles opt into Chapter companion: the existing opener remains available within
  the story boundary and its caption follows that same `aria-current` marker. Its
  menu overlays the reading column without changing layout, uses a bounded scroll
  area, closes on section selection, and preserves native fragment history. Escape
  returns focus to the summary. Short viewports and script-free visits retain the
  normal opener; desktop and project navigation keep their existing placement.
  The custom element follows Anchor's public `aria-current` marker to reveal the
  current chapter without computing another scroll position. It preserves manual
  choices and focus, opens incoming hashes, and cleans up on disconnection. Only
  inner chapter disclosures follow reading position; the outer mobile opener stays
  reader-controlled. A single chapter starts expanded, and native links and details
  remain usable without JavaScript. See Anchor fragment navigation below.
  The site's reading page boundary also sets `font-size: 1rem` explicitly: in WebKit,
  relying on inheritance left descendant layout stale
  after root text resizing during client navigation, shifting native fragment targets. This
  keeps the existing native links and Lumen marker synchronized without another controller.
  The site disables CSS transitions under the operating system's reduced-motion
  preference, matching Lumen's local motion preference. Its universal 1ms fallback
  otherwise starts inherited font-size transitions that WebKit can defer until a
  fragment jump. Chromium can also defer rem-based header and frame spacing after
  text resizing, shifting reading targets or separating joined frames. A single
  override in `base.css` keeps their geometry synchronized; remove it when the
  shared reset no longer creates these implicit transitions.
- Linked technology counts use `ToolChip` (a native link); topic filters use the blog chips.
- The Projects technology snapshot composes Connected stack from an unstyled Lumen
  `Card`, one `AnimatedNumber` total, native linked lists, and a Lumen `Link` with a
  decorative `Icon` in its footer. The heading and count explanation replace the outer
  introduction and duplicate index action. Personal-project and technology totals come
  from the published collection. Scoped container queries reflow the featured and
  supporting tools without another controller; existing fragments remain available.
- History chapters compose Stacked sheets from an unstyled Lumen `Card` for the
  introduction and the existing `ButtonLink` archive action. The authentic Astro
  images remain outside the card; container queries reflow its metadata and copy.
- Developer Experience shipped systems compose System folio from unstyled Lumen
  `Card` and `ButtonLink` components with decorative `Icon` labels and arrows.
  Local styles own the soft header, aligned action rows, and narrow-container reflow;
  every case-study destination remains a native link without another controller.
- Series navigation uses Continuation fold: the Directional folio precedes a closed
  native Lumen `Collapsible` containing the Reading index. The introduction retains
  the current/total position as text. A named native navigation landmark and ordered
  list retain complete titles, current-step semantics, and navigation without JavaScript.
  Directional folio uses a separate named native navigation landmark for adjacent
  article links, with decorative Lumen `Icon` arrows and responsive open columns.
- `ProjectCaseStudy` composes Margin chapters from an unstyled Lumen `Card`, `Icon`,
  and an ordered list with semantic chapter headings. Its scoped container queries
  retain complete narratives and optional chapters in narrow or enlarged-text layouts.
- `ProjectPreviews` composes Gallery sheet with an unstyled Lumen `Card` around a
  semantic figure. Lumen `Image` retains Astro optimization and complete screenshot
  proportions; the caption and decorative number reflow through scoped container queries.
  Contextual gallery is authored inside the project's MDX chapter with a Markdown h3
  slot so Astro collects its actual navigation position. The component reads validated
  collection preview data and preserves the legacy gallery fragment.
  `ProjectPreviewViewer` adapts project assets to the shared `GalleryViewer`, built with Lumen
  `Dialog`, `DialogTitle`, `DialogClose`, `MediaViewport`, `Button`, and `ButtonLink`. Lumen owns native modal controls and focus
  return. The site custom element loads the full-size asset on demand, handles retry and
  aborts listeners on disconnection. It reserves the image ratio and keeps the controls
  inert while the image loads. A slow screenshot replaces the dots with a short fade
  unless the visitor has paused motion. The original-image link stays available until the public trigger
  binding is ready, preserving a useful no-JavaScript path. Modal shortcuts stay inside
  the viewer rather than opening site search above it.
  `ProjectComparison` reuses that viewer and its typed preview contract for Comparison
  spread. An unstyled Lumen `Card` groups two semantic figures with optimized `Image`
  captures. Scoped container queries stack the pair, and shared grid rows align their captions,
  images, and actions. MDX retains the existing comparison heading and source assets;
  no additional controller or comparison-slider runtime is introduced.
- `ProjectContextExhibit` pairs authored Markdown with a semantic figure and Lumen `Image`.
  Context exhibit keeps concept artwork small, labelled, and uncropped beside the reading copy;
  container queries stack it after the copy on narrow layouts. The image remains optimized and
  lazy loaded. Keep the original Markdown chapter heading outside the component for navigation.
- `ProjectClientMasthead` uses a semantic header and the existing Markdown heading slot.
  Client masthead separates the client name from its descriptive subtitle without changing
  the full accessible heading or its generated fragment. The sequence label and fine rule
  introduce each client chapter. It uses shared semantic tokens and no client runtime.
- `ProjectContextLead` groups the notes label, current project stage, authored heading, and
  introduction in a semantic section. It reads the existing project metadata and requires
  `notesLayout: context-lead`, which removes the generic layout preface. Markdown retains
  the heading and inline link; shared tokens provide the open composition without client code.
  All project entries use this opening, retaining every authored introduction paragraph
  without a second generic preface. See [project detail patterns](editorial/project-detail-patterns.md).
  The project layout inserts a native definition list below the original heading,
  using the shared reading-time helper and rendered chapter outline. Context lead owns its
  Reading brief typography and semantic colors; this passive composition needs no new
  Lumen control, client script, or manually maintained per-project counts.
- `ProjectSectionHeading` wraps an authored Markdown h3 with Section cadence typography
  and a decorative trailing rule. Inline heading content stays in normal text flow; long
  labels wrap without changing their names or fragments. Adjacent narrative paragraphs
  use the reading scale, while composed gallery and evidence headings keep their own styles.
  All projects use this component for ordinary narrative subsections; Markdown headings
  remain the source for chapter links and native fragment navigation.
- `rehypeArticleHeadings` applies Section cadence to current article body h2 elements at
  build time. Native headings, generated fragments, and inline links remain intact;
  a span keeps formatted titles together beside a CSS rule. The article prose container
  adapts the typography and rule spacing. Natural headings removes the decorative rule
  below 32rem of prose width and uses manual hyphenation so mobile titles have room for
  whole words beside the existing copy control. `ArticleSectionReferences` adds Section reference
  by moving server-rendered Lumen `CopyButton` controls beside these headings. It uses the
  local article URL and existing fragments, including syndicated posts. Controls remain
  hidden without JavaScript; native headings and contents links still work. The shared
  runtime owns clipboard handling, success/error feedback, and announcements. Placement
  runs idempotently on Astro page loads without a second clipboard controller or runtime.
- `ProjectIntentBrief` presents project goals as a named native list with continuous
  statements and accent opening phrases. The site owns the open rules and responsive
  reading scale; the authored Section cadence heading remains the source of its name
  and fragment. Native Markdown list-item slots preserve inline code and links; the plain-text data
  form remains supported. No replacement Lumen control or client controller is added.
- `ProjectCapabilitySpread` and `ProjectCapabilityEntry` compose product capabilities
  as a named native list with open ruled entries, decorative numbers, and h4 labels.
  They preserve authored MDX descriptions and inline code, use semantic tokens, and stack
  below 35rem of available width. No Lumen control or client controller is needed for this
  passive editorial composition; professional responsibilities and results retain Ownership ledger.
- `ProjectArchitectureBrief` composes a named native adapter list and authored definition
  rows for project technical highlights. The adapter lead is optional; projects without
  adapters render only their authored definitions. Site-owned container queries stack the package
  names and notes below 35rem. It retains Section cadence and the existing chapter fragment;
  this passive composition adds no client controller or replacement Lumen primitive.
- `ProjectEvidenceBrief` groups authored qualifications with named external references in
  an open semantic section. Lumen `Link` supplies safe new-tab behavior and `Icon` supplies
  decorative arrows. Keep the reference URLs and qualifications in the project content;
  each native link name includes its visible title and description without redundant ARIA
  overrides. No controller or new chapter heading is added.
- `ProjectConsumerTrail` composes the website-use examples with public Lumen `Link` and
  decorative `Icon` components. Authored example names and descriptions point to real
  internal destinations through native same-tab links. Site-owned styles provide open
  ruled columns, responsive stacking, and visible focus. The original migration guide
  remains authored Markdown with safe external-link attributes; no controller is added.
- `ProjectPrincipleClose` composes Lumen's closing principle and three audience benefits
  as an open native list with h4 labels. Semantic accent tokens distinguish the policy
  sentence, and container queries stack the perspectives below 35rem. The authored
  Section cadence heading retains its fragment; no new controller or Lumen primitive
  is needed for this passive editorial composition. Other projects reuse the existing
  first sentence as their lead with authored prose in the slot, without inventing audience groups.
- `ProjectStoryPair` composes curated related writing with native article headings and Lumen
  `Link` and `Icon`. Equal insets and shared CSS grid rows align both entries; container queries
  stack them at narrow widths. A single eligible post fills the row, and no eligible posts
  produce no section. Explicit collection references preserve editorial intent, while the
  shared resolver excludes drafts and scheduled posts even in development.
- `ProjectReleaseNote` uses a prominent current-release lead and a rounded (`--radius-mono`) pending-state
  note, with native Lumen links. Both states retain their authored availability qualifications;
  platform preparation and provider approval never become active publishing controls.
- `ProjectSynthesis` composes Synthesis spread with a named semantic section, a Markdown
  heading slot, and an open list of client perspectives. Container queries stack the
  perspectives before the shared takeaway. The original heading remains in chapter
  navigation; internal perspective labels do not add navigation entries or client code.
- `ProjectOutcomesCard` composes Impact rows with `Card`, `Icon`, and semantic lists,
  keeping original claims accessible. Chapter evidence places it once in the authored
  MDX chapter with a level-three heading and the legacy Outcomes fragment. It reads
  validated `impactMetrics` using `projectId`, with no sidebar copy or client relocation.
  Unified evidence keeps repeated claims in that single source; the optional `id`
  preserves a removed prose section's fragment alongside `#sidebar-outcomes`.
  Client caption keeps client attribution above the measured rows. Context trail
  uses inherit-style Lumen `Link` and decorative `Icon` inside a labeled native
  navigation region, with optional authored chapter fragments and no client script.
  Lumen reuses this trail for capabilities, technical highlights, and website examples,
  with its three existing fragments authored in MDX and native same-page navigation.
  Outcome chapter supplies Lumen's Markdown heading through the card's slot and
  `headingId`, allowing Astro's collected outline to populate both contents surfaces.
  The `#outcomes` heading labels the region; the wrapper retains `#sidebar-outcomes`.
  Other projects retain the default generated heading and existing fragments.
  Focus and Outcomes share small purple labels, right-aligned icons, and plain surfaces.
- Speaking, principle, testimonial, section-header, and project-sidebar surfaces use Lumen `Card`
  while retaining their site-specific composition and spacing.
- `ProjectTechnicalHighlights` composes Connected folio with unstyled Lumen `Card`, inherit-style
  `Link`, and decorative `Icon`. Authored Markdown headings preserve chapter navigation; grouped
  native links resolve canonical technology routes with per-project counts from cached content.
  Container queries reflow the ruled links without a client controller or extra navigation headings.
- Testimonial identities use Lumen `Avatar`; optimized Astro images remain slotted inside it.
- About recommendations reuse the existing unstyled Lumen `Card`, `Icon`, and
  `Avatar` through TestimonialCard. About-only styles create open two-column
  Reading rows that stack on narrow containers; complete quotes and author footers
  remain intact. The shared card and homepage keep their own presentations.
- About photos reveal one frame at a time under Lumen's `ScrollReveal` curtain;
  recommendations use `RevealGroup` with the shared slow slide-up entrance, 90ms
  stagger, and the default threshold. Reduced-motion and no-JavaScript content
  visibility remain owned by the existing Lumen runtime.
- Site-specific interface icons use Lumen `Icon` when Lucide provides the mark. Third-party brand
  logos remain on `astro-icon` because Lucide intentionally excludes brand assets.
- Reading layouts use Lumen `ScrollProgress` directly. Articles pass `targetId="article-content"`
  to measure the prose alone; project layouts retain document progress.
- `ProjectReplacementNotice.astro` composes Lumen `Callout`, inherit-style `Link`,
  and decorative `Icon` for the Successor spread notice in project MDX. The site
  owns its open context column, soft destination surface, responsive rules, and
  typography. The named aside preserves replacement guidance without adding
  article headings or client JavaScript.
- `ArticleUpdateNote.astro` composes Lumen `Callout` and `Icon` for dated article
  updates. The author supplies its title and Markdown body in MDX. Its labeled aside
  and native links work without JavaScript; ordinary Markdown blockquotes are unchanged.
- Travel uses `WorldMap` with `animated="assemble"`. The 404 number uses `DotShape`. A single
  `DotField` drifts beside the home contact heading with pointer interaction off.
- Search pairs `Skeleton pattern="dots"` with a translated loading message. In the WhatsApp button
  the `DotStatus` check means that WhatsApp opened. The page can't tell whether the message was
  sent, and browsers don't report a blocked tab, so there is no cross.
- `CoverSkeleton.astro` holds one template for slow thumbnails and gallery previews.
  Put `data-loading-cover` on a positioned frame with one image. Search adds the same static dots
  to thumbnails as it draws results. The image keeps its dimensions, priority and native loading
  behavior. The dots disappear on load or error. Only the Projects and Blog fans set
  `loadingPreview`, which marks the front link.
- Large article covers supply a local `ArticleCoverPreview` template. It gives Lumen
  `DotImage` a 96px inline WebP sample of the same artwork. The still, noninteractive
  dots share the picture's crop. Only a slow cover loads the drawing module. Its
  `bindLumenDotImage` cleanup runs on load, error or navigation.
- `MotionToggle` in the footer pauses motion everywhere. Site scripts follow it through
  `src/utils/motion-preference.ts`.
- Repeated card and content grids use Lumen `RevealGroup` for selector-loaded, tokenized motion
  with a built-in reduced-motion path.
- Article and email copy actions use Lumen `CopyButton`, including accessible success and error
  announcements. The share toolbar retains its site-owned controller because it also offers the
  platform-native share sheet on supported touch devices. Its copy and native-share actions use
  the server-rendered article permalink from `data-share-url`, the same URL as the social links,
  so address-bar queries, fragments, and preview origins are never shared.
- Package-manager `CodeTabs` (`src/components/article/PackageManagerCodeTabs.astro` and the
  markdown-time equivalent built by `src/plugins/rehype-lumen-code.ts`) share one consumer-owned
  `data-package-manager-code-tabs` attribute plus Lumen's public `data-slot="code-tabs"` hook
  as their styling root.
  `src/styles/partials/ui.css` and `src/styles/prose.css` style the tab list, tabs, and
  panels through `[role="tablist"]`/`[role="tab"]`/`[role="tabpanel"]` — Lumen's documented Tabs
  contract — instead of `CodeTabs`' private `.ui-code-tabs__list`/`__tab`/`__panel` implementation
  classes, which `pnpm exec lumen doctor` flags as unstable hooks. The generated markup retains
  Lumen's `ui-tabs` and `ui-code-tabs` base classes for its shared outer surface and compact code
  styling, plus `data-ui-tabs` for runtime behavior. Consumer CSS targets the data hooks and roles.
  Tab folio uses nested CSS grids to share the tablist and copy toolbar row while keeping
  panel and figure semantics intact. The visible Copy/Copied/Copy failed labels and shell
  prompt are decorative CSS content; Lumen supplies the accessible names and announcements.
  Package-manager panels opt into the same Scroll cue as standalone code. Lumen 5
  forwards `scrollCue` from `CodeTabs` to each `Code`;
  Markdown-generated groups reuse `createLumenScrollCue`. Lumen owns overflow detection,
  description IDs, hidden-panel updates, and navigation cleanup. Tabs refresh their
  cue visibility synchronously across selected and synchronized panels before scrolling.
  Fully visible triggers avoid an unnecessary native scroll transaction; clipped triggers
  retain native scrolling, including the root header clearance and clipping ancestors.
  Keyboard focus uses `preventScroll` so activation remains the single scrolling owner.
  Cue-bearing tab activation briefly suspends document scroll anchoring across the
  synchronized layout and two paint frames, then restores it. This prevents intermediate
  measurements from moving WebKit while retaining native scrolling for off-screen tabs.
  The shared five-row
  grid reserves optional recovery and cue rows without adding empty space.
  Narrow cards move the copy toolbar below the wrapping tabs. Script-free visits disable
  this grid and hide its headers so all commands remain readable in document order.
- Organization carousel controls use Lumen `Button` with `size="icon"` and `variant="secondary"`.
  The site retains its responsive pagination and focused-link visibility controller.
- Blog topic chips set `aria-current` on the selected topic and the All posts link, so
  they expose their current-page state.
- The resume print stylesheet hides Lumen's `SkipLink` through its documented `data-slot`
  attribute (`[data-slot="skip-link"]`) rather than the private `.ui-skip-link` class Lumen
  happens to render it with.
- Resume Margin index uses public Lumen `Link` with `variant="inherit"` inside a named
  navigation landmark and ordered list. Decorative numbers stay out of accessible names;
  native fragment links reach the four existing sections without a controller. The index
  is screen-only and is excluded from both PDF variants.
- `ResumeEvidenceNote` composes Lumen `Link` and a decorative `Icon` for each role's
  canonical portfolio destination. Detailed roles place it inside their impact rail;
  earlier roles use its compact presentation below their description. Native links
  need no controller, and the entire note stays hidden in both print variants.
- Resume Linked skills uses Lumen `Link` for published technology archives, preserving
  the Capability ledger and the authored labels. Unmatched skills remain plain text.
  Screen links and comma-separated print paragraphs derive from the same skill lists;
  Languages stays passive. REST resolves to the existing REST APIs archive.

## Intentional site-owned controllers

These stay app-owned by design rather than migrating to a Lumen primitive:

- `src/components/atoms/ButtonLink.astro` wraps Lumen's `ButtonLink` to keep the site's
  `primary`/`secondary`/`ghost`/`inline` action vocabulary. It uses Lumen's `unstyled` variant with
  the matching `btn-*` utility from `src/styles/partials/utilities.css`, and adds no pointer effect
  or client script.
- The header search trigger (Lumen `Button`, `size="icon"`) and `ThemeToggle` keep Lumen's
  semantics and behavior. `src/styles/partials/nav.css` replaces their default glass, glow, and
  hover-lift styling with the sculpted header action treatment and the shared header focus
  outline. The **Search cover** panel inside Lumen's fullscreen `Dialog` is site-owned:
  a tinted heading and inset field compose the existing `SearchField`, `Button`, and `Icon`
  primitives without changing the search controller. Its rem-based container queries compact
  the chrome for narrow, short, or enlarged-text viewports while the results list stays the
  only scroll region.
  `SiteSearch.astro` imports its typed controller from `site-search.ts` through a processed Astro
  script. The bundled module owns one set of lifecycle listeners and one lazy index cache across
  page swaps. A successful response, including an empty index, is reused until a full document
  load; failures refetch on the next open or through Retry. Index validation, ranking, topic
  suggestions, and recent-search normalization (five searchable, case-insensitively unique
  queries) live in `src/utils/search.ts`.
  Completed requests render the current input, including when a visitor edits a deep-linked query
  before the index arrives. Back or Forward that changes only the fragment and the controller's own
  `q` closes an open dialog and restores trigger focus unless the destination carries a searchable
  `q`; other query or path changes stay with Astro. Clearing an absent `q` leaves the URL untouched.
- `src/plugins/rehype-lumen-code.ts` hand-builds Lumen's `Code`/`CodeTabs` public DOM contract
  (`data-ui-code`, `role="tab"`/`"tabpanel"`, `data-value`, `aria-selected`) for markdown-rendered
  code blocks, because that content is produced by a Unified/Rehype pipeline outside the Astro
  component tree and cannot render the real Astro components directly. Its copy button mirrors the
  installed `Code` attributes (`data-copy-label`, `data-copy-copied-label`,
  `data-copy-error-label`, `title`, `data-state="idle"`), because the runtime restores the label
  from them after each copy and otherwise falls back to generic text. The prose stylesheet
  gives `[data-ui-code-copy]` a minimum 44px touch target without replacing its Lumen runtime
  or keyboard focus treatment. Its code-header `figcaption` resets prose caption margins so
  Tailwind Typography does not insert a blank strip above the header; ordinary figure
  captions retain their spacing. Code-copy buttons keep stable geometry during hover and
  press: Lumen's scale animation could send an enlarged-text edge tap to the header.
  Color, border, copy-state feedback, and keyboard focus remain available.
  Standalone article examples add the site-owned `data-article-code-folio` hook:
  a soft toolbar, a Lumen `code-xml` icon from the public icon registry, visible
  `copy-idle`/`copy-copied`/`copy-error` slots, and decorative line numbers.
  The original Shiki code children and authored line-number offsets remain intact.
  The Husky article uses the same fenced-code pipeline for its four standalone
  examples; package-manager groups retain the real Astro `CodeTabs` component.
  Imported source uses the site-owned `ArticleCode` composition. It builds a literal
  code node and runs the same Pretty Code themes and `rehypeLumenCode` adapter at
  build time. This keeps the approved Code folio header and line numbers in one
  renderer while preserving the Lumen copy and scroll runtime. Source notation
  comments remain literal, filenames are escaped, and imported cue IDs are assigned
  by Lumen when the assembled page is enhanced. No new dependency or client script
  is added. Use this composition for standalone imported article examples; the real
  `Code` primitive remains available outside that site-owned editorial context.
  Long standalone article examples use Example fold: the shared adapter emits
  Lumen's native `data-ui-collapsible` disclosure contract with a 12-line preview
  above the 24-line threshold. Full source stays in the disclosure and Copy uses
  its explicit public `data-copy-value`, even when collapsed. Each complete/preview
  region uses its own `data-ui-scroll-cue` root, so Lumen observes the visible region
  after native expansion without a site controller. Preview clones omit IDs to
  avoid duplicate authored fragment targets. Short snippets and tabs are unchanged.
  `ArticleExampleFolds` adds the approved Fold return enhancement with Lumen
  `Button` and `Icon`: a bottom action closes its native disclosure and returns
  focus and scroll to the summary. It moves the existing cue into a shared footer,
  preserving Lumen's region and description binding. Initialization is idempotent
  on Astro navigation; the action is absent without JavaScript and hidden in print.
  `ArticleCodeRecovery` listens to the public `ui:copy-error` and `ui:copy-success`
  events on article Code folios and package-manager tabs. It uses Lumen Button/Icon for a manual
  selection fallback, retaining Lumen's clipboard operation and timed feedback.
  Native Range selection covers the complete highlighted source; opening folded
  examples and returning focus are site-owned composition. The recovery persists
  until a successful retry or navigation. Package-manager tabs also clear recovery
  on the public `ui:tabs-change` event, including synchronized groups, and ignore
  delayed failures from hidden panels. Both Astro and Markdown-generated tabs reuse
  this controller and template. Project code remains outside the article scope.
  Scroll cue uses Lumen's shared `data-ui-scroll-cue` contract inside each standalone
  article figure. The runtime observes the existing code region and content, showing a
  footer and accessible description only on horizontal overflow. It cleans up on Astro
  navigation and preserves other descriptions. The website's custom element is removed;
  Lumen owns overflow guidance, copy, and code tabs.
  The patched controller measures every cue before it changes any and skips writes that
  would not change a cue, so a code-heavy article pays for one layout when it loads
  instead of one per example. It measures again when web fonts finish loading, using
  the `loadingdone` event rather than `document.fonts.ready`, which forces a style pass
  on every page. Keep the font event handling until an upstream release preserves it.
- Project prose lists use Ownership ledger. `rehype-project-ledger.ts` separates an authored
  leading `strong` from its explanation at build time, preserving links, code, nested lists,
  ordered-list metadata, and plain or fully emphasized entries. Only project content receives
  the project composition; native list semantics remain intact without client JavaScript. Root lists
  use neutral dividers and purple lead rules, with a single column when reading space is narrow.
- Article **Checklist ledger** reuses the project ledger composer and shared prose styles.
  `rehype-article-checklists.ts` applies it only to labeled lists inside checklist sections;
  ordinary article lists retain List rhythm. Native numbering, authored content, nested lists,
  and paragraph structure remain intact, with no component runtime or new dependency.
- Article Topics use the site-owned Margin topics composition: a named native `nav`,
  semantic list, public inherit-style `Link`, and decorative `Icon` primitives. Scoped
  container queries reflow complete topic labels and arrows while retaining their order,
  canonical archives, keyboard outlines, theme colors, and no-JavaScript navigation.
- Article hero actions use Series byline: the existing series context supplies its
  position and linked title, paired with a quiet public `CopyButton` in link style.
  Standalone articles keep only the copy action; syndicated articles retain their
  original Medium destination through an inherit-style `Link` with `newTab`.
  Site-owned rules provide the open row, responsive stack, and keyboard outlines.
  Lumen still owns clipboard feedback and the existing no-script rule hides inert
  copy controls. The Blog breadcrumb provides the archive destination.
- `ContentNotesHeader` uses the site-owned Margin preface composition: an open label
  and type margin beside a description rail. Plain metadata needs no interactive
  primitive or additional card surface. Lumen semantic tokens
  keep the rules and text consistent on project reading pages without Context lead.
- Article openings use the site-owned Margin lead composition with a plain format
  label beside the authored first paragraph. A build-time Markdown transform preserves
  inline markup and preceding update notes; scoped container queries stack the margin
  on narrow screens. Semantic tokens provide the rail and text colors. This passive
  composition needs no interactive primitive, card surface, or client controller.
- Article opening references use **Reference ledger**. Before Margin lead runs,
  `rehype-article-references.ts` groups explicitly labeled, standalone Related post,
  GitHub Repository, and Previous post links before the first chapter. It retains
  the original anchors, destinations, and external-link attributes. Repository
  names come from their existing GitHub URLs; no URL is invented or redirected.
  Lumen's public icon data supplies decorative waypoints and direction arrows.
  The article layout owns the responsive rows and semantic colors, with no client
  script or additional card surface. Inline links, annotated or formatted links,
  chapter references, and unmarked closing links stay in their authored positions. Margin
  lead skips standalone link paragraphs so the actual introduction receives emphasis.
  **Series connection** reuses that same renderer and article-scoped CSS for a final
  standalone Related series link. Its Markdown link title supplies the series name;
  the closing row says Another series under Related reading, while Continuation fold
  keeps the actual next chapter. This adds no component, controller, or duplicated style.
- `ShareButtons` composes Dispatch sleeve with Lumen `Card`, `Button`, and `Icon`:
  an invitation beside the main action and three native social links in a tinted footer.
  It keeps native sharing on supported coarse-pointer devices and clipboard copying
  elsewhere. Its visible label and accessible name say "Share link" for native sharing and
  "Copy link" for clipboard-only use. Cancellation preserves the idle label; fallback feedback
  returns to the label for the available action. Only one share or copy may run at a time;
  keyboard focus remains on the busy control, and leaving the article cancels its pending
  fallback and feedback. A separate live status announces results and manual-copy recovery
  without announcing the idle label when the button resets. The visible label and icons change
  at once, while the status is emptied and receives the result 100 ms later in a separate task,
  so a repeated identical result is never restored in the same task that cleared it.
- With JavaScript disabled, the document-head `noscript` stylesheet exposes every package-manager
  command and hides the unavailable tab, prose-copy, and Copy/Share link controls. Native contents links and social
  share links remain available. The fallback reuses the existing code panels; scripted visits keep
  Lumen's normal tabs, saved preference, and copy behavior.
- `src/plugins/rehype-readable-tables.ts` wraps Markdown tables in Lumen's `ui-table-wrap`
  surface (`data-slot="table"`). The native table and its headings remain intact inside a
  focusable region named from its caption or preceding heading. This lets keyboard users scroll
  wide tables in Safari as well as Chromium without client JavaScript. Table folio adds an
  opaque surface, asymmetric corners, a soft brand header, and a lightly tinted first column
  through the existing `data-prose-table` hook. Body cells wrap with a
  12-character minimum width, keeping explanatory sentences readable. Compact insets and wrapping
  headers below 18rem of container width keep complete cells readable with enlarged text.
  The four-column measurement table fits the desktop reading column and retains horizontal scrolling
  on narrow screens. Article tables opt into the same Lumen Scroll cue controller as
  code examples: a stationary “Scroll horizontally to compare” strip above the named
  viewport appears only while columns overflow. Project tables retain their existing markup.
  Lumen 5 supplies the opt-in Astro `Code` and `Table` API and runtime. The cue
  stays hidden without JavaScript, leaving native table semantics and keyboard scrolling.
  Its resize observer schedules cue updates in the next animation frame so showing
  the message cannot resize its observed viewport during delivery. Cancel pending
  frames on cleanup; this avoids WebKit resize-loop warnings when text or width changes.
  Anchored comparison keeps the article table's first column at the inline start during
  horizontal scrolling, using opaque cells and the existing first-column tint. Separate
  cell borders travel with the pinned labels. Below 12rem of table space (including enlarged
  text), labels scroll with the values so the pinned column cannot crowd out the viewport.
  This is article styling; project tables and the shared Lumen component stay unchanged.
  `tests/article/article-table-scroll-cue.spec.ts` covers resize, themes, text zoom, and navigation.
  `tests/archive/legacy-article-content.spec.ts` checks normal and enlarged text.
  Prose styles use site ink tokens for cells and Lumen's code foreground token for language badges in both themes.
- Article endings use Reader colophon. `CommentsSection` owns a semantic heading and
  open margin layout with a decorative Lumen `Icon` on its native GitHub reply link.
  Discussion fold reuses Lumen `Collapsible` inside the invitation: opening it loads
  Giscus, while scrolling past or focusing the summary does not. Closing preserves
  the widget and its draft; reopening does not load a second client. Direct `#comments`
  entry and client navigation open the fold. The existing controller retains theme
  synchronization and polite load errors, with a loading status until the widget
  signals readiness. The native GitHub link and no-script guidance remain available.
  Its mount aligns with the discussion column. Webmentions keep
  their existing conditional rendering between comments and sharing. The `colophon`
  variant of `ShareButtons` reuses its Lumen primitives, controller, and destinations
  with open rules and inline actions. No additional client
  behavior or external service is introduced.
- The share toolbar (see above) keeps its own controller for the native share-sheet fallback.

## Anchor fragment navigation

Lumen 5 activates a heading when it reaches the greater of `activationOffset` and the
native fragment landing line. The latter includes the root scroll padding and the heading's
scroll margin, so the marker tracks the fragment destination when root text is enlarged.
`tests/article/responsive-reading.spec.ts` checks the marker and heading clearance.

## Article prose typography

Direct article lists use List rhythm: the same responsive text size and relaxed
line height as paragraphs. Nested items inherit the scale. Native lists, numbering,
links, inline code, and component compositions remain intact without new markup.

Direct article h3 elements use Subsection cadence through the prose stylesheet:
smaller, medium-weight headings with spacing that keeps them attached to their
content. The existing article container controls the narrow layout. Native
fragments and the shared reading navigation remain intact without a transform.

Article inline code uses Code accent: the site's existing `font-code` token with
the established purple treatment. This article-scoped prose rule leaves Lumen's
fenced code and package-manager tab components unchanged.

Article composition also applies Reading measure through the site's prose styles:
top-level paragraphs and lists have a 40rem maximum inline size. Lumen code and table
surfaces, approved editorial treatments, and the reading layout retain their existing
space. This is a scoped typography rule, without a new component or runtime behavior.

## Article reading progress

Lumen measures the optional `targetId` in its document navigation controller and updates the
progress indicator and its accessible value. `Post.astro` targets only the authored prose,
excluding the hero, series navigation, comments, sharing, recommendations, and footer.

Progress begins when the prose reaches the root scroll-padding landing line and reaches
100% when the final line enters the viewport. A short article becomes complete once fully
visible; an empty target remains at zero. An absent or unresolved target preserves document
progress. Scroll, viewport resizing, font and content reflow update the same indicator;
resize observation reconnects when the runtime initializes after Astro navigation.

`tests/article/article-progress.spec.ts` covers completion, scrolling back,
enlarged text, both themes, reflow, short/empty content, client navigation, restored history,
and document fallback. No site-owned parallel scroll controller is introduced.

## Article quotations

Article blockquotes use Margin quotation through `rehype-article-quotes.ts`.
The build-time plugin retains the native blockquote and all authored children,
adds a decorative icon through Lumen core's public `getLumenIcon` API, and exposes
site-owned layout hooks for the margin and text rail. It only transforms current
article content, including nested quotes; project and archived prose keep their
existing treatment. It is idempotent and adds no client runtime. The site owns
the scoped responsive composition, while Lumen supplies the quote artwork.

## Article illustration captions

`rehype-article-figures.ts` runs after image unwrapping in the current site's Markdown pipeline.
It converts standalone article images with an authored Markdown title into native Caption spread
figures, retaining the same image node for Astro's asset transform. The title becomes a plain-text
caption, not an HTML string or tooltip. Descriptive alt text remains separate. Figure labels are
numbered per article; the decorative large number is hidden from assistive technology.
The site owns this editorial composition in `prose.css`. Inline images, linked images, existing
figures, project content and archives keep their own composition.

The same transform supplies ordered `articleFigureCaptions` in Astro's render metadata. The article
route validates that list and `ArticleFigureViewers` renders shared `GalleryViewer` instances outside
the prose, then places their existing controls below each caption. This lets the single Lumen runtime
bind before or after placement, without cloned controls or a second modal implementation. Gallery
viewer uses the same dialog, incremental zoom/pan controls, keyboard handling, load/error states, and focus
return as project previews. On demand it clones the already optimized article image, preserving its
source and alternative text; it does not request a separate image rendition or replace the inline asset.
Without JavaScript, the complete Caption spread illustration remains readable and inactive controls
stay hidden. Project viewers retain their direct-image fallback links and defer the full-size asset until opening.

## Route transitions

Route snapshot styling lives in `view-transitions.css`. Astro keeps its existing
navigation lifecycle and named article and project covers, cropping both cover snapshots to the
moving frame through the `cover-art` transition class; the site uses Lumen's public
`--ui-ease-emphasized` token for snapshot movement. Base calls Lumen's `bindLumenRouteMotion`
(`@santi020k/lumen-astro/route-motion`) with the site's options in `src/utils/route-motion.ts`
(`stripLocale` and numbered archive pages), so it marks each swap's direction on the destination
root (`data-ui-route-motion`, plus `data-ui-route-glide` when the header section changes).
`src/utils/__tests__/route-motion.test.ts` resolves the site's moves with the same options through
Lumen Core's pure `resolveLumenRouteMove`. The header's section links carry
`data-ui-route-section`, and Lumen Core's `route-motion.css` pans, rises, or settles the page
snapshots; `view-transitions.css` keeps the header dot glide and a plain fade for
unmarked transitions. Destination documents receive
`data-client-navigation` before the swap to suppress duplicate hero entrances and
the header logo's public draw/pop/reveal hooks. First-load animations remain intact.
The header DOM still updates on every route, keeping active links, responsive
menus, and search controllers current. It is not a persisted component.

## Code tab scroll compatibility

Lumen 5 owns tab selection, storage, passive synchronization, and the scroll safeguards
previously patched into 4.4.0. It settles cue visibility before scrolling, skips native
scrolling for a fully visible trigger, and briefly suspends scroll anchoring during layout.
It batches initial cue measurements and observes font load events once per document.
Lumen 7 retains these safeguards. Only the motion studio uses the 4.4.0 patch.
`tests/article/package-manager-scroll.spec.ts` covers distant synchronized groups.

## V5 theme and runtime migration

The root uses `data-theme="santi020k-light"` or `data-theme="santi020k-dark"`.
The existing ThemeProvider accepts legacy saved preferences and restores the named appearance
before navigation swaps and after asynchronous Lumen enhancement. Dark CSS selectors,
Tailwind's dark variant, controls, and Giscus synchronization follow this boundary.
See [theming](theming.md) for palette ownership and storage compatibility.

Keep the single public root runtime. It loads behavior chunks for matching page markup and
initializes them again after Astro navigation. Components carry their own styles, and the
runtime loads styles for controls it creates on demand. No application code calls
`LumenInitUiPrimitives` or synchronously queries a toast. If either is added, follow the
[v5 migration contract](https://github.com/santi020k/lumen/blob/main/docs/migrating-v4-to-v5.md).
Restore the root manifest, named catalog, lockfile, and theme migration together to roll back.

## Tall reveal groups

Reveals keep Lumen's default 0.15 threshold; no `threshold={0}` overrides remain. Lumen reports
every hundredth of visibility below the threshold and reveals an element taller than the viewport
once its visible part fills that share of the viewport, so rows already on screen in a long list
never wait for 15% of the whole list. Elements shorter than the viewport keep their ratio
timing, and a threshold the element can never reach shows it at rest. `tests/site/reveal-entry.spec.ts`
checks the tallest group (`/portfolio/` at 390 × 844 with 200% text), painted opacity, keyboard
navigation, and a desktop entrance that fills a fifth of the viewport.

## Motion and effects

- Scroll motion is Lumen first: `RevealGroup` and `ScrollReveal` (slide-up, rule, and curtain)
  for rows, rules, and frames; `SplitText` for section titles; `Parallax` for drifting covers;
  `AnimatedNumber`'s odometer for year marks; `Marquee` with scroll velocity on home; and
  `StatusDot` for live dots. Site rules keep their own color transitions on pills, text links,
  and filled rows while those elements reveal (`mono.css`, `mono-page.css`). Frames that hold a
  `Parallax` use `overflow: clip`, because a hidden box would become its scroll timeline.
- Page openings and sheet arcs run in CSS (`openings.css`, `mono.css`); GSAP's ScrollTrigger runs
  only for the home stage pin and the `/about/` chapters rail (`home-stage.ts`, `about-rail.ts`).

- Numeric homepage metrics and stack counts compose `AnimatedNumber`, with a stable screen-reader
  value and final content rendered on the server. Text-only statistics remain static.
- Topic sorting and technology filtering use keyed `MotionGroup` children. Site controllers retain
  ownership of sorting, search, focus, and result announcements.
- `@santi020k/lumen-core/styles/motion.css` enables native disclosure height transitions in supporting
  browsers. Unsupported browsers keep the native immediate toggle.
- Stack cards use a static mesh effect. The homepage hero combines an Astro image crop with
  Lumen's public `DeviceFrame` for the PostLens editor. A finite CSS entrance and native
  hover/focus styling connect these previews with their product links. Text and images remain
  fully opaque, actions remain immediately usable, and reduced motion and client navigation
  render the resting composition. There is no continuous animation or pause-control requirement.
- Featured-work Lumen and PostLens captures use `DeviceFrame` with Astro's optimized images and static
  screens without visible captions. Development and illustrative-data disclosures stay in the case studies.
  The existing Void screenshot retains its device frame in the case study. Illustrations such as Smith's commerce artwork
  remain unframed because they do not represent actual product screens.
- The travel notebook uses Lumen `WorldMap` with site-owned visit data. Charts and AI interfaces
  are absent because current content does not require them.

## Lumen migration notes

The v4 source migration currently requires no automatic rewrites in this Astro consumer.
Existing site cards own their spacing through utility classes and composed content, so
`src/styles/partials/ui.css` sets the public `--ui-card-gap` variable to zero to avoid adding
v4's default gap to those layouts. Explicit gap utilities still work. Media frames retain their
own clipping, and the root stylesheet and runtime imports remain valid. The Markdown adapter
assigns each scrollable code block a distinct accessible landmark name, because the v4 runtime
enhances these blocks as regions and repeated default names fail the article accessibility audit.
The build clears Astro's generated content store so changes to Markdown adapters regenerate
article markup instead of reusing HTML from the previous integration.

The travel page consumes the public `WorldMap` and `lumen-core/world-map-data` exports
from Lumen 7. See the [travel editing guide](editorial/travel.md) for map data.
Its Map folio groups the original native picker and zoom controls inside the same map root,
using a Lumen Card shell and decorative Icons. The website controls layout and DOM order;
Lumen retains the existing nodes, event handlers, live zoom status, and selection behavior.
The application initializer groups them once per page, preserving View Transition cleanup.

The registry rollout updates the catalog entries together and retains exact release-age
exceptions for the pinned Lumen 7.0.0, archived 5.3.0, and historical 4.4.0 packages
under the existing supply-chain policy. The lockfile
contains registry resolutions, and CV downloads are regenerated from the resulting build.
Run the migration audit, website gates, Playwright interactions, and mobile / desktop visual
checks after future upgrades. Use the website's Changesets process in `docs/deployment.md`;
reverting the coordinated dependency and consumer changes together is the rollback.

## Consumer styling cleanup

The local `ui.css` layer retains only source-used utility definitions, including the
shared focus-ring dependency; Lumen continues to own primitive defaults. Card spacing and Work metrics use public
`data-slot` hooks. About descriptions, testimonial authors, homepage icons, project
section eyebrows, and branded Work pills use consumer-owned attributes.

ThemeToggle uses the public sun and moon slots. TravelMap uses `world-map`,
`world-map-frame`, and `world-map-zoom-controls` slots, plus public `data-ui-world-map-*`
hooks for the viewport, countries, selection control, inspection, and highlights. Its plot,
selection overlay, and select-label wrapper still require scoped internal selectors because
5.0.0 does not expose matching public parts.

The product film adopts v5's deferred caption tracks, loading feedback, explicit retry, and
page lifecycle cleanup while retaining responsive sources, native controls, the transcript,
and the direct-file fallback. GalleryViewer uses `MediaViewport` for incremental zoom,
keyboard and pointer panning, and fit controls; the website owns optimized image loading,
retry, captions, and dialog focus. Both surfaces keep English and Spanish parity.
In 5.0.0, viewport actions retain their initial disabled styling after the runtime enables
them. A scoped `[data-ui-media-viewport-action]:enabled` rule restores opacity and pointer
events using native state; recheck this workaround when upgrading Lumen.

Reading, search, code-copy recovery, sharing, and sticky table columns retain their tested
local compositions. Editorial Code/Prose appearances are optional consolidation opportunities;
do not enable them over the approved styles without checking the resulting layout.

## Upgrade checks

After updating Lumen, run these package-owned checks before the website gates:

```bash
pnpm exec lumen audit-tokens src
pnpm exec lumen doctor src
```

Lumen 7 has no automatic source migration; follow its [migration guide](https://github.com/santi020k/lumen/blob/main/docs/migrating-v6-to-v7.md) and review `doctor`'s findings against
the actual rendered site. The source token audit should report no incompatible semantic variables.
Confirm one Astro adapter, one stylesheet boundary, and one runtime mount; generated `dist/`
styles are excluded from the source audit because minified selectors can produce false positives.

Audit source CSS under `src` so generated, minified files in `dist` are not mistaken for token
declarations.

The doctor reads every workspace, so it also reports `apps/v5`. Those errors are expected: the
archive stays on Lumen 5.3, where its icon imports from the Core root are correct. Resolve every
error outside it; the Lumen canary workflow applies the same rule.

Unused local Badge, FloatingBadge, Separator, SocialIconLink, MiniNote, PillCount,
ReadingProgressBar, and ParticlesBackground components were removed rather than duplicated in the
shared library.

## Shared footer editorial close

In v6 `SiteFooter` has one composition: the responsive directory and colophon, with
native directory, social, and legal links and the existing `ArrowExchange`. The
invitation and its unstyled Lumen `ButtonLink` contact row were removed once every
content route closed on the shared contact panel (`MonoContact`), so the footer uses
no Lumen primitive. The site owns the composition in `footer.css`; no extra runtime
is needed, and link feedback respects reduced motion.
