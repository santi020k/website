# v5 Lumen compositions (archived)

These notes come from `docs/lumen-integration.md` before the v6 Monochrome redesign. They
describe the v5 homepage, Work, Portfolio, Projects, technology and blog indexes, and cover
compositions, and name components that v6 removed (for example `PageHero`, `SectionHeader`,
`ProjectsGallery`, `PostsGallery`, `StatCard`, `PortfolioProjectSpotlight`, and the
technology ledgers). Read them as history; current guidance lives in
[Lumen UI integration](../lumen-integration.md) and the
[Monochrome style guide](../monochrome-style-guide.md).

## Reusing the v5 editorial components

Lumen 5 publishes installable Astro editorial, article reading, site search, and image
viewer recipes. The website keeps its existing compositions and owns its routing, content,
and application behavior.

The local Lumen repository's `packages/templates/README.md` and `package.json` identify
`@santi020k/lumen-templates` as a private workspace package for its gallery and metadata,
not an npm dependency for applications. Its documented distribution path is the public
CLI's `lumen add <recipe> --target astro`.

| Layer              | Examples from this release                                                                 | Reuse boundary                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Lumen primitives   | `Card`, `Link`, `Icon`, `Collapsible`, `Anchor`, `DeviceFrame`                             | Keep using the installed public contracts and one root runtime.                                    |
| Editorial recipes  | `CoverSpread`, `ContentNotesHeader`, `ProjectReplacementNotice`, `ShippedSystemCard`       | Candidates for an Astro recipe with explicit content props or slots and scoped semantic styles.    |
| Website adapters   | `ProjectsGallery`, `PostsGallery`, `PortfolioProjectSpotlight`, project focus and outcomes | Keep collection selection, URLs, status, ranking, claims, image policy, and project branding here. |
| Shared foundations | Theme colors, typography, focus, reduced motion                                            | Reuse Lumen and Theme; avoid exporting a copy of the website's global CSS.                         |

`CoverSpread` already shares the article/project composition. `ContentNotesHeader` already
shares the reading introduction, and `PolicyContactCard` shares policy invitations. Reuse
those implementations before introducing another wrapper. Different approved card designs
retain their own compositions: shared words such as “folio” or similar corners are not a
stable component contract. In particular, do not collapse their typography, media rules,
heading hierarchy, or narrow-container behavior into a large set of boolean props.

Before extracting a recipe, exercise it in a second concrete application. Replace the
website's collection imports, `@/` utilities, fixed IDs, routes, personal copy, and global
page selectors with a small explicit input contract. Prove two instances can coexist and
check light/dark themes, narrow containers, enlarged text, keyboard focus, and reduced
motion. Keep Astro image handling in the adapter and avoid making React or Elements depend
on `astro:content`. Add other framework targets only when their consumers are identified.

The website has a source-available license; Lumen uses MIT. Moving selected original code
into public recipes requires an explicit licensing decision. Personal writing, photographs,
resume data, client logos, and screenshots are not recipe assets. A separately versioned
package becomes useful only if real consumers need synchronized fixes and have a stable
shared API; if that need emerges, a patterns-oriented boundary fits this work better than
`lumen-cards` or a second brand token package.

## Current cleanup boundaries

`ProjectsGallery` now has one editorial presentation, shared by the Projects page and
technology archives. Its retired default branch and related styles are removed, along with
the unused `ProjectSidebarCard`, generic scope/featured metadata, top-tag shortcut, old
Uses data, unused style utilities, and unused project surface-foreground calculation.
The remaining metadata and contrast helpers still support live routes and regression tests.
The unused optional cover gradient and the old Pill link/count/hash props are also removed.

The `--radius-sheet` and `--radius-folio` tokens centralize two repeated four-corner shapes
within an initial set of nine project, system, and policy components. Other components retain
their existing literals, even where values match; this is a scoped adoption, not a site-wide
shape migration. Their selectors, cascade position, padding,
media queries, and container queries remain local. Reading-rail and Work compositions under
active development retain their current rules.

