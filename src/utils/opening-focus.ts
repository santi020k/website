/**
 * Keyboard focus never lands on unpainted content. The page openings (styles/partials/openings.css
 * and the stage titles' SplitText letters) are CSS animations that start hidden and wait while the
 * greeting covers the page, so a reader who tabs into main straight away could focus a control
 * that is still transparent. When keyboard focus moves inside main, every finite CSS animation in
 * main finishes at once, which leaves each element at rest.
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
  finish: () => void
}

/** Finishes the finite CSS animations running inside `main`, leaving each element at rest. */
export const finishEntrances = (main: Element, animations: Iterable<EntranceAnimation>): void => {
  for (const animation of animations) {
    const target = animation.effect?.target
    const iterations = animation.effect?.getTiming().iterations

    if (
      animation.animationName !== undefined &&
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

    finishEntrances(main, root.getAnimations())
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
