/**
 * Lets the site write `:hover` once and have it read well under a pointer and under a finger.
 *
 * Touch browsers apply `:hover` on contact and keep it until the next tap: a row stays lit after
 * the finger that scrolled past it has gone, and a tapped button never returns to rest. So each
 * rule that uses `:hover` becomes two, in the same place:
 *
 *   .row:is(:hover, :focus-visible) { … }                                as written
 *   .row:is([data-pressed], :focus-visible) { … }                        a press, on any screen
 *   @media (hover: hover) { .row:is(:hover, :focus-visible) { … } }      a real pointer
 *
 * `trackTouchPresses` (src/utils/touch-press.ts) sets `data-pressed` while a finger holds a control.
 * An attribute weighs the same as a pseudo-class, so the cascade does not change. Rules already
 * inside a hover media query are for pointers only and stay as they are, like Tailwind's `hover:`.
 */
import type { AstroUserConfig } from 'astro'

type CssOptions = NonNullable<NonNullable<AstroUserConfig['vite']>['css']>
type PostcssPlugin = NonNullable<Exclude<NonNullable<CssOptions['postcss']>, string>['plugins']>[number]

/** `:hover` itself, never an escaped class name such as `.hover\:underline`. */
const hoverPattern = /(?<!\\):hover(?![\w-])/gu
const pseudoElementHoverPattern = /::[\w-]+(?:\([^()]*\))?:hover(?![\w-])/u
const negationPattern = /:not\((?:[^()]|\([^()]*\))*\)/gu
const hoverMediaPattern = /\(\s*(?:any-)?hover\s*:\s*hover\s*\)/u

/** A selector that only excludes hovered elements describes the resting state, so it stays as written. */
const respondsToHover = (selector: string): boolean => selector.replace(negationPattern, '').search(hoverPattern) !== -1

interface HoverSplit {
  /** Selectors for a real pointer. */
  pointer: string[]
  /** The same rule for every screen, with a press in place of the hover. */
  pressed: string[]
}

/** Splits a rule's selector list, or returns `undefined` when nothing in it responds to hover. */
export const splitHoverSelectors = (selectors: readonly string[]): HoverSplit | undefined => {
  const pointer = selectors.filter(respondsToHover)

  if (pointer.length === 0) return undefined

  const pressed = selectors
    // An attribute cannot follow a pseudo-element, and one invalid selector would drop the whole rule.
    .filter(selector => !pseudoElementHoverPattern.test(selector))
    .map(selector => (respondsToHover(selector) ? selector.replace(hoverPattern, '[data-pressed]') : selector))

  return { pointer, pressed }
}

interface StyleNode {
  params?: string
  parent?: StyleNode | undefined
}

/** Whether a rule already sits inside a hover media query, at any depth. */
export const isPointerOnly = (node: StyleNode): boolean => {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (parent.params !== undefined && hoverMediaPattern.test(parent.params)) return true
  }

  return false
}

export const postcssHoverPress = (): PostcssPlugin => ({
  postcssPlugin: 'santi020k-hover-press',
  Rule(rule, { AtRule }) {
    const split = splitHoverSelectors(rule.selectors)

    if (!split || isPointerOnly(rule)) return

    const media = new AtRule({ name: 'media', params: '(hover: hover)', ...(rule.source && { source: rule.source }) })

    media.append(rule.clone({ selectors: split.pointer }))
    rule.after(media)

    if (split.pressed.length === 0) rule.remove()
    else rule.selectors = split.pressed
  }
})
