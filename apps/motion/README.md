<!-- cspell:ignore HyperFrames GSAP FFmpeg FFprobe MP4 Holizna Higgsfield -->
# Website motion studio

A private Astro workspace for **A website, over time**: a 30-second film about the
five design eras of santi020k.com. It follows the Lumen motion studio strategy:
local assets, one paused GSAP timeline, an interactive preview, and local
[HyperFrames](https://hyperframes.app/docs/1-startup/2-quickstart) MP4 exports.

## Preview and export

Use the repository's Node 24 and pnpm 12 versions, from the repository root:

```bash
pnpm --filter @santi020k/website-motion dev
pnpm --filter @santi020k/website-motion build
pnpm --filter @santi020k/website-motion check
pnpm --filter @santi020k/website-motion test
pnpm --filter @santi020k/website-motion check:composition
pnpm --filter @santi020k/website-motion render:portrait
pnpm --filter @santi020k/website-motion render:square
pnpm --filter @santi020k/website-motion render:landscape
```

The preview runs at `http://127.0.0.1:4342/`. Playback starts only on request.
Chapter buttons seek to fully assembled frames. Switching format preserves the
selected chapter. Reduced motion disables playback and keeps still-frame controls.
Preview messages check origin, sender, shape, and finite seek values.

Tests build on the canonical `pnpm run test:motion` command, start their own preview
on port 4343, and use installed Chrome. Set `WEBSITE_MOTION_PORT` to a free port if
needed. Install Chrome before running this workspace's browser tests.

Browser tests launch Chrome with `--disable-audio-output`. Chromium keeps its audio
output path but [substitutes a fake OS-level stream](https://chromium.googlesource.com/chromium/src/+/f29eb01290cd36a30177ecf8197f906c01088a0d),
so music tests do not depend on host audio devices, which can leave native media
time stuck at zero. The tests verify
element playback and timeline synchronization, not physical speaker output. Preview
and render commands do not use this flag.

Local rendering needs Chrome, FFmpeg, and FFprobe. All exports use 30 fps:

| Format    | Dimensions  | Output                                  |
| --------- | ----------- | --------------------------------------- |
| Portrait  | 1080 × 1920 | `renders/website-history-portrait.mp4`  |
| Square    | 1080 × 1080 | `renders/website-history-square.mp4`    |
| Landscape | 1920 × 1080 | `renders/website-history-landscape.mp4` |

The three films include an edited excerpt of **Chills by Holizna**, dedicated to
the public domain under CC0 1.0. See [source, license, and edit details](audio/README.md).
The preview starts paused with music off; its Music button enables playback on
request. Seeking, pausing, switching format, and reduced motion stop the audio.
There is no voiceover. Render commands disable HyperFrames telemetry. Files remain
local; rendering does not publish or deploy them.

## Story and source

| Time    | Chapter                                                       |
| ------- | ------------------------------------------------------------- |
| 0–4 s   | Purple brand reveal: A website, over time                     |
| 4–8 s   | V1: personal introduction and selected work                   |
| 8–12 s  | V2: purple identity, writing, and projects                    |
| 12–16 s | V3: shared design system and product family                   |
| 16–20 s | V4: warmer portrait and sculpted editorial canvas             |
| 20–24 s | V5: editorial spreads, case-study evidence, and reading paths |
| 24–30 s | Closing signature: Always a work in progress                  |

The metadata comes from `packages/website-history/versions.json` and `current.json`.
The real desktop and mobile captures come from `src/assets/website-history/`.
V1 and V2 are curated design eras, not retrospective release numbers. The film
uses the same snapshots as the history page and does not regenerate the exhibits.
Update captures through the existing history capture workflow, then rebuild here.

`src/composition.ts` owns chapter timing and change summaries.
`src/pages/[format].astro` owns the shared film structure. `src/scripts/timeline.ts`
owns every animation and registers the timeline using the composition ID, as
required by the [GSAP authoring contract](https://hyperframes.app/docs/3-guides/3-gsap-animation).
`src/styles/composition.css` owns format-specific layout and uses public Theme tokens.
The preview uses Lumen buttons, badges, and links.

`src/components/BrandBookend.astro` shares the opening and ending structure across
all three formats. Both films use the same Parallel mark from
`@santi020k/theme/assets/logos/logo-square.svg`. The animated signature
and four nested frames connect the identity to the five eras. Square and portrait layouts have
their own type sizes, spacing, and safe margins; they are not cropped exports.
The decorative frame group intentionally continues beyond the canvas edge; only
that group declares HyperFrames' `data-layout-allow-overflow` contract. Text and
brand content remain inside the composition.

There are no browser-clock CSS animations or live embedded websites in the film.
Seeking is deterministic, including backwards. Generated assets, stills, static
output, and renders are ignored. The studio is excluded from deployment assembly
and release versioning; production website dependencies do not import it.

Exports use screenshot capture. The accelerated capture path produced an empty
frame during local verification, so render scripts explicitly disable it.

Portrait content leaves space for social overlays, but each platform's upload
preview must be checked before publication. The ending links to the visible,
indexable history page. Attribution: [Santiago Molina](https://santi020k.com).

## Validation and recovery

`pnpm run verify:fast` checks the studio alongside the website and archives,
including its own build and browser tests. `check:composition` additionally checks
all export formats with HyperFrames; since HyperFrames 0.10 it reads the soundtrack with
FFprobe, so it needs FFmpeg installed like the renders do. Tests verify local assets, chapter text and
layout, deterministic seeking, keyboard controls, reduced motion, music playback
and recovery, and preview accessibility. They save temporary representative stills
under `renders/stills/`, including both bookends in every format.

To revise or remove this film, edit or remove the private workspace and its root
scripts/catalog entries. It has no production data or public runtime contract.
Do not manually edit generated `dist/`, `public/assets/`, or MP4 output.

## Homepage product film

`/products/` and `/products-portrait/` share six scenes and the same 30-second clock.
The desktop cut is 1920 × 1080. The phone cut is 1080 × 1350, with the titles
above the demos and the tool keys in two columns. Both use the site's Inter font.
Only the silent preview loads before a visitor requests playback, on wide screens
with motion enabled and data saver off.

| Time   | Scene           | Source                                                      |
| ------ | --------------- | ----------------------------------------------------------- |
| 0–3s   | Key press       | The violet terminal key lights up                           |
| 3–9s   | Lumen UI        | Task entry in Atlas, then a pullback to the full dashboard  |
| 9–13s  | Web to iOS      | Light Atlas and a SwiftUI release checklist                 |
| 13–21s | PostLens        | Vibrant and original comparison, then three sample photos   |
| 21–26s | Developer tools | Eight project marks, including Commitprompt 2 and Quality 4 |
| 26–30s | Santiago Molina | The key lifts and the camera pulls back to the signature    |

The original 3D keyboard shots in `captures/keypress.mp4` and `captures/release.mp4`
were ray traced in Higgsfield's cloud sandbox. The key carries the Parallel terminal
mark. The separate `audio/keypress.mp3` track contains keyboard, shutter and
transition effects made there for this timeline. Both cuts mix it with the local
[CC0 instrumental](audio/README.md). The two keyboard shots, recordings and audio
tracks are source assets. The studio builds and renders offline.

The Lumen and PostLens recordings in `captures/` were made locally on October 28, 2026. Lumen used the
local docs workbench with illustrative data. PostLens used the development
2.1.0 simulator build and the repository's generated alpine-lake fixture, with
no personal photo-library or customer data. The Lumen crop follows the workbench to remove focus-induced page scrolling.
Idle moments were trimmed and the
PostLens interaction was accelerated for the eight-second scene. These captures
demonstrate interfaces; they do not establish store or provider availability.
The native Lumen scene is a still capture, identified separately from recordings. Its desktop image is eager-loaded and match-cuts directly from the recording, without a delayed image start or opacity fade. The recorded workspace uses its actual first frame as a poster while decoding. Both Lumen scenes use direct cuts with a continuously visible workspace.

The December 15, 2026 exports pair those recordings with the Lumen 6 Atlas and SwiftUI stills, the new PostLens icon and the updated Quality and OG marks. The original interactions still show the October builds.

The three generated PostLens samples come from the PostLens website's
`apps/website/src/assets/demo/` (September 13, 2026). The lake fills the frame
behind the editor and joins the sunset and village at the end of the shot.
The workspace zoom, the trim around the light dashboard and the opening lake
zoom intentionally crop their media to the frame. The two phone scenes share
one bezel and position so the editor replaces the checklist in place.

The tool keys import the current marks from the main site's project entries.
Keep the ESLint Config Basic square mark with two sliders. The December 17
export introduced the Commitprompt 2 mark and the December 23 export added
Quality 4. Both are carried forward into this cut.

```bash
pnpm --filter @santi020k/website-motion build
HYPERFRAMES_NO_TELEMETRY=1 pnpm --filter @santi020k/website-motion exec hyperframes check dist/products --strict
HYPERFRAMES_NO_TELEMETRY=1 pnpm --filter @santi020k/website-motion exec hyperframes render dist --composition products/index.html --output renders/santi020k-products.mp4 --fps 30 --quality delivery --workers 2 --experimental-fast-capture=false
```

Render the phone cut with `--composition products-portrait/index.html` and
`--output renders/santi020k-products-portrait.mp4`. Run the strict composition
check against `dist/products-portrait` as well.

Encode both delivery renders outside `public/` with FFmpeg. Use H.264 with the
slow preset, constant rate factor 21, 4:2:0 chroma and MP4 fast start. Keep
the original AAC track and force key frames at 3, 9, 13, 21 and 26 seconds
for seeking. Copy the finished MP4 files into `public/media/products/`.

The silent preview is a separate six-second looping camera move at 30 fps.
The violet key stays to the right of the play control. Render at 3840 × 2160,
then downsample to a 3072 × 1728 master. All three MP4 exports use fast start
and omit audio. The player loads one when the frame enters the viewport.

| Preview file                         | Dimensions  | Encoding                    |
| ------------------------------------ | ----------- | --------------------------- |
| `santi020k-products-loop.mp4`        | 1920 × 1080 | Two-pass H.264 at 885 kb/s  |
| `santi020k-products-loop-3k-av1.mp4` | 3072 × 1728 | AV1 at CRF 30, preset 6     |
| `santi020k-products-loop-3k.mp4`     | 3072 × 1728 | Two-pass H.264 at 1850 kb/s |

Above 1920 physical pixels, prefer AV1 when the browser can decode it.
Export the loop's first frame as `poster.webp` at 3072px and `poster-small.webp`
at 1440px. The film's portrait poster comes from the portrait cut's first frame.
Refresh both keyboard shots, the preview and both posters if the mark changes.

The shipped posters and localized WebVTT tracks live beside the MP4 files. Keep their
timing aligned when changing the composition. Review desktop and mobile playback,
caption selection, focus restoration, video failure, and JavaScript-free access.
