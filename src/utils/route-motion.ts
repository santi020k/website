/**
 * The site's route map for Lumen's route motion. The header's section links, in menu order, are
 * the map (`data-ui-route-section`), numbered archive pages pan through their pages, and the same
 * page in another language only fades. Base passes these options to `bindLumenRouteMotion`, and
 * tests resolve moves with the same options through Lumen's pure `resolveLumenRouteMove`.
 */
import type { LumenRouteMoveInput } from '@santi020k/lumen-core'

import { stripLocale } from '@/i18n'

export const siteRouteMotion = {
  archivePages: true,
  normalizePath: stripLocale
} as const satisfies Pick<LumenRouteMoveInput, 'archivePages' | 'normalizePath'>
