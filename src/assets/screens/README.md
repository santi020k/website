# Site screenshots

The home page uses these screens as decorative tiles in `MonoHero.astro`. Case studies
reuse them with English and Spanish descriptions in `src/data/project-detail-cover.ts`.
Local builds can preview designs that differ from the public site. Keep the public links
and release information separate from the preview.

## Local captures from December 2026

Serve the static build in the sibling repository on localhost. Use Playwright with Chrome,
reduced motion and a fresh profile. Wait for the fonts and visible images. Capture the first
viewport at 1440×810 (2×) or 390×844 (3×) and resize to 1920px or 780px wide in WebP at
quality 85. Use dark mode unless indicated below. Captured December 15 unless noted. The build paths start in the parent folder.

| Asset prefix | Local build | Views |
| --- | --- | --- |
| `aaronmgz` | `aaronmgz/apps/web/dist` | Dino Navidad preview. Spanish home and English phone at `/en/`. Only the opening scene. |
| `auth` | `auth/apps/website/dist` | Home with the two app identities at 1600×900. |
| `between-contractions` | `betweencontractions/apps/website/dist` | Orbit preview. English home in light mode at 1504×846 and Spanish phone timer at `/es/app/`. |
| `coolstead` | `coolstead/apps/website/dist/client` | Home with the cooling module. |
| `dep-beacon` | `dep-beacon/apps/docs/dist` | Home with the lighthouse. |
| `doppel` | `doppel/website/dist` | Home with the work and personal Dock badges at 1248×702. |
| `edge` | `edge/apps/website/dist` | Dark home and light phone with the orange diamond, December 19. |
| `el-culto` | `el-culto/apps/web/dist` | Fede and Lito on the Spanish home at 1728×972 and English phone at `/en/`, both in light mode. |
| `lumen-ui` | `lumen/apps/docs/dist` | Lumen 6 home at 1440×900 and Atlas dashboard at 1440×810, both at quality 80. |
| `og` | `og/apps/web/dist` | Product preset on the home page at 1600×900 and on the phone. |
| `pawl` | `pawl/apps/docs/dist` | Home with the installation tabs under the wheel at 1600×900. |
| `quality` | `quality/apps/site/.astro-dist` | Quality 3 home in dark mode at 1312×738 and phone in light mode. |
| `roadscore` | `roadscore/apps/web/dist` | Cruise preview. Desktop home and mobile game start screen at `/app/`. |
| `site` | `site/apps/website/dist` | Dark home and light phone with the indigo page mark, December 19. |

The galleries in `src/content/project/` have their own captures. Lumen pairs the light
Atlas workspace with the iPhone release checklist from its Apple playground. PostLens
uses the gallery and editor from the local iOS simulator with generated sample photos.

## Earlier captures

| Asset | Source |
| --- | --- |
| `astro-doctor-home.webp` | <https://doctor.santi020k.com/> from the local Pulse build on Dec 13, 2026. |
| `pads-home.webp` | <https://pads.com.co/> on Nov 25, 2026 at 1440×900 in dark mode, WebP quality 80. |
| `santi020k-theme-home.webp` | <https://theme.santi020k.com/> from the local Parallel build on Dec 15, 2026. |

The wall reuses the Void and X Games screenshots from their project folders. Void.GG
opens behind an age confirmation, and the archived X Games site was unreachable from the
capture environment. Smith Commerce appears only as its cover, by request.

Recapture when a site's first screen changes noticeably.
