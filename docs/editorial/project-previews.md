# Product previews

Project entries can add `previews.description` and up to four `previews.images`, each
with a relative `src`, descriptive `alt`, `title`, and `caption`. Use MDX to place
the gallery after the relevant chapter introduction and before its technical
subsections. Import `ProjectPreviews` from
`@/components/project/ProjectPreviews.astro` and render it with the collection ID:

```mdx
<ProjectPreviews projectId="smith-commerce">

### Inside the product

</ProjectPreviews>
```

The component reads validated preview data from the project collection and renders
complete, lazy-loaded images through Lumen's Astro Image component. The authored
level-three heading puts the gallery in the correct position and depth in the
reading navigation; caption titles use level four. Include one gallery per project.
The hero links directly to this chapter when both preview data and its heading are present.
Optionally set `previews.linkLabel` to identify the client or product in that link.
The `#inside-the-product` heading is the navigation target; the existing
`#product-previews` fragment remains available on the gallery region.

Smith places its gallery after the F.W. Webb introduction. PostLens and Lumen place
theirs after the introduction, before Goals. Projects without previews do
not gain a gallery or navigation entry. Keep annotations as visible text.
Do not crop interfaces, invent product screens, or use private customer content.

Each Gallery sheet offers View larger. The Gallery viewer opens the complete optimized
image and can show its full pixel dimensions for detailed inspection, including keyboard
panning. The title, alternative text, and caption come from the same preview entry.
Full-size images load only when requested; the control opens the image directly when
JavaScript is unavailable. Keep source resolution sufficient for inspection, and retain
the existing disclosure when refreshing images.

## Before and after comparisons

Use `ProjectComparison` for a pair of existing screenshots inside their owning chapter.
Pass a stable `id`, client `label`, short `context`, and `before`/`after` entries with
the same image, alternative text, title, and caption contract as Gallery viewer.
Import local images in MDX so Astro optimizes them. Keep the section's Markdown
heading outside the component to preserve its fragment and place in reading navigation.

Smith's Marcone section uses the existing `before.webp` and `after.webp` captures.
Comparison spread keeps both visible, stacks them in chronological order on narrow
screens, and reuses Gallery viewer for inspection. Preserve original captions and
metric attribution; these captures do not establish the current production state.

## Current sources

- The vdiff gallery and side-by-side view come from a local macOS build comparing this
  website with the published and local versions of Lumen UI. The mobile blog capture
  shows the change from “Menu” to “MENU”.
- Lumen's web preview shows the light Atlas workspace in Lumen 6. Its iPhone
  preview shows the release checklist in the SwiftUI playground. Both use sample data.
- The PostLens gallery and editor previews come from the local iOS simulator.
  See the [capture notes](../../src/assets/screens/README.md) for both products.
- F.W. Webb's `webb-home-desktop.webp` and `webb-home-mobile.webp` show Smith's
  storefront running locally with development content in a signed-out session.
  The captures use desktop and mobile layouts, with no customer account data.
  Sharp encodes the complete captures as WebP at quality 88; Astro creates delivery
  variants. The visible gallery description identifies the design as work in progress.
- Stickers by Santi020k uses the local Astro build of `stickers.santi020k.com`.
  Capture the Spanish home page at 1536 × 864 and the English preview at
  `/en/#sticker-emma-yo-no-fui` at 390 × 844 with the dark chat background selected.
  Both captures use a 2× device scale. Sharp resizes the desktop image to 1920 pixels
  wide and encodes both complete screens as WebP at quality 88.

PostLens 2 is available on iPhone and iPad. The gallery shows a redesign in
development. Keep the disclosure about generated sample photos, illustrative
scores and differences from the released app.
Refresh from the real application and retain the disclosure whenever fixtures are
used. Do not reuse private purchase or App Review screens.
