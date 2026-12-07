/**
 * Keyboard focus never lands on unpainted content. The page openings (styles/partials/openings.css
 * and the stage titles' SplitText letters) are CSS animations that start hidden and wait while the
 * greeting covers the page, so a reader who tabs into main straight away could focus a control
 * that is still transparent. When keyboard focus moves inside main, every finite, time-based CSS
 * animation in main finishes at once, which leaves each element at rest. Scroll-driven animations
 * (the sheet arcs and Lumen's Parallax) follow a scroll or view timeline instead of the document's,
 * and finishing one would hold it at its end for the rest of the page, so they are left alone.
 *
 * Pointer focus is left alone: finishing an entrance under a press would move the target between
 * the press and the release, and the click would miss it (see reveal-press.ts). Lumen's own scroll
 * reveals already finish when focus enters them.
 */
/** The part of a Web Animation this reads; `animationName` marks a CSS animation. */
export interface EntranceAnimation {
  readonly animationName?: string
  readonly effect: { getTiming: () => { iterations?: number }; readonly target?: Element | null } | null
  readonly playState: string
  readonly timeline: object | null
  finish: () => void
}

/**
 * Finishes the finite CSS animations running inside `main` on the document timeline, leaving each
 * element at rest. `documentTimeline` is the page's own timeline (`document.timeline`).
 */
export const finishEntrances = (
  main: Element,
  animations: Iterable<EntranceAnimation>,
  documentTimeline: object
): void => {
  for (const animation of animations) {
    const target = animation.effect?.target
    const iterations = animation.effect?.getTiming().iterations

    if (
      animation.animationName !== undefined &&
      animation.timeline === documentTimeline &&
      animation.playState !== 'finished' &&
      iterations !== undefined &&
      Number.isFinite(iterations) &&
      target instanceof Element &&
      main.contains(target)
    )
      animation.finish()
  }
}

export const finishOpeningsOnKeyboardFocus = (root: Document): (() => void) => {
  let keyboard = false

  const onKeyDown = () => {
    keyboard = true
  }

  const onPointerDown = () => {
    keyboard = false
  }

  const onFocusIn = (event: FocusEvent) => {
    const main = root.querySelector('main')

    if (!keyboard || !(event.target instanceof Node) || !main?.contains(event.target)) return

    finishEntrances(main, root.getAnimations(), root.timeline)
  }

  root.addEventListener('keydown', onKeyDown, true)
  root.addEventListener('pointerdown', onPointerDown, true)
  root.addEventListener('focusin', onFocusIn)

  return () => {
    root.removeEventListener('keydown', onKeyDown, true)
    root.removeEventListener('pointerdown', onPointerDown, true)
    root.removeEventListener('focusin', onFocusIn)
  }
}
