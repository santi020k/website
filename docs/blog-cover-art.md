# Blog cover art direction

Blog covers should make the archive feel like one technical publication while giving every post
a distinct central idea. They are editorial artwork, not social cards: the site renders the title,
post type, and reading time separately, and the Open Graph pipeline creates its own 1200 × 630
share image.

In the v6 Monochrome design the interface is ink, white, and lavender, and color is reserved for
content. On an article page the cover is usually the only color in view, so the set has to share
one light. This guide describes the **lilac matte** direction that every new cover follows.

## Asset contract

- Save the final image as `cover.webp` beside the post's `index.md` or `index.mdx` file.
- Export at exactly 1600 × 900 pixels (16:9).
- Keep the focal content inside the central 80% for card and hero crops.
- Optimize WebP output for visual quality; the current archive uses quality 88.
- Encode the final file from pixels only, with no embedded metadata or content credentials.
- Reference the asset as `./cover.webp` in `coverImage.src`.
- Describe the visible metaphor in `coverImage.alt`; do not copy the title or begin with
  “Editorial cover for”. Translate the same description in the Spanish file.

`pnpm run lint:content` verifies the filename, format, and dimensions for every post cover.

## Where a cover appears

| Place           | How the cover is shown                                                        |
| :-------------- | :---------------------------------------------------------------------------- |
| Article page    | Full-bleed band between the lavender stage and the white sheet                |
| Blog index      | Hover thumbnail about 17rem wide, on fine pointers only                       |
| Latest post     | Large frame beside the title on `/blog/`                                      |
| Related stories | Beside the date, type, and title in stacked story cards                       |
| Series chapters | Small frame beside each chapter                                               |
| Share card      | 520 × 293 frame at the lower right of the lavender Open Graph stage           |

The article band is the hardest placement. The cover keeps its own 16:9 across the full width;
its top and bottom 6% fade into a dark field, and wide, short windows crop a little more from
both edges. That sets three rules for every cover:

- The upper field stays dark, so the cover has an edge against the lavender stage above it and
  against the share card's stage.
- Nothing essential sits in the top or bottom 12% of the frame.
- The subject still reads when the cover is 270 pixels wide.

## Shared visual language

Each cover is a small studio scene: a few matte, rounded objects, like clay models, standing on
a lilac floor under a deep aubergine backdrop. The result should feel like a premium engineering
publication: calm, precise, and readable at thumbnail size.

Every cover carries the same signature:

- a deep aubergine-violet backdrop across the top that falls into a smooth lilac floor on one
  broad, gentle wave;
- one thin, faint circular line behind the subject, the same single curve the project covers
  use as their ring;
- matte off-white and lilac forms with rounded edges, soft contact shadows, and calm studio
  light;
- frosted translucent glass used sparingly, for the part of the metaphor that is a copy, a
  preserved thing, or a container;
- a three-quarter view with real depth, never a flat front elevation;
- brand violet as the darkest object color, and at most one small accent.

| Role     | Color                                                    |
| :------- | :------------------------------------------------------- |
| Backdrop | Deep aubergine-violet                                    |
| Floor    | Lilac, lighter toward the front                          |
| Objects  | Matte off-white, lilac, and brand violet                 |
| Glass    | Frosted, lightly tinted lilac                            |
| Accent   | One of the four below, on one small element              |

Use one restrained semantic accent when it helps explain the topic:

| Accent  | Meaning                                         |
| :------ | :---------------------------------------------- |
| Cyan    | Interaction, performance, shared structure      |
| Emerald | Verification, reliability, successful outcomes  |
| Amber   | Diagnostics, transitions, packaging, caution    |
| Coral   | Risk, human stakes, exceptions                  |

When the article belongs to a named project, the accent may follow that project's brand color
instead (amber for Lumen). The accent belongs on one small element: a glowing line, a light, a
pin, or the one piece that does not fit. Never use it as a second field of color, and never let
it overpower the violet.

## Building the metaphor

Choose the smallest number of elements that communicates the article's thesis. Avoid decorating
empty space with unrelated objects.

- Build from plain physical objects: slabs, blocks, trays, tracks, gates, discs. Avoid screens,
  interface fragments, and anything that needs a caption to be understood.
- A page is an upright rounded slab with two or three raised blank blocks. Reuse that motif so
  pages look the same across the set.
- Glass means "the same thing, kept or copied": a translation, an archived version, a frame
  around a subject.
- Keep signs, dials, and speech bubbles blank.
- When the article names a count, the cover shows that count.

The four composition families still apply:

