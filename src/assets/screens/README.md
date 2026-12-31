# Site screenshots

The home page uses project screens in `MonoBuilds.astro`. Case studies reuse them
with English and Spanish descriptions in `src/data/project-detail-cover.ts`.
Local builds can preview designs that differ from the public site. Keep the public links
and release information separate from the preview.

## Local captures from December 2026

Serve the static build in the sibling repository on localhost. Use Playwright with Chromium,
reduced motion and a fresh profile. Wait for the fonts and visible images, then capture the
first viewport. Every project uses the same two sizes, in WebP at quality 85:

- Desktop: 1440×900 (2×), resized to 1920px wide, in dark mode.
- Phone: 390×844 (3×), resized to 780px wide. Show the app when the project has one. Otherwise
  show the same page in light mode, or in dark mode when the site has no light version.

The build paths start in the parent folder. Captures are from December 16 unless noted.

| Asset prefix | Local build | Views |
| --- | --- | --- |
| `aaronmgz` | `aaronmgz/apps/web/dist` | Dino Navidad preview in Spanish, on both sizes. Only the opening scene. |
| `astro-doctor` | `astro-doctor/apps/docs/dist` | Home. |
| `auth` | `auth/apps/website/dist` | Home with the two app identities. |
| `between-contractions` | `betweencontractions/apps/website/dist` | Orbit home. The phone is the iPhone app in the simulator, in light mode with no contractions. The watch is the Apple Watch app at 416×496. |
| `commitprompt` | <https://commitprompt.santi020k.com/> | Home of the released 2.0.0 site. |
| `coolstead` | `coolstead/apps/website/dist/client` | Home with the cooling module. |
| `dep-beacon` | `dep-beacon/apps/docs/dist` | Home with the lighthouse. |
| `doppel` | `doppel/website/dist` | Home with the two badged Chrome icons. Build with `DOPPEL_PUBLISHED_VERSION` set. |
| `edge` | `edge/apps/website/dist` | Home with the orange diamond, December 19. |
| `eslint-config-basic` | <https://eslint.santi020k.com/> | Home of the released 3.9.0 docs, December 24. |
| `lumen-dots` | `lumen/apps/dots/dist` | Opening particle scene on both sizes, December 31. |
| `lumen-ui` | `lumen/apps/docs/dist` | Lumen 6 home. |
| `pawl` | `pawl/apps/docs/dist` | Home. The opening stays dark in both modes. |
| `postlens` | `post-lens/apps/website/dist` | Light home. Its phone is the editor in `src/content/project/postlens/`. |
| `quality` | <https://quality.santi020k.com/> | Home of the released Quality 4 site with the example run, December 23. |
| `react-js-colombia` | `react-js-colombia/dist` | English home with the finished 2027, December 24. The site has no light version. |
| `roadscore` | `roadscore/apps/web/.browser-test-dist` | Home. The phone is the game's start screen at `/app/`, from December 15. |
| `santi020k-theme` | <https://theme.santi020k.com/> | Phone only. |
| `site` | `site/apps/website/dist` | Home with the indigo page mark, December 19. |
| `tilde` | `tilde/site/dist` | Home with the v0.5.0 install command and live `src/cache.rs` report. |
| `vdiff` | `vdiff/apps/website/dist` | Home with the comparison slider on December 20. Both screens show the local site preview. |
| `way` | `santi020k-way/apps/website/dist` | Engineering handbook home on December 29. |

The Stickers gallery in `src/content/project/stickers/` follows the same two sizes. Its phone
shows Noah's “¡Al parque!” sticker.

`el-culto` (December 15, 1728×972) and `og` (December 15, 1600×900) keep their earlier
captures. Retake `og` at the sizes above when its redesign is finished.

The PostLens and Lumen galleries in `src/content/project/` have their own captures, from the
iOS simulator and the Apple playground.

## Earlier captures

| Asset | Source |
| --- | --- |
| `pads-home.webp` | <https://pads.com.co/> on Nov 25, 2026 at 1440×900 in dark mode, WebP quality 80. |
| `santi020k-theme-home.webp` | <https://theme.santi020k.com/> (v5.0.1) on Dec 16, 2026 at 1440×900 in dark mode. |

The case studies use the Void and X Games screenshots from their project folders. Void.GG
opens behind an age confirmation, and the archived X Games site was unreachable from the
capture environment. Use only the cover for Smith Commerce on the home page, by request.

Recapture when a site's first screen changes noticeably.
