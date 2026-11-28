# Travel photography

Picked from Santiago's Photos library, at his request, for the v6 home hero wall in November 2026.
The library is unchanged. Only optimized WebP copies with the metadata stripped are kept here,
with no GPS, capture data, or device information.

| Asset | Source | Treatment |
| --- | --- | --- |
| `andes-from-above.webp` | `IMG_3605`, Jul 2023 | Original travel photograph. |
| `balloons-at-sunrise.webp` | `IMG_1581`, Dec 2023 | Original travel photograph, with Santiago's own Photos edit. |
| `bay-at-night.webp` | `IMG_4634`, Apr 2026 | Original travel photograph, with Santiago's own Photos edit. |
| `falls-in-the-mist.webp` | `IMG_7633`, Oct 2022 | Original travel photograph. |
| `lake-and-islands.webp` | `IMG_2220`, Jan 2023 | Original travel photograph. |
| `ruins-and-peak.webp` | `IMG_3364`, Jul 2023 | Original travel photograph. |
| `skyline-from-above.webp` | `IMG_8166`, Apr 2025 | Original travel photograph, from the library's full-screen preview. |

There are no people in any of the frames, and nothing is generated or retouched. All seven share
one tone and color grade, so they read as a set on the wall. The grade changes only tone and
color, never content:

- a partial white balance per photo
- black point, white point and midtones moved partway toward shared targets (the night photo
  much less, so it stays night)
- the same soft curve on every photo, with lifted blacks and gentler whites
- saturation lowered to 78%
- a light split tone: brand violet in the shadows, warm cream in the highlights

The grade is applied once to the library exports with NumPy (see the hero mosaic notes in the
project docs). Each photo was resized without enlargement to 1600px on the long side and encoded
as WebP at quality 78. Astro makes the smaller responsive versions. Crops (4:5 portrait, 3:2
landscape) happen in CSS at display time.

Don't add precise locations to captions or alt text.