`src/utils/responsive-image.ts` shares aspect-ratio calculation, width limits, candidate
deduplication, and sorting across `HoverableCover`, `PostsGallery`, and `BlogHero`.
Consumers retain their own image candidates, loading priority, formats, descriptions,
and `sizes` values. `TechnologyPillGrid` uses one ledger renderer for its two groups,
preserving the always-present featured group and optional supporting group.

## Statistics

Homepage metrics use Lumen `Stat` directly with `variant="bare"` and `as="article"` to create
a quiet typographic strip. Other metric cards use `src/components/molecules/StatCard.astro`.
The shared card composes `Stat` with `variant="bare"`, the public label slot, a decorative
Lumen `Icon`, and the existing `AnimatedNumber` for numeric values. Site-owned styles
provide the approved sculpted surface, shaped corners, and responsive hierarchy.
Pass an explicit icon and separate prefixes or word suffixes when needed; preserve full
text values and the numeric component's server-rendered accessible value.
The homepage project surfaces use `Card` with
`variant="unstyled"`, and its actions use `ButtonLink` with `variant="unstyled"` so the shared
semantics remain intact while the site owns its visual composition.

## Work page composition

The Work page follows the solid editorial canvas of the homepage and navbar: generous
spacing, Montserrat headings, fine dividers, and a purple emphasis. Its Experience first
opening uses the shared solid `ButtonLink` for a native jump to `#experience-heading`.
Open resume and LinkedIn remain secondary destinations, grouped so they wrap together
below the primary action when space is limited. LinkedIn keeps its external-link contract.
Its four-column results row uses Lumen `Stat` with `variant="bare"`, with figures above
their evidence captions; technology links use `SculptedTag`. The ledger becomes two
columns and then full-width rows as available space narrows.
Toolkit lanes group the same 18 interest-ranked technologies into Web foundations,
Mobile, Data & state, and UI systems. Counts and destinations remain collection-derived;
retain interest order within each lane. Omit empty lanes and show uncategorized highlighted
technologies under Other tools so changing the ranked selection cannot silently hide links.
The numbered headings sit beside the tags on wide screens and above them in narrow
containers. The groups add semantic headings and lists without client JavaScript.
Evidence captions use unstyled `ButtonLink` below each supported statistic's description.
The role and technology counts jump to their Work sections; named project captions link
directly to the relevant case-study chapter. Keep the articles passive and link only
the caption. Omit a caption when the claim's source has not been confirmed.
`CareerTimeline` uses Lumen `Timeline` for its ordered list and one unstyled `Card` per
linked role. A site-owned date rail and connector frame open, ruled rows without
styling private TimelineItem internals. Each role retains its complete description,
technologies, chronological dates, and keyboard-accessible case-study link. Its scoped
styles own the card and responsive date rail; Work page styles own only the page composition.
Collection-owned company marks use optimized Astro Image and their declared logo
surfaces in equal 3:2 panels beside the heading on desktop, then beside the date
on mobile. Extremely narrow containers stack them above the heading. Scoped optical
adjustments account for source transparency without altering brand assets. All marks remain
decorative because the company heading names the destination. The three newest roles
keep their full status treatment. Later completed roles use smaller headings, tighter
spacing, and no repeated status masthead; active roles stay full. Both densities share the same Lumen components,
company hover colors, and continuous left rail. Connector endpoints account for the
next row's year size so the density transition does not interrupt the line.
Career close ends the toolkit with two named destinations: the resume and the full
technology index. Each uses a public Lumen `Link` around an unstyled `Card`, with a
heading-based accessible name and one decorative arrow. Preserve the project-count
explanation above this navigation; use the named technology destination instead of
the earlier numeric remainder link. These native links need no client controller.

## Portfolio cards

The Portfolio opening uses **Case study paths** in `PageHero`'s existing
`after-description` slot. Lumen `Link` and decorative `Icon` arrows provide native
fragment navigation to the two focusable collection sections. The page owns the
ruled two-column layout, responsive stacking, collection-derived counts, and quiet
work-history footer. Both collections remain visible; no filtering controller or
shared hero variant is added.

