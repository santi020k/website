/**
 * Route motion: which way a page change moves, so the site reads as one connected map.
 *
 * The header's primary sections sit side by side in menu order, so choosing one pans the
 * way the navigation reads, and archives pan through their numbered pages. Opening
 * something from a page rises over it; returning to a section or an enclosing page
 * settles back. A history step back replays the move that led forward, in reverse. The
 * same page in another language only fades.
 */
import { stripLocale } from '@/i18n'

export type RouteMotion = 'deeper' | 'fade' | 'next' | 'prev' | 'up'

export interface RouteMove {
  /** The current section changes along the header, so its marker can travel between links. */
  glide: boolean
  motion: RouteMotion
}

interface RouteMoveInput {
  /** Astro's navigation direction: `back` for a history step back, `forward` otherwise. */
  direction: string
  from: URL
  /** Section root paths in header order, localized or not, starting with home. */
  sections: readonly string[]
  to: URL
}

const reversed: Record<RouteMotion, RouteMotion> = {
  deeper: 'up',
  fade: 'fade',
  next: 'prev',
  prev: 'next',
  up: 'deeper'
}

const normalize = (pathname: string): string => {
  const path = stripLocale(pathname)

  return path.endsWith('/') ? path : `${path}/`
}

// Archives number their later pages in a final segment: /blog/, /blog/2/, /blog/3/.
const archivePage = (path: string): { base: string; page: number } => {
  const match = /^(.*\/)(\d+)\/$/u.exec(path)

  return match?.[1] && match[2] ? { base: match[1], page: Number(match[2]) } : { base: path, page: 1 }
}

// A page belongs to its own section root or to the deepest root that encloses it. Home
// encloses only itself.
const sectionOf = (path: string, sections: readonly string[]): number | undefined => {
  let section: number | undefined
  let matched = 0

  sections.forEach((root, index) => {
    const encloses = root === '/' ? path === '/' : path.startsWith(root)

    if (encloses && root.length > matched) {
      section = index

      matched = root.length
    }
  })

  return section
}

const forwardMove = (source: string, target: string, sections: readonly string[]): RouteMove => {
  if (source === target) return { glide: false, motion: 'fade' }

  const sourceSection = sectionOf(source, sections)
  const targetSection = sectionOf(target, sections)

  // Choosing a section root from anywhere in another section pans toward it.
  if (
    sourceSection !== undefined &&
    targetSection !== undefined &&
    sourceSection !== targetSection &&
    sections[targetSection] === target
  ) {
    return { glide: true, motion: targetSection > sourceSection ? 'next' : 'prev' }
  }

  const sourcePage = archivePage(source)
  const targetPage = archivePage(target)

  if (sourcePage.base === targetPage.base) {
    return { glide: false, motion: targetPage.page > sourcePage.page ? 'next' : 'prev' }
  }

  if (source !== '/' && target.startsWith(source)) return { glide: false, motion: 'deeper' }

  if (source.startsWith(target) || sections.includes(target)) return { glide: false, motion: 'up' }

  return { glide: false, motion: 'deeper' }
}

export const getRouteMove = ({ direction, from, sections, to }: RouteMoveInput): RouteMove => {
  const roots = sections.map(normalize)
  const source = normalize(from.pathname)
  const target = normalize(to.pathname)

  if (direction !== 'back') return forwardMove(source, target, roots)

  const { glide, motion } = forwardMove(target, source, roots)

  return { glide, motion: reversed[motion] }
}
