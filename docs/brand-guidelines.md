# Santi020k — Brand Guidelines

**Version:** 3.8 · **Last updated:** December 2026 · **Owner:** Santiago Molina (@santi020k)

> Single source of truth for the visual identity, voice, and implementation standards of the personal website and all related materials. Keep this document up to date whenever design tokens, components, or brand direction change.

v6 (Monochrome) sets every route in Inter on white and whitesmoke, with ink type, fine
rules and parenthetical labels. Violet appears in the logo, interactive states and editorial accents. The
[Monochrome style guide](monochrome-style-guide.md) is the authority for v6 layouts, type
sizes, primitives, and motion; this document keeps the brand identity, voice, palette roles,
and implementation standards. The v5 sculpted guide is archived in
[`archive/v5-sculpted-style-guide.md`](archive/v5-sculpted-style-guide.md).

---

## Related Skills

These `.agents/skills/` documents expand on specific areas of this guide:

| Skill | Scope |
| :---- | :---- |
| [`web-design`](../.agents/skills/web-design/SKILL.md) | Design tokens, component patterns, animations, dark mode |
| [`seo`](../.agents/skills/seo/SKILL.md) | Meta tags, structured data, sitemap, Core Web Vitals |
| [`accessibility`](../.agents/skills/accessibility/SKILL.md) | WCAG 2.2 AA, ARIA, keyboard navigation, native JavaScript patterns |
| [`marketing`](../.agents/skills/marketing/SKILL.md) | Copy, CTAs, blog strategy, social media |
| [`brand-guidelines`](../.agents/skills/brand-guidelines/SKILL.md) | This document — generation and maintenance |

---

## Table of Contents

