/**
 * Marks the control under a finger with `data-pressed`, which the hover styles answer to on touch
 * screens (src/plugins/postcss-hover-press.ts).
 *
 * CSS alone cannot do this well. iOS Safari ignores `:active` unless a touch listener is present, and
 * with one it lights whatever the finger lands on for the whole length of a scroll. As native lists
 * do, this waits a moment before showing a press, drops it as soon as the browser takes the gesture
 * for a scroll, and shows a quick tap long enough to be seen. A link that opens a page of the site
 * stays pressed until that page replaces it, so a slow connection still shows what was tapped.
 */
const pressableSelector = 'a[href], button, summary, label, [role="button"], [role="option"]'

/** Longer than the first movement of a scroll takes, shorter than a tap feels late. */
export const pressDelay = 120
/** How long a quick tap stays visible before its colors ease back. */
export const pressHold = 160

export const trackTouchPresses = (root: Document): (() => void) => {
  let pressed: HTMLElement | null = null
  let showTimer: ReturnType<typeof setTimeout> | undefined
  let releaseTimer: ReturnType<typeof setTimeout> | undefined

  const release = () => {
    clearTimeout(showTimer)
    clearTimeout(releaseTimer)

    showTimer = undefined

    pressed?.removeAttribute('data-pressed')

    pressed = null
  }

  const show = () => {
    clearTimeout(showTimer)

    showTimer = undefined

    pressed?.setAttribute('data-pressed', '')
  }

  const onPointerDown = (event: PointerEvent) => {
    release()

    if (event.pointerType !== 'touch' || !event.isPrimary || !(event.target instanceof Element)) return

    const control = event.target.closest<HTMLElement>(pressableSelector)

    if (!control || control.matches(':disabled, [aria-disabled="true"]')) return

    pressed = control

    showTimer = setTimeout(show, pressDelay)
  }

  const onPointerUp = () => {
    if (!pressed) return

    if (showTimer !== undefined) show()

    releaseTimer = setTimeout(release, pressHold)
  }

  // The tapped link leads the way out: keep it lit until the swap removes it. Any other navigation
  // (the back gesture, a form) has nothing pressed to show.
  const onNavigation = (event: Event) => {
    if (pressed && 'sourceElement' in event && event.sourceElement === pressed) clearTimeout(releaseTimer)
    else release()
  }

  root.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true })
  root.addEventListener('pointerup', onPointerUp, { capture: true, passive: true })
  root.addEventListener('pointercancel', release, { capture: true, passive: true })
  root.addEventListener('astro:before-preparation', onNavigation)
  root.addEventListener('astro:after-swap', release)
  // A page restored from the back/forward cache returns as it was left, pressed link included.
  root.defaultView?.addEventListener('pageshow', release)

  return () => {
    release()
    root.removeEventListener('pointerdown', onPointerDown, true)
    root.removeEventListener('pointerup', onPointerUp, true)
    root.removeEventListener('pointercancel', release, true)
    root.removeEventListener('astro:before-preparation', onNavigation)
    root.removeEventListener('astro:after-swap', release)
    root.defaultView?.removeEventListener('pageshow', release)
  }
}