`PortfolioCollectionHeading` composes **Editorial bridge** from a semantic header,
collection-derived count, two-line accented headline, description, and Lumen `Link`
with a decorative `Icon`. The shared site component owns the open ruled layout and
container-responsive stacking. Both collection destinations remain native links;
the treatment adds no client JavaScript or shared Lumen variant.

`PortfolioProjectSpotlight` uses an unstyled Lumen `Card` and one named native link covering
its artwork and overlapping content sheet. Keep the readable content outside the link so
screen readers can browse it separately from the concise destination. Lumen `Badge` carries project status and `Icon`
provides the decorative action arrow. Site-owned styles define the layered editorial
composition, responsive crop and overlap, and project-colored hover/focus treatment.
The same component serves featured and supporting portfolio projects without client JavaScript.
Its **Evidence ledger** outcomes remain a semantic list within the existing sheet:
an accent margin rule, a quiet label, and either an emphasized numeric result or
readable qualitative prose. Shared metric formatting preserves attribution and
qualifiers; no new Lumen primitive, nested card, or additional link is introduced.

`RelatedProjectCard` composes a separate Continuation shelf for project detail pages:
an unstyled Lumen `Card`, optimized Astro `Picture`, and decorative Lumen `Icon`.
Its small artwork, title, role, complete description, and ruled action use one named
native link and the existing project-color helpers. Scoped container queries handle
narrow cards and enlarged text; it adds no client JavaScript. Related-project ranking,
ordering, destination URLs, and the Chapter tab shelf header remain in the page layout.

## Sculpted tags navigation

`SculptedTag` composes public Lumen `Link` with `variant="inherit"` and site-owned label
and count spans. Blog filters and related-topic shortcuts, Projects category shortcuts,
and Work technology links share this treatment without changing other Pill consumers. The count slot supports the Blog All posts icon.
The existing Astro navigation controller keeps topic selection, focus, and page position intact;
the layout wraps on mobile and desktop and requires no additional client JavaScript.

The Projects opening uses **Purpose first**: its existing `SculptedTag` navigation
moves into the signature hero, with live purpose counts and native fragment links.
The site owns the brand-soft opening treatment and responsive footer; the existing
Lumen `ButtonLink` retains GitHub's external-link contract. No new controller is
needed. The catalog's project selection, ranking, fragments, and schema are unchanged.

The category headings compose **Chapter links** from the shared `SectionHeader`,
native navigation lists, Lumen `Link`, and decorative `Icon` arrows. The Projects
page owns the ruled layout and responsive stacking. Each heading links to the other
nonempty purpose groups using the catalog's IDs and counts; existing focusable
section anchors work without additional JavaScript. A single category needs no links.

The optional `ProjectsGallery.productFirst` applies **Product first** on Projects.
Its neutral body reuses the existing gallery layout. Lumen `ButtonLink` with
`newTab` renders the named external destination, and `Link` renders the quieter
case-study action. `getProjectPrimaryDestination` supplies the existing URL and
website, archive, or repository label. Missing destinations omit the external action.
Technology archives keep the default single-link card and Matched stack behavior.

## Technology index search

`TechnologyEvidenceLedger` replaces the index's four statistics with **Evidence ledger**
and the existing sculpted character: one unstyled Lumen `Card` with a brand-soft total
and a native `Link` to the most recurring technology. The site owns the joined layout,
shaped corners, wrapping type, and inset keyboard outline. Counts use
`getTechnologyEntryCounts`, which counts each canonical technology once per entry
and breaks equal counts by slug. The summary retains full-portfolio scope while the
catalog is filtered. No extra animation or client behavior is added.

Technology archive openings use **Evidence index**, composed from the shared
`PageHero` after-description slot and public Lumen `Link` and `Icon` primitives.
Counts link to the existing rendered section headings; empty categories are omitted.
The site owns the ruled responsive layout and quiet escape links. Native fragment
navigation works without JavaScript, and the old closing statistics are removed.

`TechnologyArchiveChapter` supplies the site-owned **Evidence chapters** composition
for each gallery introduction. Semantic headings retain their fragment IDs; count
labels come from the rendered groups. Its scoped responsive styles use the shared
semantic tokens, while `ProjectsGallery` keeps the existing Lumen card composition.

