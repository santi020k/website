# Monochrome style guide (v6)

v6 is the Monochrome era. It replaces the v5 sculpted look everywhere: the shell (header,
footer, palette, and type), the home page, `/about/`, `/work/`, and every other route through
the [studio page](#studio-pages) and detail page shapes. The v5 guide is archived as
[`archive/v5-sculpted-style-guide.md`](archive/v5-sculpted-style-guide.md).

## Character

A quiet studio index. Purple-black ink on a pale lavender stage and near-white sheets,
light text on brand night, type set large and tight, and generous, even spacing. The work and
the name carry the page; decoration is limited to fine rules, parenthetical labels, and one curve.

- Color is reserved for content: project covers, photographs, and the purple logo mark.
  In the shell, violet appears only as small signals: the title's period, the brand dot, and
  the fill that rises in pills and highlighted rows.
- Use lavender stages for openings, near-white sheets for content, and the night surface
  for the closing photograph and the footer.
- Prefer one frame per item. Captions sit beside or on top of frames, never in nested cards.
- Keep copy direct. Projects, posts, and recommendations come from collections.

## Tokens

The palette is Lumen's `santi020k` theme (`@santi020k/lumen-core`), with the site's overrides in
`src/styles/partials/tokens.css`. Values are HSL channels, used as `hsl(var(--token))`:

| Role | Light (`santi020k-light`) | Dark (`santi020k-dark`) |
| --- | --- | --- |
| `--canvas` (sheet) | `257 64% 98%` | `258 41% 8%` |
| `--surface` (stage) | `255 50% 95%` | `262 31% 12%` |
| `--surface-strong` (frame placeholder) | `254 36% 91%` | `260 20% 21%` |
| `--line` | `254 33% 85%` | `261 15% 30%` |
| `--ink` | `258 28% 10%` (site override) | `260 10% 88%` |
| `--ink-soft` / `--ink-muted` | `260 18% 27%` | `262 8% 72%` / `261 6% 56%` |
| `--brand` | `267 77% 42%` | `262 87% 76%` |
| `--brand-solid` (rising fills) | `267 80% 38%` | `262 87% 46%` (fills only) |
| `--success` / `--warning` | `134 61% 29%` / `36 85% 31%` (site overrides, AA) | `167 23% 59%` / `40 77% 60%` |

The `@theme` block adds the fixed studio colors: `--color-mono-night` (`258 41% 8%`), the light
violet stop `--color-mono-violet` (`262 87% 76%`), and paper chips `--color-mono-paper` (white).
The footer always uses the night tokens, whatever the page theme. The logo tile is `#5a0fdb`.

## Typography

Inter Variable with optical sizing (`opsz`) and weight axes, served locally from
`src/assets/fonts/` (SIL OFL 1.1, `Inter-OFL.txt`). The Latin subset is preloaded;
Montserrat stays as the fallback for other scripts. Social images use static Inter instances
(see [Social cards](#social-cards)).

| Role | Size | Weight | Tracking |
| --- | --- | --- | --- |
| Home name | `min(13.5rem, 11.5cqi)` | 600 | −0.06em, line height 0.8 |
| Display titles (`mono-title`) | 3–7.5rem | 600 | −0.05em, line height 0.92 |
| Statements (`mono-statement`) | 1.75–3.25rem | 500 | −0.035em |
| Labels (`mono-kicker`) | 0.8125rem | 500 | −0.005em |
| Body | 0.875–0.9375rem | 400 | −0.006em |

Display sizes use container units so enlarged text and narrow screens never clip a
word. Heading tracking on v5 routes was scaled by 0.62 when the typeface changed.

## Primitives

All live in `src/styles/partials/mono.css` as Tailwind utilities:

- `mono-label`: wraps a label in drawn parentheses, `(Client work)`. The parentheses use
  alternative-text `content`, so assistive technology reads only the word.
- `mono-count`: a superscript count beside a heading, `Work (9)`. Always `aria-hidden`;
  the heading keeps its plain accessible name.
- `mono-pill`: the black call to action, with `data-tone="paper"` on photographs and
  `data-tone="outline"` for secondary actions. Pills never move: on hover or keyboard focus
  a violet fill rises from below on a shallow arc while the label rolls; reduced motion
  cross-fades the colors instead.
- `mono-sheet`: a section that rises over the previous one on a full-width half ellipse.
  The motion engine scrubs `--mono-arc-progress` from 1 to 0 as it climbs, and, with
  `data-mono-sheet-end`, `--mono-arc-end-progress` for a lower arc that hangs into the
  next section and flattens as it leaves.
- `mono-frame` and `mono-chip`: a fixed crop with a paper caption chip.
- `mono-shell`: the studio measure (`--mono-measure`) with the fluid gutter.

### Wide and ultrawide screens

`--mono-rem` equals `1rem` up to a 1920px viewport and grows with the viewport beyond it
(`clamp(1rem, 0.8334vw, 1.5625rem)`). `--mono-measure` is `96 × --mono-rem`, so the
measure is 96rem up to 1920px and widens to 150rem on ultrawide screens. The home and
`/work/` stages size their grid, type, pills, portrait, and name cap in it, so they scale
as one piece rather than leaving a narrow column and a small name. On those studio pages
(`body[data-studio]`, set by Base's `guides` prop) the header and footer follow the same
measure, and the bar zooms in steps (`--mono-bar-zoom`: 1.125 from 135rem, 1.25 from 150rem,
1.375 from 170rem, and 1.5 from 187.5rem). Reading pages keep the 96rem shell at 1x.
The hero name cap is `12.25 × --mono-rem`. "Santiago" sets about 3.55em wide, and each
line owns half the grid, so this cap keeps the last glyph inside its half.

## Shell

- **Header**: transparent over each opening and a blurred canvas bar after scrolling.
  On hover a small dot slides in from the left and pushes the link along; the current
  section keeps a brand dot. Links show collection counts for Work, Projects, and Blog. Utilities are round; contact is a black pill. The menu
  toggle draws two rules. Without JavaScript the bar stays opaque.
- **Logo**: the `>_` mark (32px, 30px on phones) and "santi020k." as one line of type: the
  name's cap height equals the prompt's height (0.55 of the tile in font size), so the digits
  top out with the `>` and the baseline sits on the caret. It takes a studio title's tones:
  ink, soft ink for "020k", and the violet stop (light violet in the dark theme); the footer
  wordmark matches. The bar's contents sit on the page gutter, so the mark starts on the first
  column line and the last control ends on the last; the scrolled surface and the open menu
  reach past them by `--site-bar-outset`, and the menu's rows line up under the mark. On a
  first load the tile rises into its frame, the name rises letter by letter, the prompt draws,
  and the caret types in and blinks four times, like the column marks; behind the first-visit
  greeting it waits and plays as the panel clears. On hover or keyboard focus the lockup rolls
  as one: the glyph scrolls up a line inside the tile like a terminal and the letters follow
  in a wave. Client navigation, reduced motion, print, and forced colors keep it still.
- **Crosshair**: `SiteGuides` draws a vertical and a horizontal hairline with a brand dot
  at their crossing. On a fine pointer the hairlines trail the mouse and the dot leads;
  over `data-mono-cursor` targets the dot opens into a brand label pill ("View case
  study") that opens at full width and types its label in behind a `_` caret, and over
  other links it shrinks. When the pointer rests for about a second the dot flattens into
  the `_` of the `>_` mark and blinks four times (under WCAG's five seconds), then holds
  steady; any movement or scroll turns it back into the dot. Lines use a faint white in `difference`, so
  they read on paper, night, and photography in both themes. Touch and reduced motion
  keep the still guides at the centre (phones: vertical only). Only home and `/work/` opt
  in (`guides` prop on `Base`). Hidden in print and forced colors.
- **Hover roll**: `RollText` wraps short labels in links and pills; on hover the words
  slide up and a text-shadow twin rises into place, so the label is read once. Fine
  pointers only, single-line, never in forced colors.
- **Search**: the header's dialog (`components/search/`) on the canvas, with "(Site index)",
  a pill field with an ink focus ring, and "(Labels)" for groups and result types. Each open
  replays its opening: the title rises letter by letter in masks, the label and copy fade
  up, the close button turns in, and the field opens from its start like a typed line.
  Rows rise in turn, but only the ones that were not already showing, so typing never
  replays the list (`row-entrances.ts`). The highlighted result, moved by pointer or keys,
  takes a violet row fill that rises from below, with paper text; its ringed "+" turns into
  the arrow on a paper disc (touch keeps the arrow) and its cover leans in. New covers lift
  a tile-coloured curtain once they load and settle from 1.15. Suggestions fill and roll on
  hover; the recovery action rolls and its icon turns. Reduced motion shows the dialog at
  rest and cross-fades the fill; forced colors outline the highlighted result.
- **Footer**: one footer on every route, the night sheet on a shallow arc: the wordmark,
  tagline, location, and résumé link, the "Explore" and "Elsewhere" columns with dot-led
  links, and the colophon. It carries no invitation of its own; content routes close on the
  shared contact panel just above it (see [Studio pages](#studio-pages)), and utility routes
  end on the footer alone. On every route it is the last sheet: as it enters, its
  arc flattens from the deep `mono-sheet` curve and its content drifts up from under the
  edge. `SiteFooter`'s own script scrubs `--footer-rise` from 1 to 0, so the effect needs
  no motion engine, and it finishes by the end of the page even when the footer is
  shorter than the viewport. A faint lavender rim keeps the arc legible over night
  sections. Reduced motion, no JavaScript, and short pages whose footer is visible on load
  get the settled footer; keyboard focus inside it settles the content, so a focused link
  is never clipped.

## Home

1. **Stage**: disciplines (left), statement, introduction, and actions (right), a row of
   column marks on the four-column grid, the portrait with location and career span, and the
   name across the two halves. The marks are the `_` of the `>_` mark rather than the
   reference's dots: they type in from the left, and the last one, in brand violet, blinks
   four times as a caret before holding still (the same rhythm as the crosshair at rest).
   /about/ and the shared studio and article stages use the same marks. Each letter rises once in under a second at full opacity; the
   heading's accessible name is the plain name. Reduced motion and client navigation skip
   the entrance.
   On desktop with motion the stage pins and shrinks into a card over a wall of work, after
   the reference's hero columns: four columns of browser-framed screens, app screens in pairs,
   travel photographs, and a few brand covers, drifting in opposite directions (faster while
   scrolling, paused off screen). Phones and reduced motion never show or load it.
2. **Sheet** (white, arc top and bottom): trusted-by logos as one quiet row, sized by where
   their ink sits (equal area, lighter for heavy strokes, centered past file padding) with a
   `logoScale` override in `profile.ts` for marks that still read loud or quiet (VOID, PADS,
   X Games). At rest there are no tiles: every mark is drawn from its alpha in one soft ink
   (paper in dark mode); on hover or focus it lifts onto its own brand surface in full color
   (marks authored for a light surface get their paper tile). Then client work as a sticky
   index beside large frames; a statement with four counters whose figures sit a fixed
   distance below their labels, so captions of any length keep them on one line; independent
   builds in a two-column grid; the showreel (`MonoReel.astro`): the product film as one wide
   16:9 frame that plays a silent 1280px loop of itself on wide screens with motion allowed,
   under a glass "Watch the film" control. It opens the full film with sound and captions in
   a night panel: the "(Showreel)" label and duration, the title at display size with the
   violet period, a glass close button, the film sized to fit one screen, numbered chapters
   that jump to Lumen UI, PostLens, and the tools (the playing one is marked), the file link
   with the studio underline, and the transcript behind a drawn plus;
   numbered services; a dated writing index; recommendations; and questions.
3. **Contact**: a night panel with a slow violet glow drawn in CSS (sharp at any width),
   "Let's talk." at poster scale with a violet period, the portrait with his son in a frame, a
   glass card that slides in, and the banner line; the sheet hangs into it from above and
   the footer rises over it below.

Motion follows the reference studio (`src/components/motion/mono-motion.ts`, GSAP with
Lenis): titles rise letter by letter; work frames reveal under a curtain in the
surrounding color that lifts on `circ.inOut` while the image sharpens from a blur and
settles from 1.2x; cards with `data-mono-slide` rise 100px; groups stagger in; the
marquee speeds up with scroll velocity; buttons stay still. The engine starts as soon as
the page is parsed and its font is ready, not at the window `load` event, places the
stage's opening first, and then sets up the scroll reveals in short slices in document
order, so a phone paints and responds while the page builds. Below 64rem the home and
`/about/` statements rise as a block in CSS (`mono-copy-rise`) instead of line by line, so
the largest text paints with the first frame; the rise starts faint rather than invisible,
because Chrome never counts text whose first frame is transparent. The first-visit greeting
(`MonoPreloader.astro`) plays once per visitor (again after 30 days) on whichever page the
visit opens, in a visible tab; client-side navigation never greets. It is a real loader:
the words run once (about a second), then the panel lifts as soon as the fonts are in and,
where the engine runs, it has placed the opening, cycling on for at most 2.4s in all if they are late, and any
click, key, wheel, or touch lifts it at once. It runs inline on the Web Animations API (the
words take turns on the compositor, so they keep their rhythm while scripts start),
independent of the engine, and hands off with `santi020k:intro-lift`. If the engine has not
arrived after 2.5s, the stage shows at rest and a late engine skips the opening rather than
hide it again. Primary navigation is prefetched once the page has loaded, and it and
the engine load in idle time on every page, so later page changes swap in without a
wait. Those changes move as one connected map (`view-transitions.css`, directions from
`src/utils/route-motion.ts`): the header's sections pan in menu order while the brand dot
glides to the chosen link, opened pages rise over the page they came from, and going back
reverses the move. All of it is progressive: content is fully
visible without JavaScript and with reduced motion, and failsafes restore the page if
the engine or the greeting never arrives.

## Work

A centered stage with the career span, `Selected work (n)`, the summary, and the three
existing actions; then a white sheet with every client role that has cover art in a
two-column grid. The rest of the sheet speaks the studio voice:

- **Numbers:** home's counter tiles (label, `(00n)` index, the figure counting up, a caption,
  and its source as a text link).
- **The work, over time:** `MonoHeading`, then `pages/work/WorkTimeline.astro`: the résumé's
  (Years) / (Company) / (Role) columns as linked rows: the year mark and dates, the company
  with its main technologies, the role and summary, and a round arrow. Hover and focus
  follow `/portfolio/`'s rows (the company turns violet, the arrow fills and turns, the other
  rows step back); the crosshair opens "View case study". Under 60rem the copy moves under
  the company; under 36rem the row is one column.
- **Toolkit:** `MonoHeading` and `molecules/ToolkitLanes.astro`, shared with `/projects/`:
  ruled lanes with an `(01)` index and `atoms/ToolChip.astro` chips (outline pills with a
  parenthetical count that fill violet on hover or focus).
- **Keep exploring:** the résumé and the technology index as `ContactRows`.

## About

1. **Stage**: the same four-column grid as the home stage. The profile index (numbered
   links to each section) sits at the left. The introduction, actions, a live availability
   line, and LinkedIn and GitHub sit at the right. Below come the dot row and a meta row
   (portrait, name and handle, role, place, and the coding and professional years, as on
   the home stage). "Engineer. Maker. / Always curious." runs across the grid at poster
   scale, with the second line in soft ink and a violet period. The size follows the
   longest line and word (`--title-line`, `--title-word`), so the longer Spanish line
   still fits. Letters are grouped into words, so narrow stages wrap between words, and
   each word is its own rising mask.
2. **Chapters** (`#about-organizations`): a night band that rises over the stage on its own
   arc and flattens. The organizations appear in chronological order as large panels. Each
   panel shows the project's cover (the landscape cover from 64rem, the portrait cover
   below, both keeping the whole logo in frame), a big year mark and the chapter number
   set in difference blending so they read on light and dark covers, then the span, the
   name, the role, the context, the project's first impact metric marked with its brand
   accent, and a link to the case study. On desktop the band pins and a rail moves
   sideways: the heading is the opening panel, then each chapter, sized from the viewport
   height so a panel, its copy, and the timeline fit one screen. A counter and a timeline
   (first year to present) follow along, the band leans toward the brand surface of the
   chapter in view, each panel opens from a letterbox as it enters, and each cover drifts
   against the track. Everywhere else, including reduced motion, the heading sits above a
   native horizontal scroller with snap points.
3. **Sheet** (arcs top and bottom), with these sections. The story, the approach, and the
   talks follow the reference studio's About page; their styles live in
   `src/styles/pages/about-studio.css`.
   - the story by year: four rows (2008, 2012, 2014, now), each a display-size year mark
     with the beat resting on its baseline; a rule draws in above each row and the beat
     rises word by word
   - the approach and the numbers in one copy column (three numbered ways to help, then
     one row per counter: the figure, its label, meaning, and source), beside a column of
     three photographs (the headphones portrait, the portrait with Santiago's son, the tower
     above the fog) under curtain reveals. On desktop the column drifts up a fifth of its
     height while the section crosses the viewport. Narrow screens keep only the portrait
     with his son, above the copy
   - three collaboration lanes
   - six principles beside a sticky heading
   - talks (`#about-speaking`): a sticky "Talks (n)" heading with the year span and a pill
     to `/speaking/`, beside a night board with one row per talk (talk, event, year). On a
     fine pointer a violet fill rises from under the row and its text brightens; with reduced
     motion both change without the slide. In the dark theme the board steps down to the
     canvas with a rim
   - the city and family photographs in frames their sources can fill
   - the recommendations spotlight
   - two large explore rows
4. **Contact**: the shared panel (`pages/home/MonoContact.astro`, styles in
   `src/styles/components/mono-contact.css`). It closes on the calm photograph here,
   since the smiling one is already in the approach column. The footer follows.

Section ids stay stable for links from other pages, for example `#about-recommendations`.

## Year mark

Every project, talk, and story year uses `atoms/YearMark.astro`: the full year with the
century set soft, the last two digits on odometer reels one line tall, and the brand
period. The soft century still meets WCAG AA: 60% opacity on text-size marks (4.5:1), 50% on
display-size marks of 24px and up (3:1), and 80% where the mark is already violet or soft
ink. Hosts set `--year-mark-soft`; the list lives beside the mark's rules in `mono.css`.
Inside a paper chip the mark takes the chip's ink. Where the motion engine runs, the reels wait at zero and roll into place the first
time the mark is in view (an IntersectionObserver, so marks in sideways tracks roll when
seen). Inside a link the reels spin one more turn on hover or keyboard focus and snap back to
the same digit. The year is read once as text; the reels are hidden from assistive
technology, search, and selection. Spans in kickers use plain full years (`2014–2026`).
The `©` sign appears only in the footer copyright.

## Studio pages

Every other v6 route uses one shared shape, so pages read as one family with home, `/about/`,
and `/work/`:

```astro
<PageLayout backdrop="plain" headerVariant="signature" mainClass="mono-page-main" motion="page">
  <MonoStage label="…" title="…" count={n}>intro <Fragment slot="actions">…</Fragment></MonoStage>
  <div class="mono-sheet" data-mono-page-sheet data-mono-sheet data-mono-sheet-end>
    <section class="mono-shell"><MonoHeading label="…" title="…" headingId="…" /> …</section>
  </div>
  <MonoContact />
</PageLayout>
```

- `MonoStage` (`src/components/molecules/`): the lavender opening under the transparent bar,
  with a parenthetical label, a poster title with a violet period and an optional count, a
  soft second line, the introduction and actions, an aside, the column marks, and a meta row.
  Layouts are `split` (default) and `center`. Sizes are `poster` and `display` (for long
  titles). The size follows the longest word, so Spanish titles still fit.
- `MonoHeading`: a section label, a display title with a count, and an aside on the baseline.
- `src/styles/components/mono-page.css`: the main reset, the stage, the white sheet that rises
  on the shared arc (`[data-mono-page-sheet]`), and a night band (`[data-mono-page-band]`).
- `motion="page"` runs the shared reveals and the stage opening (`pageOpening` in
  `mono-motion.ts`), with home's and `/about/`'s rhythm: the title rises letter by letter, the
  introduction line by line, the label, aside, actions, and meta follow, and the column marks
  type in before the last one blinks as the caret. It covers `MonoStage`, the article stage,
  and the series stage. Below 64rem the title and introduction instead rise whole in CSS
  (`mono-copy-rise`, as home's and `/about/`'s statements do, and `/work/`'s heading and
  summary): they are the largest text on a phone, so they paint with the first frame instead of
  waiting for the engine. Below 52rem the marks stay as four across, like home on phones; the
  article stage swaps them for its meta hairline there.
- `/resume/` is the PDF source, so it never runs the engine: its stage has the same column
  marks and a CSS-only entrance in that rhythm (`resume.css`, screen only), which waits for
  the greeting and skips client navigation and reduced motion.
- Every content route closes the same way: the last sheet takes `data-mono-sheet-end` and
  hangs into `MonoContact`, and the footer rises over the panel. That covers the blog and its
  topics and series, articles, technologies, history, travel and its countries, `/work/`,
  and the case studies. On articles the after-sheet (related posts, newsletter, explore)
  continues the sheet with a flat top, so it carries the lower arc instead; articles hide
  the panel in print. Utility routes skip the panel and end on the footer: `/work-with-me/`
  (it is the contact page), `/work-with-me/sent/`, the legal pages, `/resume/`, 404, and
  offline.
- Route styles live in `src/styles/pages/` (`portfolio*.css`, `case-study.css`,
  `projects.css`, `blog-indexes.css`, `post.css`, `contact*.css`, `profile.css`, `uses.css`,
  `history.css`, `travel.css`). Route components live in `src/components/pages/<area>/`.
- Ideas taken from the Mōno reference's internal pages, using only real data:
  - text-first index rows with year marks and covers on hover (portfolio, blog archive,
    travel)
  - a stack of full-width covers that stick under the bar while the next one slides over,
    each with a paper chip for the name and the year mark (projects, after "Work I"). Only the
    first card of a stack lifts the curtain; the others drift (`data-motion-parallax="drift"`).
    Narrow cards fade the cover into the project's `brand.surface` and set the copy below it.
  - table-like rows with labeled columns (uses, case-study facts)
  - numbered rows and manifesto lines (developer experience, work with me)
  - a dated status page (now) and a year-marked timeline (history)
  - the email as a poster link (work with me)
  - "Related work" rows and the closing "Let's talk." panel

### Detail pages: case studies and articles

After the reference's project and post pages, a detail page opens on a **cover band**: the
stage hangs into a full-bleed cover on a lower arc, and the white sheet rises over the cover's
foot on the shared one, so the cover reads as a window between two curves.

```astro
<section data-mono-stage data-mono-stage-hang data-mono-sheet data-mono-sheet-end>…</section>
<figure data-mono-cover-band data-mono-mask [data-mono-cover-fit="art"]>
  <span data-mono-cover-media data-motion-parallax="drift"><img …></span>
</figure>
<div class="mono-sheet" data-mono-page-sheet data-mono-sheet data-mono-cover-sheet>…</div>
```

- The stage carries the sheet-end hooks only to get the engine's flattening; its own top
  stays square under the bar. Without a cover, leave all three hang attributes off and the
  sheet rises over the stage as on every other studio page.
- The cover keeps its own 16:9 at full width, centred in the visible window, and fades into
  the band's field (`--mono-cover-surface`, a project's `brand.surface`). `data-mono-cover-fit="art"`
  (case studies) holds the artwork at `64 × --mono-rem` so a mark keeps a studio scale; articles
  run their scene across the full width. Dark themes give both curves the footer's lavender rim.
- **Case study** (`layouts/Projects.astro`, `styles/pages/case-study.css`): the way back, the
  title across three columns with the type and years, the introduction, and the destinations
  in the fourth; the focus areas as a large numbered list beside the facts as ruled rows; the
  case-study ledger; then the story in the right half beside a large sticky index of its
  chapters in the left, on the page's centre axis; the related case studies as covers
  (`CaseRelated`) with the year mark. The project components the story uses speak the same
  voice: (Labels), ink rules, (nn) indexes, figures at display size, no cards.
- **Article** (`layouts/Post.astro`, `PostStage`, `styles/pages/post.css`): one centred column
  (breadcrumb, label, title, summary, byline, a row of publication facts, topic chips), the
  cover band, the prose between the quiet index and an open margin, and related writing as
  story cards that stick under the bar and stack over one another.

## Social cards

Open Graph images (`scripts/js/render-og-card.mjs`) are small studio stages, so a shared link
looks like the page it opens. They keep text to a minimum: the header lockup (the `>_` mark and
"santi020k."), the page's parenthetical label, and its poster title. Descriptions stay in the page
metadata.

- **Stage** (most pages, archives, topics, technologies, series, and travel notebooks): the
  lavender stage, the column marks, and the page's own MonoStage title along the bottom, with the
  soft second line, the brand stop, and the superscript count where the page has them (the count
  rides on the widest line). Pages without a v6 stage yet use a short authored title in the same form.
- **Stack** (the blog index, each blog archive page, and /travel/): the same stage title at left
  with up to three 16:9 frames stepping down to the left, the newest in front, each with a
  stage-colored edge. The blog shows the covers of that page's newest posts; /travel/ shows three
  of the graded hero-wall travel photos. Those photos name no place, so country notebooks stay
  typographic.
- **Cover** (posts, series, and case studies): the title at display size at lower left, and the
  blog cover, the series' first article's cover, or the project's landscape cover in a 16:9
  12px-radius frame at lower right (520×293, about half the card), both on the same bottom margin.
  The label sits in the bar at the top right, as on every other card: the post type,
  "Blog series", or the project type and years. A case study takes its project's primary color,
  darkened to 4.5:1 on the stage, for the parentheses and the stop. Case-study and series titles
  always end with the stop, as on their pages ("ESLint Config Basic.", "ESLint in Practice.");
  article titles keep their own punctuation, like the article stage. Project titles are natural
  names, not package or domain names (the package name belongs in the case study's body).
- **Home**: "Santiago / Molina." at poster scale on the night panel with the violet glow, beside
  the home portrait in the same frame as the Work with me card. Without a photo, `homeCard` falls
  back to the lavender stage with the column marks.
- **Portrait** (About): "Engineer. Maker. / Always curious." beside the home portrait with his son
  (`photos/home/santiago-with-son-calm.webp`).
- **Night** (Work with me): "Let's talk." on the night panel with the violet glow and the same
  home portrait, like the contact section.

Titles use static Inter instances of the site's own variable font (`opsz` 32 at 600; labels at 14
and 500), with Montserrat as the fallback outside Inter's Latin subset. Satori draws the text as
paths, so a card renders the same on every machine. Sizes are fitted from measured advance widths:
one line per paragraph when a poster allows it, then balanced wrapping. Spanish cards build the
same display from the Spanish catalogs.

## Accessibility

- Keyboard focus draws one complete ring around each work card; pointer focus draws none.
- Decorative counts, column marks, guides, and the pointer label are hidden from assistive technology.
- Letter-split headings are named by their words (`aria-label` set from the visible text,
  decorative counts excluded) and their letter spans are hidden.
- No horizontal overflow at 320px or with 200% text; display type is container-sized.
- Rows reflow rather than clip: grid tracks are `minmax(0, 1fr)`, display-size floors give way to
  `cqi` on phones, and a row's open read pill gives up its reserved width. Under 18rem the
  technology table drops its header and each row reads as a sentence ("12 projects", "9 posts",
  "Since 2017"), using the words screen readers already hear.
- Contrast: `--ink-muted` passes AA on the canvas and the stage in both themes (5.1:1 or more),
  and so do the state colors. Dark `--brand-solid` is a fill under white text, never text.
