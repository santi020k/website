/**
 * Keeps a pressed control where the pointer found it while its Lumen reveal is still entering.
 *
 * Lumen's reveal controller (7.0) finishes a reveal "without animation" when focus enters it: it adds
 * `is-revealed` and drops `data-ui-scroll-reveal-bound`, which removes the entrance transition, so
 * the group jumps to rest at once. That suits keyboard focus, but a mouse press focuses links,
 * buttons and summaries too: the group then jumps by its reveal distance between the press and the
 * release, the release lands on another element, and the click is lost (pagination, the comments
 * disclosure, copy-link). For a press, this puts the entrance transition back in the same task,
 * before anything paints or hit-tests again, so the group rises from where it was instead.
 *
 * Remove this once Lumen stops snapping reveals on pointer focus; it relies on the two state hooks
 * named above, and if Lumen renames them it does nothing.
 */
const revealSelector = '[data-ui-scroll-reveal], [data-ui-reveal-group], [data-ui-split-text]'

const boundRevealsAround = (target: EventTarget | null): HTMLElement[] => {
  const roots: HTMLElement[] = []

  if (!(target instanceof Element)) return roots

  for (
    let root = target.closest<HTMLElement>(revealSelector);
    root;
    root = root.parentElement?.closest<HTMLElement>(revealSelector) ?? null
  ) {
    if (root.dataset.uiScrollRevealBound === 'true') roots.push(root)
  }

  return roots
}

export const keepPressedRevealsInPlace = (root: Document): (() => void) => {
  let pressed: HTMLElement[] = []

  const onPointerDown = (event: Event) => {
    pressed = boundRevealsAround(event.target)
  }

  const release = () => {
    pressed = []
  }

  // Runs after the reveal root's own focusin listener, which the event reaches first as it bubbles.
  const onFocusIn = () => {
    for (const reveal of pressed) {
      if (
        reveal.isConnected &&
        reveal.dataset.uiScrollRevealBound === undefined &&
        reveal.classList.contains('is-revealed')
      )
        reveal.dataset.uiScrollRevealBound = 'true'
    }

    release()
  }

  root.addEventListener('pointerdown', onPointerDown, true)
  root.addEventListener('pointerup', release, true)
  root.addEventListener('pointercancel', release, true)
  root.addEventListener('focusin', onFocusIn)

  return () => {
    release()
    root.removeEventListener('pointerdown', onPointerDown, true)
    root.removeEventListener('pointerup', release, true)
    root.removeEventListener('pointercancel', release, true)
    root.removeEventListener('focusin', onFocusIn)
  }
}