The optional `ProjectsGallery.matchedTechnology` enables **Matched stack** only in
technology archives. Canonical slug matching moves the selected technology first,
deduplicates its aliases, and keeps at most three labels. A public Lumen check `Icon`
and semantic colors identify the match within the existing card link. Its accessible
prefix adds context without replacing the link's visible name or adding a nested link.
Keep the archive list unnamed so its technology labels remain in the wrapping link's
accessible name; an `aria-label` on that list would replace them during name computation.

`TechnologyStackConnections` supplies the **Stack connections** archive ending using
native Lumen `Link` and decorative `Icon` primitives. `getTechnologyConnections`
derives shared-entry counts from the visible published entries, deduplicates aliases
by canonical slug, and excludes the selected technology. The site owns the open
heading, ruled grid, responsive wrapping, and closing navigation. Links work without
JavaScript; archives with no connections omit the section.

The index opening uses **Catalog first**: a compact `PageHero`, the existing Search
dock immediately after its introduction, and native Lumen `Link` shortcuts to Core,
Regular, and Selective. Group counts and recurrence thresholds use the same data as
the catalog below. Quiet Work and Portfolio links follow the shortcuts. Filtering
hides the shortcuts while a query is active, preventing links to hidden groups;
clearing it restores them. Group headings retain their fragment IDs and accept
native fragment focus. No additional runtime is introduced.

The **Search dock** composition keeps the existing Lumen `Input` and technology
controller in the compact `PageHero` after-description slot. Its native label, decorative `Icon`,
and live count form one shaped search surface. The count and unit update inside an
atomic live region, retaining the full existing result sentence for screen readers.
The count compartment moves below the input on narrow containers. The original
empty state and technology destinations remain authoritative.

Active technology searches use **Match ledger**: a named list under a query heading,
with technology, recurrence group, portfolio-entry count, and a decorative arrow.
The existing controller moves matching Lumen `Link` rows into the result list;
it does not clone links or introduce a second dataset. Clearing the query restores
every row to its original Margin catalog group and order. Counts retain their
per-entry meaning, including work and community. Query headings use `textContent`,
and the live count and input focus remain stable. Without JavaScript, the complete
server-rendered grouped catalog remains available.

The technology index ending uses **Evidence paths**: three Lumen `Link` rows with
native Work, Projects, and Blog destinations, plus decorative Lumen `Icon` arrows.
The site owns the editorial header, rules, responsive number/copy placement, and
focus treatment. The existing section fragment stays stable; no client controller
or additional card primitive is needed.

## Blog topics search and sort

The **Search folio** panel composes an unstyled Lumen `Card`, a labeled `Input`,
decorative `Icon`, and controlled `Toggle` buttons in a named sort group. Site-owned
styles provide the sculpted frame, full-width search field, and quiet footer.
The existing topic controller owns filtering, sorting, focus retention, and result
announcements; `aria-pressed` is the single source for the selected sort treatment.
The options wrap into separate shaped buttons when space is limited, including at
enlarged text sizes. No new client controller is introduced.

## Cover image fallback

Lumen 5 exposes Astro Picture's `fallbackFormat` on `CoverImage`. Project galleries
and detail covers use `fallbackFormat="webp"` to keep AVIF sources with a responsive WebP
fallback. The isolated render regression in `scripts/js/__tests__/cover-image-render.test.ts`
checks both opt-in and default output. `tests/site/site-resources.spec.ts` checks image responses.

## Article and project cover composition

`CoverSpread` owns the shared editorial grid used by `PostHero` and `ProjectHero`.
Landscape article artwork and project covers opt into the local
`HoverableCover` wrapper's `unstyled` prop, which removes only the wrapper's rounded frame
and shadow; Astro still supplies native dimensions, AVIF/WebP sources, loading priority,
and article view transitions. Project covers share a `project-cover-<id>` transition name with
their portfolio, project-index, and related-work cards, and preserve their native aspect ratio. Square and portrait articles retain Lumen's contained `CoverImage`.
The default wrapper remains unchanged. No new client runtime is needed.
