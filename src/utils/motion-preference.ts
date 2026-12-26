/**
 * Whether the page should hold still. Two things ask for it: the system's reduced-motion setting,
 * and the footer's MotionToggle, which marks the root with `data-ui-motion="reduce"` and remembers
 * the choice (Lumen's `lumen-motion` storage key, applied before the first paint in ThemeProvider).
 */
export const isMotionPaused = (): boolean => document.documentElement.dataset.uiMotion === 'reduce'

export const prefersReducedMotion = (): boolean =>
  isMotionPaused() || window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Runs the listener each time a visitor pauses or resumes motion. */
export const onMotionToggle = (listener: () => void, options?: AddEventListenerOptions): void => {
  document.addEventListener('ui:motion-change', listener, options)
}
