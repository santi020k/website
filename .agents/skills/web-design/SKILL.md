---
name: web-design
description: Design system, editorial layouts, animations, and component patterns for this Astro and Lumen website. Use for design, styling, motion, typography, responsive layout, and visual polish.
---

# Web Design — santi020k

Stack: **Astro 7 · Lumen · Tailwind CSS v4 · Vanilla JavaScript**.

Read `docs/monochrome-style-guide.md` before styling a page. It is authoritative for the
approved navbar, homepage, supporting pages, typography, actions, spacing, and surfaces.
Read `docs/lumen-integration.md` for the installed component contracts and runtime boundary.

## Design direction

Favor open space, fine rules, large Inter headings, the neutral palette, and solid
Lumen surfaces. Keep one surface per content unit. Do not truncate headings to make a layout fit.
Preserve the site background particles and respect reduced motion. Reading prose and résumé
print styles have their own contracts.

Use Lumen components and public props, tokens, `data-slot` attributes, and semantic roles.
Inspect the installed package before using an unfamiliar component. Do not target private
implementation classes or recreate a primitive that Lumen already provides.

## Styles and tokens

`src/styles/global.css` is the shared import boundary. Site extensions live in
`src/styles/partials/tokens.css`; core tokens come from `@santi020k/theme` and Lumen.
Page compositions live in the named partials. Reusable website utilities belong in
`src/styles/partials/utilities.css`, and public Lumen customizations in `ui.css`.

Use semantic names: `canvas`, `surface`, `surface-muted`, `line`, `ink`, `ink-soft`,
`ink-muted`, `brand`, `brand-solid`, `brand-soft`, and `accent`. Do not introduce a second palette.
Dark mode uses `data-theme="santi020k-dark"` on `<html>` and the shared Tailwind `dark:` variant.

Use the typography and spacing scale in the style guide, the shared `MonoStage`, or an approved
page composition. Do not restore legacy glass cards, floating hero notes, spinning borders,
or oversized gradient headings from historical versions of the site.

## Components and composition

- Check approved treatments and their shared components before proposing a new design.
  Reuse the existing component when it serves the same purpose on another page.
- Prefer `MonoHeading` and the existing page-specific section headings.
- Use the v6 row indexes (`BlogPostIndex`, `PortfolioRows`, `ProfileRows`) or `ProjectStack` for collection layouts.
- Use Lumen `Card` when a distinct content surface is needed, with site-owned composition.
- Use the `mono-pill` utility for actions and labels. The local `ButtonLink` wrapper keeps the
  older `btn-*` styles for the site header.
- Use `BlogTopicChips` for linked topics, `ToolChip` for technologies and their counts, and
  `ReadingContents` for article navigation, embedded in `ReadingChapterOpener` on stacked layouts.
- Only `/resume/` uses `glass-pro`; it is not the default card.

The retained layout utilities include `section-container-wide` and `section-label`. Check their source before composing a new layout.
`site-action` underpins `btn-primary`, `btn-secondary`, `btn-ghost`, and `btn-inline`; retain
transitive `@apply` dependencies even if no template names them directly.

Avoid nested decorative cards. Express hierarchy with typography, dividers, media, and spacing.

## Motion

Lumen owns grouped motion and scroll reveals through `RevealGroup` and `MotionGroup`.
Do not reintroduce retired `data-animate` or `data-stagger` controllers.

Shared keyframes live in `animations.css`. Page openings, navigation, and route transitions keep
theirs in `openings.css`, `nav.css`, and `view-transitions.css`. Check for an existing keyframe
before adding one.

Every new animation or transition needs a `motion-reduce:` variant or a
`prefers-reduced-motion` media query. Preserve Lumen's reduced-motion behavior and ensure
content remains visible without animation or JavaScript.

## Images and performance

Use Astro's `Image` or `Picture` and the existing site media wrappers. Supply meaningful alt
text, intrinsic dimensions, accurate `sizes`, and bounded responsive widths. Keep originals
when they are source material; measure generated browser assets before claiming size savings.

Do not delete the historical `apps/v5` site as unused current-site code. Earlier eras are
frozen builds in `packages/website-history/archives/`; both are published under versioned
routes, and nothing in `src/` needs to be kept for them. Generated OG aliases also have
compatibility consumers: inspect the generator and manifest before removing a duplicate.

## Verification

Capture before and after at the same route, viewport, data, theme, and motion preference for
material changes. Check mobile and desktop, light and dark themes, narrow layouts, and enlarged
text. Verify keyboard focus, touch targets, contrast, and reduced motion.

Run `pnpm run lint` and `pnpm run check` with zero diagnostics, relevant browser tests, and
`pnpm run verify:fast`. Use built-page and historical-page audits when assets or shared styles
change. Do not remove a style from browser coverage alone: trace templates, dynamic classes,
Markdown, component output, and transitive utility references first.