1. **Central system** — one core object with connected inputs, outputs, or responsibilities.
2. **Before and after** — disorder or legacy structure becoming a clearer intended state.
3. **Connected layers** — stacked or nested parts sharing tokens, behavior, or architecture.
4. **Journey through gates** — an artifact moving through checks, stages, or controlled decisions.

## Canonical generation prompt

Write the first two paragraphs for the post, then keep the rest unchanged apart from the accent.

```text
Blog editorial cover illustration, wide 16:9 landscape, three-quarter view with depth.
Visualize [central idea in one sentence].

Subject: [one focal object and the two or three relationships that explain the article, as
plain physical objects with their positions].

Style: premium soft 3D editorial illustration, crisp matte clay render with rounded edges, a
little frosted translucent glass, soft contact shadows, calm studio lighting, sophisticated
engineering-publication aesthetic.
Scene: deep aubergine-violet backdrop at the top falling into a smooth softly lit lilac studio
floor with one broad gentle wave; one thin faint circular line sits behind the subject.
Palette: off-white, lilac, deep brand violet and aubergine, with one small restrained
[accent] highlight on [the one element] only; purple stays dominant.
Composition: few large shapes, generous margins, all important content inside the central 80
percent, readable at thumbnail size.
Constraints: purely visual metaphor; no text, letters, numbers, readable code, logos,
trademarks, UI screenshots, people, or watermark.
Avoid: neon, cyberpunk clutter, haze, tiny details, decorative noise, stock illustration look.
```

Adjust the character constraint when people are genuinely essential to the story. Product case
studies should communicate the product through its problem and system, not by imitating its logo
or interface.

Notes that save attempts:

- For an exact count, describe a grid ("two rows of three") instead of a row. Generators
  miscount a long row.
- Name what must stay blank ("the plaques are completely blank", "a dial with a single hand and
  no markings").
- Say where each object sits ("at the back left", "in front of the slab"). Loose subjects come
  back as flat, symmetric front views.

## Generating a batch

Any image generator can be used if the result passes the review below. The 61 covers made in
November 2026 (the archive from March 2024 on and the posts scheduled through July 2027) were
generated in Figma, in the file "santi020k.com · Blog covers v6", which keeps one frame per post
named `<publish date> · <slug>`, newest first, and the rejected attempts in a separate row.

- Generate a whole batch with the same style block and the same model. A second model changes
  the render (softer, hazier) even with an identical prompt.
- Figma's generator returns 1536 × 864 whatever size is requested. Resize to exactly 1600 × 900;
  do not pad or crop.
- A prompt-only generator cannot match an existing image. Do not regenerate one cover with a
  different generator or style block to "fix" it; redo the batch it belongs to or leave it.

## Review and acceptance

Before replacing a cover:

- Confirm the central metaphor matches the article rather than only its tags.
- Count what the article counts.
- Inspect the full image for accidental text, logos, watermarks, faces, and malformed symbols.
- Reject characters or brand marks that were not explicitly requested.
- Check that the focal object survives a centered 16:9 crop and remains clear at card size.
- Confirm the signature is present: dark upper field, lilac floor, one thin circle, one accent.
- Look at the cover in the article's band in light and dark themes, and as a blog row thumbnail.
- Write alt text from what is actually visible in the accepted image, in English and Spanish,
  then run `pnpm run translations:stamp -- <path to index.es.md>`.
- Normalize the accepted image to 1600 × 900 WebP before committing it to the post directory.

Generated source files can remain in the image-generation cache or the Figma file, but the
accepted optimized WebP must live in the repository. Git history is the recovery path for
replaced archive covers.

## Placeholders

A written draft may carry the shared placeholder cover (a graphite panel with one violet band)
until its artwork is ready. Its alt text starts with "Placeholder cover" in English and "Portada
provisional" in Spanish. `pnpm run lint:content` rejects that cover on any post without
`draft: true`, and a due post that still has it is not deployed (see
[deployment](deployment.md)). A title-only draft with an empty body may omit the cover.

## Archive

The archive was migrated to this direction in November 2026. Every cover dated March 2024 to
September 2026, plus the Workspace Organizer draft, was regenerated so the blog reads as one
set. Git history holds the earlier graphite (2024 to 2025) and navy-glow (2026) covers.

Eight covers made in October and November 2026 with an earlier generator were kept: PostLens 2,
the alt-text article, and six scheduled drafts. They follow the same direction but are slightly
darker and glossier than the rest.

Do not replace an existing cover unless the requested work includes a visual change or
migration.
