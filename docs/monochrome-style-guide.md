# Monochrome style guide (v6)

v6 is the Monochrome era. It replaces the v5 sculpted look everywhere: the shell (header,
footer, palette, and type), the home page, `/about/`, `/work/`, and every other route through
the [studio page](#studio-pages) and detail page shapes. The v5 guide is archived as
[`archive/v5-sculpted-style-guide.md`](archive/v5-sculpted-style-guide.md).

## Character

A quiet studio index. Ink on white and whitesmoke, white on near-black, type set
large and tight, and generous, even spacing. The work and the name carry the page;
decoration is limited to fine rules, parenthetical labels, and one curve.

- Use neutral surfaces and ink typography. Violet marks the logo, interactive states and
  selected editorial accents. Covers and photographs retain their own colors.
- Use whitesmoke stages for openings, white sheets for content, and the night surface
  for the closing photograph and the footer.
- Prefer one frame per item. Captions sit beside or on top of frames, never in nested cards.
- Keep copy direct. Projects, posts, and recommendations come from collections.

## Tokens

The site uses Lumen’s named santi020k palettes. `src/styles/partials/tokens.css` deepens
light-mode ink for poster-scale type.

| Role                | Light           | Dark          |
| ------------------- | --------------- | ------------- |
| `--canvas`          | `#fafafa`       | `#141414`     |
| `--surface` (stage) | whitesmoke, 95% | 12%           |
| `--line`            | 87%             | 22%           |
| `--ink`             | `#0a0a0a`       | 78% gray      |
| `--brand`           | `265 39% 45%`   | `260 77% 79%` |
| `--accent`          | `265 40% 43%`   | `260 77% 79%` |
| `--brand-solid`     | `265 43% 39%`   | `263 38% 45%` |
| `--success`         | `146 37% 30%`   | `147 24% 62%` |
| `--warning`         | `34 64% 31%`    | `36 52% 64%`  |

The footer and other night sections keep the site's own night tokens (`#0a0a0a`), whatever the
page theme; on dark pages they sit a step darker than the canvas.

## Typography

Inter Variable with optical sizing (`opsz`) and weight axes, served locally from
`src/assets/fonts/` (SIL OFL 1.1, `Inter-OFL.txt`). The Latin subset is preloaded;
Montserrat stays as the fallback for other scripts. Social images use static Inter instances
(see [Social cards](#social-cards)).

| Role                          | Size                               | Weight | Tracking                  |
| ----------------------------- | ---------------------------------- | ------ | ------------------------- |
| Home name (wide)              | `min(12.25 × --mono-rem, 11.5cqi)` | 600    | −0.06em, line height 0.8  |
| Display titles (`mono-title`) | 3–7.5rem                           | 600    | −0.05em, line height 0.92 |
| Statements (`mono-statement`) | 1.75–3.25rem                       | 500    | −0.035em                  |
| Labels (`mono-kicker`)        | 0.8125rem                          | 500    | −0.005em                  |
| Body                          | 0.875–0.9375rem                    | 400    | −0.006em                  |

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
  Lumen’s CSS scroll timeline (`motion.css`) runs `--ui-curve-progress` from 1 to 0 as it climbs,
  and, with `data-ui-curve-end`, `--ui-curve-end-progress` for a lower arc that hangs into
  the next section and flattens as it leaves. Browsers without scroll timelines, and reduced
  motion, keep each arc at its resting depth.
- `mono-frame` and `mono-chip`: a fixed crop with a paper caption chip.
- `mono-shell`: the studio measure (`--mono-measure`) with the fluid gutter.

### Wide and ultrawide screens

`--mono-rem` equals `1rem` up to a 1920px viewport and grows with the viewport beyond it
(`clamp(1rem, 0.8334vw, 1.5625rem)`). `--mono-measure` is `96 × --mono-rem`, so the
measure is 96rem up to 1920px and widens to 150rem on ultrawide screens. The home and
studio stages size their grid, type, pills, portrait, and name cap in it, so they scale
as one piece rather than leaving a narrow column and a small name. The header follows the same measure on every route
and zooms in steps (`--mono-bar-zoom`: 1.125 from 135rem, 1.25 from 150rem,
1.375 from 170rem, and 1.5 from 187.5rem). The footer follows the studio measure on pages with guides and uses 96rem elsewhere.
The hero name cap is `12.25 × --mono-rem`. "Santiago" sets about 3.55em wide, and each
line owns half the grid, so this cap keeps the last glyph inside its half.

## Shell

- **Header**: transparent over each opening and a blurred canvas bar after scrolling.
  On hover a small dot slides in from the left and pushes the link along; the current
  section keeps a brand dot. Links show collection counts for Work, Projects, and Blog. Utilities are round; contact is a black pill. The menu
  toggle draws two rules that cross into the close mark. Without JavaScript the bar stays opaque.
- **Phone menu**: an opaque sheet kept behind the bar. It slides down with its rows already set
  while the page blurs behind it, and slides back up to close. A link in it turns violet and the
  menu stays while its page loads, then slides away over the new page, so the page being left never
  comes back. Only transforms and opacity move, and reduced motion opens and closes it at once.
- **Logo**: the Parallel `>_` mark (32px, 30px on phones) and "santi020k." in Inter.
  The prompt fills half the tile vertically. Its cursor follows the angle of the lower
  chevron arm. The name stays at 0.55 of the tile in font size.
  The prompt and caret use whitesmoke
  in light mode and white in dark mode on the solid violet tile. The name takes a studio title's tones:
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
  they read on paper, night, and photography in both themes. Screens below 48rem and touch-first devices hide the guides.
  Larger fine-pointer screens keep still guides at the centre with reduced motion. Only home and `/work/` opt
  in (`guides` prop on `Base`). Hidden in print and forced colors.
- **Hover roll**: `RollText` wraps short labels in links and pills; on hover the words
  slide up and a text-shadow twin rises into place, so the label is read once. Fine
  pointers only, single-line, never in forced colors.
- **Press**: what a finger gets in place of hover. Touch browsers keep `:hover` after a tap and
  light rows that are only scrolled past, so write `:hover` as usual and
  `src/plugins/postcss-hover-press.ts` limits it to real pointers and gives touch the same look
  through `data-pressed`. `src/utils/touch-press.ts` sets that attribute after 120ms, drops it as
  soon as the finger scrolls, and keeps a tapped link lit until its page arrives. A press lands in
  120ms and eases away at the control's own pace. Controls whose hover is a pointer-only flourish
  (row fills, text links, cards, the logo) take their press from `src/styles/partials/touch.css`: a
  light wash, violet text, or a slight dim, never movement.
- **Search**: the header's dialog (`components/search/`) on the canvas, with "(Site index)",
  a pill field with an ink focus ring, and "(Labels)" for groups and result types. Each open
  replays its opening: the title rises letter by letter in masks, the label and copy fade
  up, the close button turns in, and the field opens from its start like a typed line.
  If search has nothing to show after 220ms, three muted dotted rows appear beneath the
  loading message. Only the title lines shimmer. Short screens show fewer rows, and the
  narrowest show just the lines. Keep existing results visible while article text loads.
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
  edge. `SiteFooter`'s own script scrubs `--footer-rise` from 1 to 0, and it finishes by the
  end of the page even when the footer is shorter than the viewport. A faint rim keeps the arc legible over night
  sections. Reduced motion, no JavaScript, and short pages whose footer is visible on load
  get the settled footer; keyboard focus inside it settles the content, so a focused link
  is never clipped. Lumen's `MotionToggle` sits beside the version and pauses every animation on
  the site (see [Pausing motion](#pausing-motion)).
- **Zero** is the felt ferret holding the violet underscore from the terminal mark.
  On the 404 page he peeks through the zero. The numerals are charcoal in the light
  theme and neutral gray in the dark theme. Loose dots (Lumen's `DotShape`) gather into the
  number first, then fade as he looks out; without JavaScript, with motion held still, and in
  forced colors he is there from the start. The heading keeps the complete number
  for screen readers, print, and forced colors. In the
  footer he sleeps beside the résumé link. He appears beside “Zero results” only
  when a search returns no matches. He also hides behind the back-to-top button: he peeks
  over its edge once per visit, rises on hover and keyboard focus, and hops away on
  activation. At rest the button stays a plain pill, so he never covers the text
  beside it. He stays down while the footer is on screen, where he already sleeps, and
  with reduced motion or forced colors. These appearances are decorative. On About,
  “Meet Zero” swaps Santiago's portrait for Zero wearing matching headphones.
  Each portrait has its own description. All poses use responsive images from
  `src/assets/brand/zero/`.

## Home

1. **Stage**: disciplines (left), statement, introduction, and actions (right), a row of
   column marks on the four-column grid, the portrait with location and career span, and the
   name across the two halves. The scroll link sits opposite the portrait. Below 56rem
   the name stacks and the link sits beside the surname. Below 36rem the introduction
   and actions lead, the disciplines follow, and the scroll link disappears.
   The marks are the `_` of the `>_` mark rather than the
   reference's dots: they type in from the left, and the last one, in brand violet, blinks
   four times as a caret before holding still (the same rhythm as the crosshair at rest).
   /about/ and the shared studio and article stages use the same marks. Each letter rises once in under a second at full opacity; the
   heading's accessible name is the plain name. Reduced motion and client navigation skip
   the entrance.
   On desktop with motion the stage pins and shrinks into a card over four columns of
   illustrations from projects and articles. They drift in opposite directions, faster while
   scrolling and paused off screen. The card covers most of the middle columns. Keep the
   PostLens lens on the left and the RoadScore car on the right, with each subject near
   the exposed edge. Use one illustration per frame. Phones and reduced motion never
   show or load the wall.
2. **Sheet** (white, arc top and bottom): trusted-by logos as one quiet row, sized by where
   their ink sits (equal area, lighter for heavy strokes, centered past file padding) with a
   `logoScale` override in `profile.ts` for marks that still read loud or quiet (VOID, PADS,
   X Games). At rest there are no tiles: every mark is drawn from its alpha in one soft ink
   (paper in dark mode); on hover or focus it lifts onto its own brand surface in full color
   (marks authored for a light surface get their paper tile). Then client work as a shelf
   (`MonoWork.astro`, `components/home-shelf.css`): each role is a panel with a spine in its
   brand color carrying its mark and name, and the scroll slides the panels open one at a time.
   Each panel is a flat poster in the client's color. It never shows the client's interface, whose
   design is not ours: a drawing counts out the role's first result in marks (`MonoWorkScene.astro`,
   assigned in `data/home-work-scenes.ts`; only roles with a drawing stand on the shelf), with the
   result set large inside it on odometer reels (`utils/result-figure.ts` reads it from the
   sentence). Marks at half strength were there before the work; full ones are what it added, and
   they light up with the scroll. Redraw the scene when its result changes. X Games draws a full
   arena instead of a count, because a number of pull requests says little on its own. On narrow screens the
   spines lie across the screen and the panels rise. Four counters follow
   the statement and share a baseline in each row even when their labels wrap. Independent
   builds are a flight (`MonoBuilds.astro`, `components/home-flight.css`): the title fills the
   screen, the scroll carries the camera through it, and the real product screens come up out of
   the distance one at a time, stop to be read, and pass by; the last one stays. Both scenes are
   CSS view timelines that need 40rem of height and a regular text size; keyboard focus brings
   its card to the front; reduced motion and browsers without scroll-driven animations get a
   plain grid of the same cards. The showreel (`MonoReel.astro`) follows. Its 16:9 frame
   and glass "Watch the film" control enter together with a small scale reveal. On wide
   screens with motion allowed, a silent loop replaces the matching poster. The player
   chooses the 1920px or 3072px loop according to the frame's width in physical pixels.
   The control moves below the poster when enlarged type needs
   more space. It opens the full film with sound and captions in
   a night theatre that fills the screen: the film flies out of its frame on the page into place
   while the night fades in behind it, then the text around it rises. Every way out (the button,
   Escape, the night beside the film) flies it back into the frame before the dialog closes, and
   reduced motion opens and closes at once (`home-film-flight.ts`). The "(Showreel)" label and
   duration, the title with the violet period, a round close button, the film, and its footer share
   the film's edges, sized so all of it fits one screen. The chapters (Lumen UI, PostLens, and the
   tools) are the film's timeline: each jumps to its part, and its rule fills in violet as it
   plays. Loading and errors sit on the film, so nothing shifts. The transcript opens behind a drawn
   plus beside the file link with the studio underline;
   numbered services; a dated writing index; recommendations; and questions.
3. **Contact**: a night panel with a slow violet glow drawn in CSS (sharp at any width),
   "Let's talk." at poster scale with a violet period, the portrait with his son in a frame, a
   glass card that slides in, and the banner line. A faint violet `DotField` drifts beside the
   heading on home only. It fades before the banner and ignores pointer movement and clicks.
   The sheet hangs into the panel from above and the footer rises over it below.

Motion is Lumen first. Section titles rise letter by letter with Lumen's `SplitText`, which
splits headings only: statements, banners and other body copy rise whole with `ScrollReveal` or
inside a `RevealGroup`, so they stay selectable and translatable. Groups and rows stagger in
with `RevealGroup` and `ScrollReveal`; work frames reveal under Lumen's curtain and settle from
a slight zoom; covers drift with `Parallax`; year marks roll on the `AnimatedNumber` odometer;
the marquee speeds up with scroll velocity (`Marquee`) and keeps Lumen's pause control, since it
moves for longer than five seconds (WCAG 2.2.2); buttons stay still. Sheets flatten on CSS
scroll timelines, and keyboard focus that finishes the page openings leaves them, and Lumen's
Parallax, following the scroll. GSAP's ScrollTrigger runs only for the three scroll scenes that
Lumen does not cover: the home stage that shrinks into a card over the
drifting mosaic (`home-stage.ts`), the `/about/` chapters rail (`about-rail.ts`), and the
`/work/` career replay (`work-playback.ts`), each loaded only by the component that renders
it. The first two run on desktop with motion allowed; the replay scrubs from 48rem wide and
40rem tall with motion allowed, and plays once on smaller screens.

Every page opening runs in CSS (`src/styles/partials/openings.css`): home's letters are
server-rendered spans numbered with `--i`; other stage titles use `SplitText` with
`trigger="load"` on desktop. Statements and introductions rise whole (`mono-copy-rise`), details
follow, and the column marks type in before the last one blinks as the caret. Below 64rem stage
titles also rise whole, so the largest text paints with the first frame; the rise starts faint
rather than invisible, because Chrome never counts text whose first frame is transparent.
Openings wait while the greeting covers the page, stay at rest after client navigation, and
never run with reduced motion. The first-visit greeting (`MonoPreloader.astro`) plays once per
visitor (again after 30 days) on whichever page the visit opens, in a visible tab; client-side
navigation never greets. It is a real loader: the words run once (about a second), then the
panel lifts as soon as the fonts are in, cycling on for at most 2.4s in all if they are late,
and any click, key, wheel, or touch lifts it at once. It runs inline on the Web Animations API
(the words take turns on the compositor, so they keep their rhythm while scripts start) and
releases the page opening by setting `data-intro="lift"`. Low-priority fetches warm primary navigation once the page has
loaded. This avoids Cloudflare’s refusal of speculative requests. Those changes move as one connected map
(Lumen's `route-motion.css` presets, marked by `bindLumenRouteMotion` in Base): the header's
sections pan in menu order while the brand dot glides to the chosen link, opened pages rise
over the page they came from, and going back reverses the move. All of it is progressive:
content is fully visible without JavaScript and with reduced motion, and a greeting that never
lifts is cleared by its failsafe.

### Pausing motion

The footer's `MotionToggle` marks the root with `data-ui-motion="reduce"` and saves the choice as
`lumen-motion` in local storage. `ThemeProvider.astro` applies it before the first paint and
carries it across client navigation, and Lumen stops every CSS animation and transition. The rest
is the site's part:

- Scripts use `src/utils/motion-preference.ts`: `prefersReducedMotion()` covers the system setting
  and the pause, and `onMotionToggle()` starts or stops a scene when the visitor changes their mind.
- CSS that gives a scene more room to scroll (pinned stages, the home shelf and flight) adds
  `:root:not([data-ui-motion="reduce"])`, so a paused page never leaves a long, empty track.

A paused page looks like the reduced-motion one. The toggle hides when the system already reduces
motion.

## Work

The studio page shape in four moves: the `MonoStage` opening (`Selected work.`, the career span,
a numbered index of the two chapters, and the roles' miniature scenes in a fan); a white sheet with the
numbers and the experience rows; a night band where the career replays; and a second sheet that
climbs over the finished replay with the toolkit and the ways on. The rows come first, so a
visitor reaches roles and case studies within two screens, and they end on the first role, where
the replay starts. Each role appears once as a link, in the rows; the replay is a picture of the
same career:

- **Numbers:** home's counter tiles (label, `(00n)` index, the figure counting up, a caption,
  and its source as a text link).
- **The work, over time:** `MonoHeading` and the experience rows, on the sheet with the numbers.
- **Career replay** (`pages/work/WorkPlayback.astro`, styles in
  `src/styles/components/work-playback.css`, data from `src/loaders/career-playback.ts`): a
  `data-mono-page-band` that rises on the shared arc, with no card around the board. The head
  carries `(Replay)`, a counter, and the way past it. Below, a year on odometer reels (century
  soft, violet period) and the month sit beside the role in play: its brand mark, name, role,
  dates and length, and its first impact metric on a brand rule. Below them, every role is a bar
  on one axis from 1 January of the first year to today, in the order the roles began, each named
  beside it with its years. A violet line marks the moment in play; bars behind it fill in their
  brand color (the primary, else the secondary, else the primary lifted until it reaches 3:1 on
  night), the role in play at full strength with a glow and a white leading dot, and the whole
  band leans toward its color, as `/about/`'s chapters do. From 48rem wide and 40rem tall with
  motion allowed, the replay fills the screen and holds still while the page scrolls, and each
  role gets an equal stretch of scroll (22svh), so a six-month contract holds the spotlight as
  long as a long tenure; a "Skip to the toolkit" link moves past it. The finished chart rests for
  a quarter of a screen, then sinks back while the sheet with the toolkit climbs over it. Smaller
  screens play it once in under five seconds when it comes into view, with a replay button. Reduced motion and no JavaScript show the finished chart with the
  current role in the spotlight. The board repeats the rows, so it is hidden from assistive
  technology behind one caption. Narrow boards stack the spotlight, and under 20rem each name
  takes its own line above its bar.
- **Experience rows:** `pages/work/WorkTimeline.astro`: the résumé's
  (Years) / (Company) / (Role) columns as linked rows: the year mark and dates, the company
  with its main technologies, the role and summary, and a round arrow. The brand mark from the
  replay's spotlight closes the company column, and the role's scene (its cover until it has
  one) floats as the hover preview, so the rows and the board read as one career. Hover and focus
  follow `/portfolio/`'s rows (the company turns violet, the arrow fills and turns, the other
  rows step back); the crosshair opens "View case study". Under 60rem the copy moves under
  the company; under 36rem the row is one column.
- **Toolkit:** `MonoHeading` and `molecules/ToolkitLanes.astro`, shared with `/projects/`:
  ruled lanes with an `(01)` index and `atoms/ToolChip.astro` chips (outline pills with a
  parenthetical count that fill violet on hover or focus).
- **Keep exploring:** the résumé and the technology index as `ContactRows`.

## About

1. **Stage** (`AboutStage.astro`): the shared `MonoStage`. "Engineer. Maker. / Always
   curious." leads, with the introduction, actions, and a live availability line in the
   fourth column. The seven sections stand under the column marks, followed by a row of
   facts: portrait, name and handle, and role; place; the coding and professional years, as
   on the home stage; and LinkedIn and GitHub. The scene is a fan of photographs and
   scenes from Santiago's own products, with him in the middle. The roles' scenes wait for the
   chapters below, so no picture shows twice.
2. **Chapters** (`#about-organizations`): a night band that rises over the stage on its own
   arc and flattens. The organizations appear in chronological order as large panels. Each
   panel leads with the role's miniature scene, and the role's real logo stands on an object in
   it: a departure board, a rooftop sign, a rocket, a box. The logo is its own transparent picture
   over the plain scene. It waits unlit and comes on like a sign, with one blink, when its panel
   arrives (`about-signs.ts`); without JavaScript or with reduced motion it is lit from the start.
   A shade at the top carries the big year mark and the chapter
   number. Tall cards crop the scene around its subject and logo (`focus` in
   `src/data/project-illustrations.ts`). A role without a scene keeps its brand cover, with the
   year in difference blending. Under the panel come the span, the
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
     height while the section crosses the viewport. Narrow screens keep the two
     portraits above the copy. They sit side by side on tablets and stack on phones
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
Inside a paper chip the mark takes the chip's ink. The last two digits are Lumen's
`AnimatedNumber` odometer: they roll into place the first time the mark is in view and rest at
once with reduced motion. The year is read once as text; the reels are hidden from assistive
technology, search, and selection. Spans in kickers use plain full years (`2014–2026`).
The `©` sign appears only in the footer copyright.

## Studio pages

Every other v6 route uses one shared shape, so pages read as one family with home and
`/about/`:

```astro
<PageLayout backdrop="plain" headerVariant="signature" mainClass="mono-page-main">
  <MonoStage label="…" title="…" count={n}>intro <Fragment slot="actions">…</Fragment></MonoStage>
  <div class="mono-sheet" data-mono-page-sheet data-ui-curve data-ui-curve-end>
    <section class="mono-shell"><MonoHeading label="…" title="…" headingId="…" /> …</section>
  </div>
  <MonoContact />
</PageLayout>
```

- `MonoStage` (`src/components/molecules/`): the whitesmoke opening under the transparent bar.
  From 72rem the label and the poster title (violet period, optional count, soft second line)
  take three of the four columns, and the introduction and actions take the fourth. The four
  column marks head the strip below: the `aside` under the first three and the `meta` facts
  under the last. Four entries, or seven and more, fill the row, so the facts take a row of
  their own. A stage without a strip has no marks. The `scene` slot stands behind the curve of the sheet. The title follows its
  longest word and line, so Spanish titles still fit, and a one-line title is set larger.
- `StageIndex`: the numbered links in the `aside`, with an optional count and a short detail.
  Numbers belong to links: plain facts, as on the legal pages and offline, carry a violet dot.
- Facts are answers. A country notebook shows its score and whether Santiago would return only
  once he has written them, never a placeholder.
- `StageFan`: the scene. Cards stand on the arc and close into a level row while the scroll
  flattens the curve. Each page shows what it holds: product windows (projects, developer
  experience), post covers (blog, topics, series), the roles' miniature scenes (work), talk titles as
  posters (speaking), brand marks (technologies), photographs (about, travel, contact),
  country outlines (travel notebooks), and earlier home pages (history). The cards repeat
  links from the sections below, so they stay hidden from assistive technology and out of
  the tab order; portraits carry `alt`, which exposes them. Choose cards in
  `src/loaders/stage-cards.ts` and place the first ones in the middle with `fanFromCenter`:
  a phone keeps only the middle three. Reduced motion shows the open fan. A hovered card stays
  in place while its picture grows inside the frame: a lift would show the corner its neighbor
  covers, and a pointer label would hide the card's own name. On Projects and Blog,
  only the front card shows a patch of still dots if its image loads slowly.
- Legal pages, offline, and the sent page stay typographic. 404 stands its artwork on the curve.
- `MonoHeading`: a section label, a display title with a count, and an aside on the baseline.
  The longest word fits the space left after the gutters and the aside. Below 52rem the
  aside moves underneath and the full column becomes available to the title.
- `src/styles/components/mono-page.css`: the main reset, the stage, the white sheet that rises
  on the shared arc (`[data-mono-page-sheet]`), and a night band (`[data-mono-page-band]`).
- Every studio stage opens in CSS (`openings.css`) with home's rhythm: the title
  rises letter by letter (Lumen's `SplitText`), the introduction rises whole, the label, aside,
  actions, and meta follow, and the column marks type in before the last one blinks as the
  caret. It covers `MonoStage`, the article stage, the case-study stage, and the series stage.
  Below 64rem the title rises whole too (`mono-copy-rise`): it is the largest text on a phone, so it paints with the first frame. Below 52rem the
  marks stay as four across, like home on phones.
- Below 72rem the introduction and actions follow the title. Below 52rem the index wraps in rows
  of 44px targets and shows counts without their details.
- `/resume/` is the PDF source, so `resume.css` lays its stage out on the same grid for the screen
  only: the name and role across three columns, the summary and downloads in the fourth, and the
  contacts under the column marks. It has a CSS-only entrance in that rhythm (`resume.css`, screen only), which waits for
  the greeting and skips client navigation and reduced motion.
- Every content route closes the same way: the last sheet takes `data-ui-curve-end` and
  hangs into `MonoContact`, and the footer rises over the panel. Only home passes `dots`, which
  puts one violet `DotField` behind the panel. Keep one large field of dots per page. That covers the blog and its
  topics and series, articles, technologies, history, travel and its countries, `/work/`,
  and the case studies. On articles the after-sheet (related posts, newsletter, explore)
  continues the sheet with a flat top, so it carries the lower arc instead; articles hide
  the panel in print. Utility routes skip the panel and end on the footer: `/work-with-me/`
  (it is the contact page), `/work-with-me/sent/`, the legal pages, `/resume/`, 404, and
  offline.
- Route styles live in `src/styles/pages/` (`portfolio*.css`, `case-study.css`,
  `projects.css`, `blog-indexes.css`, `post.css`, `contact*.css`, `profile.css`, `uses.css`,
  `history.css`, `travel.css`). Route components live in `src/components/pages/<area>/`.
- `IndexHeader` and `IndexRow` share the date, title, summary, and arrow columns across the
  blog, portfolio, and work timeline. Keep the title first in the link name. At tablet widths
  the summary follows the title. On phones the date and arrow share the first line. A cover
  preview opens outside the active row on hover or keyboard focus. Escape dismisses it.
- Ideas taken from the Mōno reference's internal pages, using only real data:
  - text-first index rows with year marks and covers on hover (portfolio, blog archive,
    travel)
  - a stack of product posters (projects, after "Work I"). Each card takes the project's
    `brand.primary`, with night or white text, whichever reads better
    (`getProjectPosterInk`), sets the name at display size, and shows the real product from
    `project-detail-cover.ts`: its website in a window beside its app, or the same site, on a
    phone. The phone covers no more than the site's own margin, and from 40rem up neither screen
    is cropped in a tall card. Every project needs both captures, at the sizes in
    `src/assets/screens/README.md`. The cards stick under the bar while the next one slides over; a covered card folds into a colored tab with its name
    and year, so a chapter ends with every project on one screen. The motion is one CSS view
    timeline in `projects.css`. Browsers without it, and reduced motion, keep the plain stack;
    short screens, enlarged text, and print get a column. `--card-cap` keeps a stacked card no
    taller than its copy and product.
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
<section data-mono-stage data-mono-stage-hang data-ui-curve data-ui-curve-end>…</section>
<figure data-mono-cover-band [data-mono-cover-fit="art"]>
  <Parallax clip data-mono-cover-media from={-3} to={3} zoom={1.08}><img …></Parallax>
</figure>
<div class="mono-sheet" data-mono-page-sheet data-ui-curve data-mono-cover-sheet>…</div>
```

- The stage carries the sheet-end hooks only to get the lower arc's flattening; its own top
  stays square under the bar. Without a cover, leave all three hang attributes off and the
  sheet rises over the stage as on every other studio page.
- Articles run their 16:9 scene across the full width and fade its edges into the band.
  After 220ms a slow cover shows a still dotted impression of its own artwork until
  the picture arrives. Keep the smaller thumbnails and gallery previews neutral,
  with a patch of dots fading toward the edges. Only the main screen of a pair gets dots.
  Case studies place a small identity mark over the introduction. `CaseCover` uses a 16:9 desktop
  viewport, a phone, or a pair of screens for product captures. The screens drift together
  with sharp edges and no zoom. Only the primary image gets high loading priority.
- When a product capture is unavailable, use a full-bleed illustration of the work.
  Store the 1600 × 900 WebP in `src/assets/project-illustrations/` and add English and
  Spanish descriptions to `src/data/project-illustrations.ts`. A client's logo is never
  generated: place its own `mark.svg` on an object in the scene, in that object's perspective and
  light, and store the result in `signed/` (used on `/work/` and `/portfolio/`) and the logo alone,
  on a transparent 1600 × 900 picture, in `lights/` (used on `/about/`). Keep the subject near the
  centre for phone crops and the two curves. `getProjectDetailCover` gives real captures
  precedence if they become available. Index and sharing artwork stay independent.
  Dark themes give both curves the footer's faint rim.
- `DetailStage` sets both on the studio stage's grid: the way back and the type over the title,
  the title across three columns, the introduction in the fourth, and a strip under the column
  marks. The marks, the title, and the strip share their edges at every width. Articles keep
  their punctuation; projects and professional work share a coloured full stop, a year range,
  and links to their destinations. `measureStageTitle` (`src/utils/stage-title.ts`) sizes the
  title: a project's name like a studio title, an article's sentence a step smaller, on two
  lines or on three when it is long.
- **Case study** (`layouts/Projects.astro`, `styles/pages/case-study.css`) lists the story's
  first four chapters in the strip (`StageIndex`), naming the outcomes once
  (`src/utils/stage-chapters.ts`), and opens the sheet with numbered focus
  areas beside the facts in ruled rows. The case-study ledger follows, then the story in the
  right half beside a large sticky index of its chapters in the left, on the page's centre
  axis; the related case studies as covers
  (`CaseRelated`) with the year mark. They continue the section the reader came from
  (`utils/project-section.ts`): archived projects lead to the archive, apps to apps, and the
  heading and link name that section. The project components the story uses speak the same
  voice: (Labels), ink rules, (nn) indexes, figures at display size, no cards.
- **Article** (`layouts/Post.astro`, `PostStage`, `styles/pages/post.css`): the byline, the
  series, and the original publication under the summary; the dates, the reading time, and the
  topic chips under the marks (on phones the dates take a line, and the reading time shares the
  next with the print action); the cover band, the prose between the quiet index and an open
  margin, and related writing as story cards that stick under the bar and stack over one
  another. Posts about the same project come first, then the closest topics; the heading links
  back to the project with its icon.

## Social cards

Open Graph images (`scripts/js/render-og-card.mjs`) are small studio stages, so a shared link
looks like the page it opens. They keep text to a minimum: the header lockup (the `>_` mark and
"santi020k."), the page's parenthetical label, and its poster title. Descriptions stay in the page
metadata.

- **Stage** (most pages, archives, topics, technologies, series, and travel notebooks): the
  whitesmoke stage, the column marks, and the page's own MonoStage title along the bottom, with the
  soft second line, the brand stop, and the superscript count where the page has them (the count
  rides on the widest line). Pages without a v6 stage yet use a short authored title in the same form.
- **Stack** (the blog index, each blog archive page, and /travel/): the same stage title at left
  with up to three 16:9 frames stepping down to the left, the newest in front, each with a
  stage-colored edge. The blog shows the covers of that page's newest posts; /travel/ shows three
  of the graded travel photos. Those photos name no place, so country notebooks stay
  typographic.
- **Cover** (posts, series, and case studies without a product capture): the title at display size
  at lower left, on up to six lines, and the blog cover, the series' first article's cover, or the
  project's landscape cover in a 16:9 12px-radius frame at lower right (520×293, about half the
  card), both on the same bottom margin.
  The label sits in the bar at the top right, as on every other card: the post type,
  "Blog series", or the project type and years. A case study takes its project's primary color,
  darkened to 4.5:1 on the stage, for the parentheses and the stop. Case-study and series titles
  always end with the stop, as on their pages ("ESLint Config Basic.", "ESLint in Practice.");
  article titles keep their own punctuation, like the article stage. Project titles are natural
  names, not package or domain names (the package name belongs in the case study's body).
- **Poster** (case studies with a `<project>-home.webp` in `src/assets/screens/`): the project's card
  from /projects/ as a social card. `brand.primary` fills the card, the text takes night or white
  from `getProjectPosterInk`, and the capture runs off the lower right corner in a window whose bar
  uses `brand.surface`. Adding a capture turns a cover card into a poster. Where the violet logo
  tile falls below 3:1 on the color, the lockup takes the light mark (white tile, violet prompt).
- **Home**: "Santiago / Molina." at poster scale on the night panel with the violet glow, beside
  the home portrait in the same frame as the Work with me card. Without a photo, `homeCard` falls
  back to the whitesmoke stage with the column marks.
- **Portrait** (About): "Engineer. Maker. / Always curious." beside the home portrait with his son
  (`photos/home/santiago-with-son-calm.webp`).
- **Night** (Work with me): "Let's talk." on the night panel with the violet glow and the same
  home portrait, like the contact section.

Titles use static Inter instances of the site's own variable font (`opsz` 32 at 600; labels at 14
and 500), with Montserrat as the fallback outside Inter's Latin subset. Satori draws the text as
paths, so a card renders the same on every machine. Sizes are fitted from measured advance widths:
one line per paragraph when a poster allows it, then the most even lines, giving up as much as a
fifth of the size for them. A word too wide for its column, such as a scoped package name, breaks
after a slash or a hyphen. `render-og-card.test.ts` fits the title and label of every card and fails
when one is cut short or leaves its room; `check:og` only reports stale files. Labels are 27px and
the wordmark 33px, so both survive a feed that shows the card at half size. Spanish cards build the
same display from the Spanish catalogs.

Colors follow the site's neutral tokens: the 96% whitesmoke stage, `#0a0a0a` ink and night, and a
36% gray for the soft second line, lighter than the page's `--ink-soft` so the two tones still
separate at thumbnail size.

## Accessibility

- Keyboard focus draws one complete ring around each work card; pointer focus draws none.
- Decorative counts, column marks, guides, and the pointer label are hidden from assistive technology.
- Letter-split headings are named by their words and their letter spans are hidden. A single
  `SplitText` run names its heading through Lumen's screen-reader label; a heading built from
  several runs takes an `aria-label` set from the visible text, decorative counts excluded.
- No horizontal overflow at 320px or with 200% text; display type is container-sized.
- Rows reflow rather than clip: grid tracks are `minmax(0, 1fr)`, display-size floors give way to
  `cqi` on phones, and a row's open read pill gives up its reserved width. Under 18rem the
  technology table drops its header and each row reads as a sentence ("12 projects", "9 posts",
  "Since 2017"), using the words screen readers already hear.
- Contrast: `--ink-muted` (36% lightness) passes AA on white and whitesmoke.