1. [Brand Identity](#1-brand-identity)
2. [Logo](#2-logo)
3. [Color System](#3-color-system)
4. [Typography](#4-typography)
5. [Spacing & Layout](#5-spacing--layout)
6. [Imagery & Icons](#6-imagery--icons)
7. [Component Patterns](#7-component-patterns)
8. [Motion & Animation](#8-motion--animation)
9. [Voice & Tone](#9-voice--tone)
10. [Accessibility Standards](#10-accessibility-standards)
11. [Marketing & Content Strategy](#11-marketing--content-strategy)
12. [Technical Standards](#12-technical-standards)
13. [Social Presence & Navigation](#13-social-presence--navigation)
14. [Do's & Don'ts](#14-dos--donts)
15. [File Reference](#15-file-reference)
16. [Version History](#16-version-history)

---

## 1. Brand Identity

### Overview

| Property | Value |
| :------- | :---- |
| **Name** | Santi020k |
| **Full name** | Santiago Molina |
| **Handle** | @santi020k |
| **Role** | Engineering Leader & Full-Stack Architect |
| **Experience** | 12+ years — React, TypeScript, Architecture, Automation |
| **Specialisation** | Resilient systems, technical leadership, and developer experience |
| **Location** | Medellín, Colombia · Remote worldwide |
| **Contact** | [hi@santi020k.com](mailto:hi@santi020k.com) |
| **Profiles** | [LinkedIn](https://linkedin.com/in/santi020k) · [GitHub](https://github.com/santi020k) · [Medium](https://medium.com/@santi020k) |
| **Availability** | Open to tech lead, full-stack, and engineering leadership roles |

### Personality

The brand sits at the intersection of technical depth and human approachability — a senior developer and leader who shares what they know without ego, focusing on calm systems and clear delivery.

| Attribute | Description |
| :-------- | :---------- |
| **Approachable** | Personal and direct in tone. "Engineering leader sharing what they know" — not corporate marketing speak. |
| **Modern** | Current with web standards. The stack choices (Astro, native JavaScript, Tailwind v4) reflect this deliberately. |

### Target Audience

Developers, potential collaborators, recruiters, engineering teams, and the broader web and open-source community.

### Brand Promise

The site itself demonstrates the engineering values it talks about: fast, accessible, resilient, and well-crafted.

---

## 2. Logo

Parallel pairs the violet `>_` tile with `santi020k.` in Inter. The cursor cut follows the
lower arm of the chevron. Its flat top starts under the tip of the chevron. On the 80-unit
tile, the prompt spans 40 units vertically and both shapes end at y = 59. The smaller
favicon opens the gap and fits the cursor to two rows of pixels at 16 px.

The prompt and cursor
use the stage color in light mode and white in dark mode. Forced colors use the system
canvas and text colors. The wordmark ends with a violet period.

| Surface | Source |
| :------ | :----- |
| Header | `src/components/atoms/AnimatedLogo.astro` and `src/components/layout/SiteHeader.astro` |
| App icons, structured data, social cards and films | `@santi020k/theme/assets/logos/logo-square.svg` |
| Browser icons | `@santi020k/theme/assets/favicons/favicon.svg` |
| Downloadable wordmark | `@santi020k/theme/assets/logos/logo-santi020k.svg` for light surfaces and `logo-santi020k-dark.svg` for dark surfaces, also available as PNG and WebP |

### Usage Rules

| ✅ Do | ❌ Don't |
| :---- | :------- |
| Keep the prompt and cursor white in shared assets | Use a dark prompt on the violet tile |
| Place on white, light, or dark backgrounds | Place on mid-tone backgrounds that reduce contrast |
| Scale proportionally with `width` and `height` attributes | Stretch, rotate, or distort |
| Maintain clear space on all sides | Crop or crowd the mark |
| Use `--brand-solid` for the header tile | Recolor the tile to match a project |
| Exchange the tile's white and violet on social posters where violet falls below 3:1 | Use the light mark where the violet tile is already legible |
| Wrap in an `<a>` with `aria-label` when used as a home link | Add drop shadows, borders, or glows |

---

## 3. Color System

The palette follows Lumen 7's `santi020k-light` and `santi020k-dark` appearances on
`<html>`, generated from the shared Theme website palette. The selective Astro foundation and santi020k theme styles own
colors; `src/styles/partials/base.css` declares the font faces. Site-only shapes, shadows, and
animation tokens live in `src/styles/partials/tokens.css`. See [theming](theming.md).

**Rule:** Always use semantic CSS custom property tokens in components — never hardcode hex or raw HSL values.

### Brand Primary

| Role | Token | Source |
| --- | --- | --- |
| Brand text | `--brand` | Named Lumen appearance; dark text uses the readable accent shade. |
| Filled brand surface | `--brand-solid` | Named Lumen appearance; pair with `--on-brand`. |
| Interactive emphasis | `--accent` | Named Lumen appearance. |
| Decorative glow | `--glow` | Website alias of `--accent`. |

### Semantic Tokens — Light Mode

Lumen owns the raw HSL values and the adapter's Tailwind bridge maps the color utilities.
Use `--canvas` for page backgrounds, `--surface` / `--surface-muted` / `--surface-strong`
for surfaces, `--line` for dividers, and `--ink` / `--ink-soft` / `--ink-muted` for text.
The website's `--theme-bg` remains an alias of `--canvas` for existing backdrop styles.
Local site extensions live in [`src/styles/partials/tokens.css`](../src/styles/partials/tokens.css).

### Semantic Tokens — Dark Mode

| Role | CSS sources | HSL (raw) | Usage |
| :---------- | :------------------ | :------------ | :---- |
| Page background | `--theme-bg` → `--color-canvas` | `258 41% 8%` | Deep purple-tinted canvas |
| Surfaces | `--surface`, `--surface-muted`, `--surface-strong` | see tokens file | Elevated UI |
| Text | `--ink`, `--ink-soft`, `--ink-muted` | see tokens file | Hierarchy |
| Brand | `--brand`, `--accent`, `--glow`, `--brand-soft` | see Brand Primary table | Same semantics as light |

### Opacity and overlays

Use semantic tokens first. For translucent brand or border effects, prefer Tailwind opacity modifiers on those tokens (for example `border-brand/25`, `bg-brand/10`, `text-ink-soft`) rather than ad hoc hex values.

### Contrast Requirements (WCAG 2.2 AA)

| Text size | Minimum contrast ratio |
| :-------- | :--------------------- |
| Body text (< 18px regular, or < 14px bold) | 4.5 : 1 |
| Large text (≥ 18px regular, or ≥ 14px bold) | 3 : 1 |
| UI components and focus indicators | 3 : 1 |

Verify all new color pairings with a contrast checker before shipping.

### Project brand palettes

The site-wide purple remains the identity for navigation, page-level calls to action, focus
states, and Santiago-owned brand surfaces. Project cards, project detail accents, logo stages,
and generated project artwork use the palette declared by that project instead. This gives each
project a recognizable visual world without fragmenting the surrounding site.

Every project frontmatter entry defines three six-digit hexadecimal source colors:

```yaml
brand:
  primary: "#00cfe8"
  secondary: "#21c7bd"
  surface: "#071525"
```

| Role | Purpose |
| :--- | :------ |
| `primary` | The project’s most recognizable color. Used for glows, borders, status dots, and interactive emphasis. |
| `secondary` | A supporting brand color. Used in gradients and generated-image depth. |
| `surface` | The project’s preferred dark stage. Used behind logos and as the base of generated cover artwork. |

`src/utils/project-brand.ts` converts the source palette into scoped custom properties and derives
readable variants for the light and dark canvases. Project title gradients validate both endpoints
and sampled colors between them against the WCAG AA 4.5:1 text threshold. Text must use a readable
variant; unadjusted project colors are reserved for decoration unless their contrast has been
verified.
The image generator treats the declared palette as authoritative and only extracts a logo color
as a fallback for legacy fixtures.

Generate project artwork with `pnpm run generate:project-images` (optionally followed by project
slugs). It reads Markdown and MDX entries and preserves each source logo. Bulk generation
checks and preserves standalone covers, including those with a separate logo for the index.
Entries with generated variants, a mark or a logo scale use the artwork generator.
Naming a project explicitly requires a logo and can replace its existing cover.
Horizontal and portrait
covers (v6, "Halo") set the mark on a dark field in the declared brand surface, lit like a studio
set: the brand color glows from behind the mark, one thin ring (the site's single curve) circles
it, the corners fall off to shadow, and the mark casts a soft shadow of its own shape. A fixed-seed
grain keeps the dark gradients from banding, so regenerated covers stay byte-identical. Everything
is centred, so 16:10 frames, 3:4 chapter cards, square cards and the scrims, chips and stacked cards
laid over a cover's edges all keep the same picture. Covers are always dark; thumbnails light the
logo on their right instead of the middle. Every mark gets the same box area (27% of the central square) so app tiles, badges and
symbols carry equal weight; sparse marks grow slightly (up to 15%), and the bounds stay within 84% by
66% of that square. Scale the visible artwork, excluding transparent canvas padding, and rasterize
SVG sources at cover resolution. `coverImage.mark` names cover-only artwork: Datagran, Justbit,
Nebular, PADS, Smith Commerce, TEDx Medellín, Void, Optic Power and X Games use square app-icon tiles
built from their own symbol (or wordmark), traced to vector, so every cover shows a tile. `logo` and
`logoSurface` keep serving the logo rows. A light-surface logo without a `mark` sits on a whitesmoke
plate. `coverImage.logoScale` (0.75 to 1.5) remains an optical correction for marks the area rule
misjudges. Thumbnails retain project metadata for their standalone and social-image uses, over the
same scene.
The editorial Projects gallery uses the text-free horizontal artwork for every card; project
titles, descriptions, and technologies remain in the accessible HTML below each image.
On project detail pages, omit the duplicate cover caption and its supporting gradient below
44rem of available width so larger logos stay unobstructed and retain their original colors.
The timeline and project type remain in the page metadata.

Source logos should have transparent outer canvases so they blend into the declared brand
surface. Preserve backgrounds that belong to the app icon itself, but avoid opaque or partially
transparent rectangular backdrops around the mark. RoadScore uses the Passing Lane mark from
`design/branding/roadscore-mark.svg` in the RoadScore repository. Its covers and case-study
identity use a rounded export of the app icon from `apps/mobile/assets/images/icon.png`.
Nebular retains its original white raster mark and lettering, with the gray backdrop removed
from the alpha channel. After replacing a source logo, regenerate its project covers and OG cards.

ReactJS Colombia keeps its original circular badge, with stray pixels outside the badge removed
from the alpha channel. Keep its internal colors and artwork intact when cleaning the source.

Auth retains its original vector lock. Quality uses the Diamond Check tile from
`apps/site/public/favicon.svg` in the Quality repository so both stay sharp at larger sizes.
Dep Beacon uses the Echo icon from `packages/vscode-dep-beacon/resources/icon.svg` in the
Dep Beacon repository. The portfolio covers and product film share this SVG.

The Doppel and vdiff case studies use the Mac app icons. Copy Doppel’s
`Sources/DoppelCore/Resources/app-icon.svg` into its project folder as `logo.svg`. For vdiff,
copy `apps/vdiff/resources/icon.svg` as `logo.svg` and set its width and height to 824 and its
`viewBox` to `100 100 824 824` to remove the Dock padding. Both tiles then fill the same square.

Project colors must stay scoped to a project surface. Do not recolor global navigation, shared
buttons, or the Santi020k logo to match the current project.

---

## 4. Typography

### Typeface: Inter, with Montserrat as the fallback

| Property | Value |
| :------- | :---- |
| **Primary family** | Inter Variable (`opsz` and weight axes), SIL OFL 1.1 (`src/assets/fonts/Inter-OFL.txt`) |
| **Fallback family** | Montserrat (variable), for characters outside Inter's Latin subset |
| **Source** | Self-hosted: Inter and the Montserrat Latin subsets in `src/assets/fonts/`; the full Montserrat fonts in `public/fonts/` |
| **Weight range** | 100–900 (continuous variable axis) |
| **Styles** | Normal + Italic (separate variable font files) |
| **Loading strategy** | `font-display: swap`; the Latin subsets are preloaded |
| **Stack** | `--santi020k-font-sans` in `src/styles/partials/tokens.css`: Inter Variable, Inter, Montserrat, then system fonts |

Display sizes draw Inter's tighter optical forms through `opsz`. Montserrat stays loaded so
other scripts and symbols keep a consistent fallback. Social images use static Inter
instances with Montserrat as their fallback (`scripts/js/render-og-card.mjs`), and the
résumé PDFs render from the built site, so they follow the same stack. Historical site
versions keep their original fonts.

`pnpm run generate:fonts` builds the Montserrat WOFF2 files from the checked-in TTF sources
using the build-only `subset-font` dependency and the existing WOFF2 compressor. The generator
reads coverage from the `unicode-range` declarations in `src/styles/partials/base.css`.
Browser tests verify download selection, fallback to other scripts, and glyph metrics.
Subsets in `src/assets/fonts/` get content-hashed URLs for immutable caching; the stylesheet
and preload import the same asset.

### Type Scale

The v6 scale (home name, display titles, statements, labels, and body) is defined in the
[Monochrome style guide](monochrome-style-guide.md#typography). Display sizes use container
units so enlarged text and narrow screens never clip a word.

### Typographic Rules

- Sentence case for all headings — not Title Case Every Word
- One `<h1>` per page — never skip heading levels
- Heading levels communicate document outline, not visual size: set size via Tailwind on the correct semantic element
- Blockquotes use curly quotation marks via `::before` / `::after` pseudo-elements

---

## 5. Spacing & Layout

All spacing follows the Tailwind default scale (4px base unit). Do not introduce one-off margin or padding values.

### Recommended Spacing

| Context | Classes |
| :------- | :------ |
| Component internal padding | `p-4` to `p-6` |
| Section vertical gaps | `gap-8` to `gap-16` |
| Page horizontal margins | `px-4 md:px-6 lg:px-8` |
| Card internal gap | `gap-3` to `gap-4` |

### Breakpoints

Design mobile-first. Add breakpoint prefixes as layouts widen.

| Breakpoint | Value | Target |
| :--------- | :---- | :----- |
| *(base)* | — | Mobile phones |
| `xs` | 320px | Small phones (custom token `--breakpoint-xs`) |
| `sm` | 640px | Large phones / small tablets |
| `md` | 768px | Tablets |
| `lg` | 1024px | Laptops |
| `xl` | 1280px | Desktops |

Test every layout at **375px** (iPhone SE) and **1440px** (standard desktop) before shipping.

### Content Width Tokens

Custom `--container-*` values in `@theme` override Tailwind defaults for tighter reading widths:

| Utility | Max width | Best for |
| :--------- | :------- | :------ |
| `max-w-lg` | 32rem | Narrow prose, forms |
| `max-w-2xl` | 42rem | Blog post body |
| `max-w-4xl` | 54rem | Content page sections |
| `max-w-5xl` | 64rem | Wide layout columns |
| `max-w-6xl` | 76rem | Full-width page shell |

---

## 6. Imagery & Icons

### Photography Style

- Clean, intentional composition — no stock photo aesthetic
- Neutral or dark backgrounds preferred
- High contrast; images must read clearly at thumbnail size

### Core Image Assets

| Asset | Source path | Usage |
| :----------- | :---------- | :---- |
| Logo | [Logo sources](#2-logo) | Site identity |
| Portraits and personal photos | `src/assets/photos/home/` | Home and About; sources and treatment in its `README.md` |
| Zero, the felt ferret | `src/assets/brand/zero/` | Headphones portrait on About, empty search results, 404 and footer |
| Default OG image | `public/default.webp` | Social share fallback |
| Favicon | `public/favicon.svg` | Small Parallel drawing for browser tabs |
| Fonts | `src/assets/fonts/`, `public/fonts/` | Inter Variable (primary) and Montserrat (fallback) |

### Open Graph Images

Generated before the Astro build with `@santi020k/og` from
`scripts/js/generate-og-images.js` and drawn by `scripts/js/render-og-card.mjs`. Every
indexable page must have one. Since v6 the cards follow the studio stage
([`monochrome-style-guide.md`](monochrome-style-guide.md#social-cards)): they show what the page
opens with, not what it says about itself.

| Property | Requirement |
| :------- | :---------- |
| Size | 1200 × 630 px |
| Format | Optimized WebP (Satori, Resvg, and Sharp) |
| Content | The `>_` mark and wordmark, a parenthetical label, and a poster title; no description text |
| Media | Blog and series covers in a frame; a project's real website on its brand color, or its cover in a frame without a capture; stacked covers on blog indexes; travel photos on /travel/; the home portrait on Home, About, and Work with me |
| Contrast | Ink on the whitesmoke stage, white on night, or night or white on a project's color, legible at thumbnail size |
| Typography | Inter at `opsz` 32 / 600 for titles and 14 / 500 for labels, drawn as paths |
| Validation | `pnpm run check:og`, deterministic comparison, and post-build SEO audit |

Each card's `display` names its layout (`stage`, `cover`, `poster`, `stack`, `home`, `portrait`, or `night`), label,
title, optional soft second line, and optional count. Page metadata (title, description, alt text)
stays in the route manifest and is unaffected by the shorter card copy.

### Blog Cover Art

Blog covers use a shared lilac matte studio system that is separate from Open Graph cards.
The post title and metadata are rendered by the page, so the artwork never repeats them.

| Property | Requirement |
| :------- | :---------- |
| Size | 1600 × 900 px (16:9) |
| Format | Optimized WebP at `./cover.webp` beside the post |
| Style | Soft 3D studio scene in a three-quarter view: matte, rounded forms with restrained frosted glass |
| Base palette | Off-white, lilac, brand violet, and deep aubergine |
| Variation | One restrained topic accent, chosen for meaning rather than decoration |
| Signature | Deep aubergine upper field falling into a lilac floor on one gentle wave, with one thin circular line behind the subject; articles about a named project may take its accent |
| Composition | One focal concept inside the central 80%; readable at card size |
| Content | Visual metaphor only; no embedded title, readable code, product logo, or watermark |
| Accessibility | Concrete descriptive alt text; never “Editorial cover for…” or a copy of the title |

Use one of four recurring compositions: central system, before-and-after transformation,
connected layers, or journey through gates. Review every generated cover for accidental text,
logos, characters, malformed symbols, subject clarity, and crop safety before accepting it.

The canonical prompt, palette roles, workflow, and review checklist live in
[`docs/blog-cover-art.md`](blog-cover-art.md).

### Astro Image Component

Always use `<Image>` from `astro:assets` — never a raw `<img>` tag.

```html
---
import { Image } from 'astro:assets'
import heroImg from '@/assets/photos/home/santiago-smiling.webp'
---

<Image
  src={heroImg}
  alt="Santiago Molina — Full Stack Developer"
  width={800}
  height={800}
  format="avif"
  loading="eager"
  fetchpriority="high"
/>
```

- Always set explicit `width` and `height` to prevent CLS
- Use `format="avif"` for hero images; Astro handles the WebP fallback
- Decorative images: `alt=""` — no additional `role` attribute needed with `<Image />`

### Icon Packs

Three Iconify packs are used across the site. Always match the correct pack to its context.

| Pack | Prefix | Used in | Example |
| :----------------------- | :-------- | :------- | :------- |
| **Material Design Icons** | `mdi:` | `<Icon>` component (astro-icon) | `mdi:github` |
| **Tabler Icons** | `tabler:` | `<Icon>` component (astro-icon) | `tabler:brand-linkedin` |
| **Huge Icons** | `hugeicons:` | `<Icon>` component | `hugeicons:menu-01` |

Usage patterns:

```html
<!-- astro-icon component — for inline SVG with props -->
<Icon name="mdi:github" aria-hidden="true" class="size-8" focusable="false" />

<!-- Tabler icon via astro-icon -->
<Icon name="tabler:brand-github" aria-hidden="true" class="size-6" focusable="false" />
```

Always add `aria-hidden="true"` on decorative icons. For standalone icon buttons, label the `<button>`, not the icon:

```html
<button type="button" aria-label="Open GitHub profile">
  <Icon name="mdi:github" aria-hidden="true" />
</button>
```

---

## 7. Component Patterns

### Badges

Use the `mono-pill` utility (`src/styles/partials/mono.css`) for calls to action and labels,
and `ToolChip` (`src/components/atoms/ToolChip.astro`) for linked technology counts: an outline
pill with a parenthetical count that fills violet on hover or focus, or when `aria-current`
is set.

### Cards

Cards are single-surface components: never place a framed, bordered, or shadowed block inside
another card-like surface. Build internal hierarchy with spacing, dividers, plain rows,
media, and inline metadata instead. In v6, prefer one `mono-frame` per item with a
`mono-chip` caption, and text-first rows for indexes (`BlogPostIndex`, `PortfolioRows`,
`ProfileRows`). See the [Monochrome style guide](monochrome-style-guide.md#primitives).

### Navigation Links

All nav links use hover underline with `underline-offset-2`. Active state is indicated via `aria-current="page"`.

```html
<a
  aria-current={Astro.url.pathname === link.path ? 'page' : false}
  class="underline-offset-2 hover:underline"
  href={link.path}
>
  {link.title}
</a>
```

### Header

The header is transparent over each opening and becomes a blurred canvas bar after
scrolling; without JavaScript it stays opaque. See the
[Monochrome style guide](monochrome-style-guide.md#shell) for the logo, links, and menu.

### Footer

One footer on every route (`src/components/layout/SiteFooter.astro`): the v6 night sheet with the wordmark, tagline, location, and résumé link; the "Explore" and "Elsewhere" link columns; and a colophon with `© {year} {author}`, the Lumen credit, the site-information links, and the version. The invitation to talk is not part of it: content routes close on the shared contact panel (`MonoContact`) just above the footer. The [Monochrome style guide](monochrome-style-guide.md) covers the arc, the rise, and which routes close on the panel.

---

## 8. Motion & Animation

All animations **must** include a `motion-reduce:` variant or a `prefers-reduced-motion` media query. This is a hard constraint — both an accessibility requirement and an `AGENTS.md` rule.

### Timing Reference

| Interaction type | Duration | Easing |
| :------------------------------- | :-------- | :----------- |
| Hover micro-interactions | 150–200ms | `ease-out` |
| Content reveals (fade, slide) | 300–400ms | `ease-out` |
| Large layout changes | 400–500ms | `ease-in-out` |
| Disclosure enter | 200ms | `ease-out` |
| Disclosure leave | 150ms | `ease-in` |
| Mobile nav drawer | 300ms | `ease-in-out` |

Snappy always feels better than slow. Reserve durations above 300ms for large reveals only.

### Hover Lift (Cards & Interactive Surfaces)

```html
class="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md
       motion-reduce:transition-none motion-reduce:hover:translate-y-0"
```

### Native JavaScript Show / Hide

Keep the visible state, the `hidden` attribute, and `aria-expanded` synchronized. Example markup for a disclosure:

```html
<div
  hidden
  id="disclosure-panel"
  class="transition-all duration-200 ease-out motion-reduce:transition-none"
  data-disclosure-panel
>
```

The controlling button uses `aria-controls="disclosure-panel"` and updates `aria-expanded` whenever the panel opens or closes.

### Mobile Drawer

The mobile nav uses a slide-in drawer with `translate-y` transition on the drawer body (300ms, `ease-in-out`), managed by a custom `mobile-button` web component with `aria-expanded`.

### Page Transitions

Astro view transitions run between routes. Each swap marks its direction on the destination
root so the page pans, rises, or settles back, and reduced motion is respected. See
[Route transitions](lumen-integration.md#route-transitions).

### Studio Motion

The v6 studio pages take their motion from Lumen (letter-by-letter titles, staggered rows,
curtain and parallax covers, the odometer year marks, the velocity marquee, and route
transitions) and from CSS (page openings and sheet arcs). GSAP runs only for the pinned home
stage and the `/about/` chapters rail. The [Monochrome style guide](monochrome-style-guide.md) specifies each one.
The v5 hero effects (gradient text, spinning portrait rings, floating cards, gradient
dividers) are retired.

### Decorative Patterns

**Date Format Pattern:**

- Short month + year: `{date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
- Date range: `"Jan 2022 – Present"` or `"Jan 2022 – Dec 2023"`

### Micro-Interaction Checklist

Before shipping any interactive element, verify:

- [ ] Links: underline appears on hover with `transition-colors duration-150`
- [ ] Buttons: `active:scale-95` on press
- [ ] Cards: `hover:-translate-y-0.5 hover:shadow-md`
- [ ] Icon buttons: color shift on hover with transition
- [ ] Form inputs: border color change on `:focus`
- [ ] All transitions have `motion-reduce:` variants

---

## 9. Voice & Tone

### Brand Voice

| Attribute | What it means in practice |
| :---------- | :----------------------- |
| **Direct** | Say what you mean. Cut openers like "In today's fast-paced world…" or "Are you tired of…". |
| **Concise** | Cut adverbs. Cut adjectives that don't earn their place. A short, punchy sentence beats a long winding one. |
| **Technical** | Comfortable with code, architecture, and web tooling. Assume the reader is a developer. Don't over-explain basics — do give context for non-obvious choices. |
| **Personal** | First person on personal pages. Own opinions. Don't hedge everything into oblivion. |
| **Honest** | Share real experiences and takes. No performative enthusiasm or inflated self-promotion. |

### Tone by Context

| Context | Tone |
| :------------------ | :--- |
| Homepage hero | Confident, identity-first, one clear CTA |
| Blog posts | Conversational, educational, second person ("you") |
| Portfolio / projects | Confident, factual, outcome-focused |
| About page | First person, narrative — not a resume |
| Code comments | Minimal; explain the *why*, not the *what* |
| Error pages (404) | Light and friendly, not robotic |
| Commit messages | Imperative, Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`) |

### Real Example — v5 Homepage Hero

> **Calm systems. Clear delivery.**
>
> Tech lead and full-stack engineer focused on architecture, automation, and developer experience.

This is the reference for the right level of directness, expertise, and human warmth.

### Writing Rules

- Active voice over passive
- Sentence case for headings — not Title Case Every Word
- Avoid: "leverage", "synergy", "utilize", "seamless", "robust", "cutting-edge"
- Inline code: wrap with backticks `` `like this` ``
- Dates: `Intl.DateTimeFormat` — e.g., "Apr 1, 2026"
- Technical depth: assume a developer reader; never explain Git, npm, or HTML basics

---

## 10. Accessibility Standards

Target: **WCAG 2.2 Level AA** throughout. Accessibility is not an audit checkbox — it makes the site better for everyone.

### Core Requirements

- One `<h1>` per page; never skip heading levels
- All interactive elements reachable and operable by keyboard
- Focus indicators visible, meeting 3:1 contrast minimum against adjacent colors
- Every image has appropriate `alt` text; decorative images use `alt=""`
- Color is never the sole means of conveying information
- `lang="en-US"` on `<html>` (set via `site.config.ts`)
- Skip-to-content link present (`SkipLink.astro`)
- All transitions include `motion-reduce:` variants

### Semantic HTML First

Before adding ARIA, ask: *is there a native element for this?*

| Use this | Not this |
| :------------------------- | :-------- |
| `<button type="button">` | `<div onclick>` or `<a>` with no `href` |
| `<nav aria-label="…">` | `<div class="nav">` |
| `<main>` | `<div id="main">` |
| `<h1>`–`<h6>` in order | Bold text in divs |
| `<label for="id">` | Text placed near an input |

### ARIA Usage

- `aria-hidden="true"` and `focusable="false"` on all decorative icons
- `aria-label` on icon-only buttons
- `aria-current="page"` on active nav links
- `aria-expanded` on toggles (mobile menu, dropdowns)
- `aria-label` on the `<header>`, `<nav>` (with distinct labels for each), and `<footer>` landmarks

---

## 11. Marketing & Content Strategy

### Homepage Structure

The v6 home page composition (greeting, pinned stage over the project mosaic, the white
sheet with client work, builds, services, writing, and recommendations, then the night
contact panel) is specified in the [Monochrome style guide](monochrome-style-guide.md#home).

### Project Description Template

```text
[One-line summary — what it is]
[The problem it solves]
[One interesting technical detail or challenge]
[CTA: link to demo, repo, or case study]
```

### Blog Headlines

Strong headlines are specific, useful, or surprising:

| Pattern | Example |
| :------------------------------- | :------ |
| How I [result] with [method] | "How I reduced my Astro build time by 40%" |
| Why I switched from X to Y | "Why I switched from CRA to Vite" |
| [N] things I learned from [project] | "5 things I learned building a Tailwind v4 site" |
| [Common belief] is wrong | "Small interactions do not require a framework runtime — and that is the point" |

Avoid vague headlines like "Thoughts on React" or "Some useful CSS tips."

### CTAs

One primary CTA per page. Verb-first and specific.

| ❌ Weak | ✅ Better |
| :------------ | :------- |
| Learn more | Read the full post |
| Click here | See the source code |
| Contact me | Send me a message |
| Check it out | Try the live demo |

### Content Pillars

1. **Tutorials & how-tos** — step-by-step guides using the actual stack
2. **Case studies** — what was built, why, what was learned
3. **Opinions & takes** — considered positions on tooling and patterns
4. **Project updates** — what is being built and what is interesting about it

Publishing cadence: one quality post per month is better than four rushed ones. The blog routes to the native `/blog/` page.

---

## 12. Technical Standards

### Code Conventions

| Convention | Rule |
| :------------------ | :--- |
| Import alias | `@/` for all imports from `src/` |
| Internal links | Always use trailing slashes (`/portfolio/`) |
| Component props | TypeScript `interface Props`, destructured from `Astro.props` |
| Conditional classes | `class:list` — never template literal string concatenation |
| Dark mode | `data-theme="santi020k-dark"` on `<html>` — never `class="dark"` |
| Images | `<Image>` from `astro:assets` — never raw `<img>` |
| Decorative icons | Always `aria-hidden="true"` and `focusable="false"` |

### Design Token Rules

- All design tokens live in `src/styles/global.css` under `@theme`
- Custom utilities go in `@utility` blocks — never ad hoc inline styles
- Never hardcode hex, HSL, or OKLCH values in components — use semantic tokens
- Class order follows the Tailwind Prettier plugin (kept by hand: Biome does not read `.astro` templates)
- Dark mode variant: `@custom-variant dark ([data-theme="santi020k-dark"] &)`

### Quality Gates

All code must pass before being considered complete:

```bash
pnpm run lint    # pawl check (Biome) — no new findings
pnpm run check   # Astro type-check — zero errors
```

### Performance Targets

| Metric | Target / Technique |
| :--------------- | :----------------- |
| Lighthouse score | ≥ 90 on mobile |
| LCP | `loading="eager"` + `fetchpriority="high"` on above-fold images |
| CLS | Explicit `width` and `height` on all images |
| INP | Native event handlers stay lightweight; heavy work remains off the main thread |

### Stack Overview

| Layer | Technology |
| :----------- | :--------- |
| Framework | Astro 7 — file-based routing, content collections, View Transitions |
| Interactivity | Native JavaScript — bundled inline scripts, custom elements, and custom events |
| Styling | Tailwind CSS v4 — tokens via `@theme` in `global.css`, no `tailwind.config.js` |
| Language | TypeScript (strict) |
| Deployment | Static `dist/`; CDN/host config (`docs/deployment.md`) |
| Analytics | None by default; Lighthouse CI for lab Web Vitals |
| Testing | Vitest (unit) + Playwright (E2E) |
| Linting | pawl with Biome, on `@santi020k/pawl-policy` |
| Commits | Conventional Commits — Commitprompt + quality hooks + lint-staged |

---

## 13. Social Presence & Navigation

### Social Channels

| Platform | Link | Status |
| :--------- | :--- | :----- |
| GitHub | [github.com/santi020k](https://github.com/santi020k) | Active |
| LinkedIn | [linkedin.com/in/santi020k](https://linkedin.com/in/santi020k) | Active |
| Medium | [medium.com/@santi020k](https://medium.com/@santi020k) | Active (syndication) |
| WhatsApp | Contact link via `api.whatsapp.com` | Active (contact CTA) |
| Instagram | [instagram.com/santi020k](https://www.instagram.com/santi020k/) | Disabled |

External links must always use `target="_blank" rel="noopener noreferrer"`.

### Site Navigation

All internal links use trailing slashes.

| Route | Page | Notes |
| :----------- | :------ | :---- |
| `/` | Home | Hero + about intro + stats |
| `/about/` | About | Deep dive and recommendations |
| `/portfolio/` | Portfolio | Project showcase |
| `/speaking/` | Speaking | Speaking and community topics |
| `/blog/` | Blog | Native implementation |
| Contact | WhatsApp/Email link | No native contact form |

---

## 14. Do's & Don'ts

### Visual Identity

| ✅ Do | ❌ Don't |
| :------- | :------- |
| Use shared logo assets from `@santi020k/theme/assets/logos/` for generated brand surfaces | Use older logo or terminal icon files |
| Reference colors via semantic CSS custom properties | Hardcode hex or HSL values in components |
| Define new tokens in `src/styles/global.css` `@theme` | Add one-off inline color values |
| Verify contrast ratios before shipping any new color pair | Assume a color combination is accessible |

### Typography

| ✅ Do | ❌ Don't |
| :------- | :------- |
| Use the Monochrome type roles (`mono-title`, `mono-statement`, `mono-kicker`) | Apply `font-bold` ad hoc outside established patterns |
| Use sentence case for headings | Use Title Case Every Word |
| Follow the heading hierarchy (`h1` → `h2` → `h3`) | Skip heading levels for visual sizing |

### Code & Implementation

| ✅ Do | ❌ Don't |
| :------- | :------- |
| Use `@/` import alias for all `src/` paths | Use relative `../../` paths from components |
| Use `fontFamily`, `typography`, and shared assets from `@santi020k/theme` for package-owned brand surfaces | Duplicate package-owned token, logo, or font-stack values locally |
| Use `class:list` for conditional Tailwind classes | Concatenate class strings with template literals |
| Use `<Image>` from `astro:assets` for all images | Use raw `<img>` tags |
| Pair all animations with `motion-reduce:` variants | Ship animated transitions without reduced-motion fallback |
| Use `data-theme="santi020k-dark"` for dark mode | Use `class="dark"` — the `@custom-variant` won't match |
| Pass `pnpm run lint` and `pnpm run check` before finishing | Submit work with lint or type errors |

### Content & Voice

| ✅ Do | ❌ Don't |
| :------- | :------- |
| Write in first person for personal pages | Use corporate third-person ("Santiago Molina is a developer who…") |
| Use active voice | Default to passive constructions |
| Make CTAs verb-first and specific | Use vague CTAs ("Learn more", "Click here") |

---

## 15. File Reference

### Brand Assets

| Asset | Path | Notes |
| :--------------- | :-------------------------------- | :------------------------------ |
| Shared logos | `@santi020k/theme/assets/logos/` | Parallel master for apps, social cards and shared brand surfaces |
| Personal photos | `src/assets/photos/home/` | Home and About portraits |
| Default OG image | `public/default.webp` | Served statically |
| Favicon | `public/favicon.svg` | Generated from the dedicated small drawing |
| Fonts | `src/assets/fonts/`, `public/fonts/` | Inter Variable (primary), Montserrat (fallback) |

### Key Source Files

| File | Purpose |
| :----------------------------------- | :---------- |
| `@santi020k/lumen-astro/styles/themes/santi020k.css` | Shared colors and named santi020k appearance |
| `src/styles/partials/base.css` | Font faces, each limited to the characters it ships |
| `src/styles/partials/tokens.css` | Site-only status colors and animation shorthands |
| `src/styles/global.css` | Entry stylesheet: imports shared tokens, partials, utilities, and plugins |
| `src/site.config.ts` | Site-wide metadata — title, description, author, nav links |
| `src/content.config.ts` | Content collection schemas (Zod) |
| `src/utils/project-brand.ts` | Scoped project palette variables and contrast-safe derived colors |
| `src/types/index.ts` | Shared TypeScript types including `Badge` variants |
| `src/components/atoms/ThemeToggle.astro` | Dark mode toggle |
| `src/components/layout/SiteHeader.astro` | Responsive header with mobile navigation |
| `src/components/layout/SiteFooter.astro` | Footer with social links and version |
| `scripts/js/generate-og-images.js` | Open Graph catalog, metadata routes, and each card's display copy |
| `scripts/js/generate-project-images.mjs` | Project-palette cover generation and logo staging |
| `scripts/js/render-og-card.mjs` | Studio-style Open Graph cards: layouts, Inter instances, and title fitting |
| `src/layouts/` | Page layout wrappers |

---

## 16. Version History

| Version | Date | Changes |
| :------ | :--------- | :------ |
| 3.8 | December 2026 | Adopted Parallel in the header, social cards, films and app icons, with a separate drawing for browser tabs. |
| 3.7 | December 2026 | Documented the v6 header logo and the white prompt on dark surfaces. |
| 3.6 | November 2026 | Moved blog cover art to the lilac matte studio direction: matte rounded forms on a lilac floor under an aubergine field, one thin circle, and one small accent. The post archive was regenerated in this style. |
| 3.5 | November 2026 | Aligned the guide with v6: Inter as the primary typeface with Montserrat as the fallback, Monochrome references for type scale, cards, header, motion, and the home page, and removal of retired v5 components and hero effects. |
| 3.4 | November 2026 | Rebuilt Open Graph cards in the v6 studio style: Inter poster titles with the brand stop, parenthetical labels, column marks, framed covers and portraits, and no description text. |
| 3.3 | August 2026 | Aligned the documented stack with Astro 7, Lumen UI, and native JavaScript interactivity. |
| 3.2 | August 2026 | Added restrained ambient blur to image-free Open Graph cards while preserving the no-placeholder rule and real cover artwork for blog posts and projects. |
| 3.1 | August 2026 | Limited Open Graph media to meaningful blog and project cover artwork; image-free routes now use an intentionally typographic composition without generic placeholder decoration. |
| 3.0 | August 2026 | Added project-level primary, secondary, and surface palettes; scoped them across portfolio interfaces; added contrast-safe text derivatives; and connected the same palette source to project image generation. |
| 2.9 | August 2026 | Aligned generated Open Graph cards with Montserrat, shared brand assets and colors, content-aware variants, route metadata, optimized WebP encoding, and deterministic Quality checks. |
| 2.8 | August 2026 | Standardized blog cover art as 1600 × 900 WebP technical-editorial illustrations, documented composition and accessibility rules, and migrated the complete post archive. |
| 2.7 | June 2026 | Moved core color/font tokens to `@santi020k/theme`, documented shared asset and font helpers, and kept site-only status/animation tokens local. |
| 2.6 | May 2026 | Added the single-surface card rule: no card-like surfaces nested inside cards or framed shells. Internal hierarchy now uses dividers, plain rows, media, and inline metadata. |
| 2.5 | May 2026 | **Major home page refresh**: New hero with gradient text, animated portrait rings, and floating mini-notes. New content sections with asymmetric 2-column layout (`0.72fr / 1.28fr`). New card patterns: project cards with image overlays, status badges (Active/Completed), date ranges. Added `GradientDivider` component. Updated card design system with `panel-card`, `mini-note` patterns. |
| 2.4 | April 2026 | Updated brand identity and hero copy, changed blog to native route, added speaking and about routes, unified typography table to Montserrat. |
| 2.3 | April 2026 | Light theme **brand** and neutrals returned to match refreshed light logo/icon (hue **~267°** brand, **~268°** surfaces). Updated OG image tints in `render-social-image.js`. Replaced outdated §3 semantic token tables with `tokens.css` mappings. |
| 2.2 | April 2026 | Shifted brand chroma from blue‑violet (hue 262°) to **purple** (277° / 280° for glow). Updated tokens, OG/social image tints, project cover palette for eslint-config-santi020k, and clarified logo fill vs semantic `--brand`. |
| 2.1 | April 2026 | Fixed logo path (`src/assets/svg/logo.svg`). Added all social channels (LinkedIn, Medium, WhatsApp). Added Tabler and Huge Icons packs. Added actual homepage copy as voice example. Added mobile drawer motion pattern. Added content width token table. Consolidated Do's & Don'ts. Added Version History and Related Skills sections. |
| 2.0 | April 2026 | Major rewrite using Brand Guidelines Generator skill. Added component patterns, motion guidelines, accessibility section, marketing strategy, technical standards. |
| 1.0 | April 2026 | Initial generation from codebase audit. |

---

*Maintained with the [Brand Guidelines Generator](../.agents/skills/brand-guidelines/SKILL.md) skill. Update this document whenever design tokens, components, social channels, or brand direction change.*
