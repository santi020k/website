import { isLumenMotionPaused, lumenMotionChangeEventName } from '@santi020k/lumen-core'

/**
 * Whether the page should hold still. Two things ask for it: the system's reduced-motion setting,
 * and the footer's MotionToggle, which marks the root with `data-ui-motion="reduce"` and remembers
 * the choice (Lumen's `lumen-motion` storage key, applied before the first paint in ThemeProvider).
 * Lumen's motion-pause contract owns the root marker and the change event, so site scripts read the
 * same state the toggle writes.
 */
export const isMotionPaused = (): boolean => isLumenMotionPaused(document.documentElement)

export const prefersReducedMotion = (): boolean =>
  isMotionPaused() || window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Runs the listener each time a visitor pauses or resumes motion. */
export const onMotionToggle = (listener: () => void, options?: AddEventListenerOptions): void => {
  document.addEventListener(lumenMotionChangeEventName, listener, options)
}
