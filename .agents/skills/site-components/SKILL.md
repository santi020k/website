---
name: site-components
description: Choose an existing Astro composition (feature folders, shared atoms/molecules/organisms, page sections, layouts) before building new UI for this website.
---

# Site components

Use this reference when choosing an existing composition for this Astro website.
Read `docs/monochrome-style-guide.md` before visual work and inspect each component's
current `Props` interface before using it.

## Structure

Feature folders hold UI that belongs to one feature; put new feature-specific components there:

- `article/`: article and series pages, reading contents, code, sharing, comments, and webmentions.
- `project/`: project case studies, the project hero and sidebar, and project galleries.
- `search/`: the site search dialog and its controller modules.
- `technology/`: technology archive sections.
- `layout/`: the site header and footer.

Shared UI used across features stays in the atomic folders:

- `atoms/`: site adapters for Lumen buttons, links, typography, dates, and images.
- `molecules/`: composed content units such as section headers, cards, pagination, and forms.
- `organisms/`: page sections, stats grids, and the career timeline.
- `pages/`: compositions specific to Home, About, Work, Projects, Travel, and Speaking.

Data a page needs is loaded and shaped in `src/loaders/`, not in the page's frontmatter.

## Reuse the current compositions

| Need | Existing component |
| --- | --- |
| Homepage stage: name, statement, portrait | `pages/home/MonoHero.astro` |
| Homepage client work shelf that opens with the scroll | `pages/home/MonoWork.astro` |
| Homepage independent builds flight and showreel | `pages/home/MonoBuilds.astro` |
| Homepage numbered services | `pages/home/MonoServices.astro` |
| Homepage writing index | `pages/home/MonoWriting.astro` |
| Night contact panel closing a studio page (home, About) | `pages/home/MonoContact.astro` (styles in `styles/components/mono-contact.css`) |
| About stage, career chapters band, and sheet sections | `pages/about/About*.astro` |
| Monochrome labels, counts, pills, sheets, frames | `src/styles/partials/mono.css` utilities |
| Pointer crosshair and label pill on landing pages | `layout/SiteGuides.astro` (`guides` prop on `Base`; label from `data-mono-cursor`) |
| Hover text roll for link and pill labels | `atoms/RollText.astro` |
| Section heading inside a sheet | `molecules/MonoHeading.astro` |
| Article and project contents | `article/ReadingContents.astro` |
| Mobile reading contents wrapper | `article/ReadingChapterOpener.astro` |
| Supporting page opening (stage) | `molecules/MonoStage.astro` |
| Chapter index in a stage's `aside` | `molecules/StageIndex.astro` |
| Article and case-study opening | `molecules/DetailStage.astro` (`pages/post/PostStage.astro` fills it for articles) |
| Fan of cards in a stage's `scene` | `molecules/StageFan.astro` (cards from `src/loaders/stage-cards.ts`) |
| Article listings | `pages/blog/BlogPostIndex.astro` (newest post: `pages/blog/BlogLatest.astro`) |
| Case study index | `pages/portfolio/PortfolioRows.astro` |
| Independent project covers | `pages/projects/ProjectStack.astro` |
| Recommendations | `molecules/TestimonialCard.astro` |
| Personal principles | `pages/about/AboutPrinciples.astro` |
| Page shell | `layouts/Base.astro` |

Keep content selection in the existing collection utilities. Prefer Lumen primitives
for new interface elements, using the installed package's public props and slots.
Do not recreate retired card or portrait wrappers from old examples.

## Implementation rules

Use `@/` imports, typed Astro props, and `class:list` for conditional classes.
Keep the approved editorial grid, semantic tokens, one surface per content unit,
complete wrapping titles, and visible keyboard focus. Respect reduced motion.
Verify mobile and desktop in both themes; add behavioral coverage for interactions.
