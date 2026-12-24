/**
 * Keeps fast scrolling from landing on blank sections while Lumen reveals catch up.
 *
 * A Lumen reveal (7.0) hides its content while it is bound (`data-ui-scroll-reveal-bound="true"`)
 * and starts a slow entrance once 15% of it is in view. A reader who flings the page, or jumps with a
 * skip link or fragment, arrives at sections that are still waiting for that threshold or only
 * starting a one-second, staggered entrance, so the screen reads as empty for a moment.
 *
 * When the page moves faster than a reader can follow, or jumps, this finishes every bound reveal
 * that is already in view or above it, the way Lumen itself finishes one for keyboard focus: it adds
 * `is-revealed` and drops the bound hook, which removes the hiding styles without an entrance. Slow
 * scrolling keeps the entrances. Without JavaScript nothing is ever bound, and with reduced motion
 * Lumen shows reveals at rest, so this only acts while motion runs.
 *
 * Remove this once Lumen catches up fast scrolling itself; it relies on the two state hooks named
 * above, and if Lumen renames them it does nothing.
 */
const revealSelector = '[data-ui-scroll-reveal], [data-ui-reveal-group], [data-ui-split-text]'

/** Viewport heights per second above which entrances give way to content. */
export const fastScrollRate = 2.5

/** A single jump of this many viewport heights counts as a jump, whatever its speed. */
const jumpShare = 1.5

/** How long after a fast step slower scrolling still finishes what it reaches, in milliseconds. */
const catchUpWindow = 900

/** How long the page must rest before a last check for what the scroll reached, in milliseconds. */
const settleDelay = 140

interface ScrollSample {
  time: number
  top: number
}

/** How fast the page moved between two samples, in viewport heights per second. */
export const scrollRate = (previous: ScrollSample, next: ScrollSample, viewportHeight: number): number => {
  const elapsed = next.time - previous.time

  if (viewportHeight <= 0) return 0

  const distance = Math.abs(next.top - previous.top) / viewportHeight

  if (distance >= jumpShare) return Number.POSITIVE_INFINITY

  return elapsed > 0 ? (distance * 1000) / elapsed : 0
}

/** Whether a reveal's box has reached the viewport, or already passed above it. */
export const isReachedReveal = (bounds: Pick<DOMRect, 'height' | 'top' | 'width'>, viewportHeight: number): boolean =>
  bounds.width > 0 && bounds.height > 0 && bounds.top < viewportHeight

/** Finishes the bound reveals the reader has reached without their entrance. Returns how many. */
export const finishReachedReveals = (root: Document): number => {
  const view = root.defaultView

  if (!view) return 0

  let finished = 0

  for (const reveal of root.querySelectorAll<HTMLElement>(revealSelector)) {
    // A reveal Lumen has only just started is still bound, and finishing it cuts its entrance short.
    if (reveal.dataset.uiScrollRevealBound !== 'true') continue
    if (!isReachedReveal(reveal.getBoundingClientRect(), view.innerHeight)) continue

    reveal.classList.add('is-revealed')
    delete reveal.dataset.uiScrollRevealBound
    finished += 1
  }

  return finished
}

export const catchUpRevealsOnFastScroll = (root: Document): (() => void) => {
  const view = root.defaultView

  if (!view) return () => undefined

  const motion = view.matchMedia('(prefers-reduced-motion: reduce)')
  let previous: ScrollSample = { time: view.performance.now(), top: view.scrollY }
  // A fling slows down before it stops: what it reaches while it settles is caught up too.
  let catchingUntil = Number.NEGATIVE_INFINITY
  let settle = 0

  const catchUp = (time: number) => {
    catchingUntil = time + catchUpWindow
    finishReachedReveals(root)
    view.clearTimeout(settle)
    settle = view.setTimeout(() => finishReachedReveals(root), settleDelay)
  }

  // Scroll events run in the rendering steps, so a reveal finished here is painted finished.
  const onScroll = () => {
    const next = { time: view.performance.now(), top: view.scrollY }
    const rate = scrollRate(previous, next, view.innerHeight)

    previous = next

    if (motion.matches) return
    if (rate >= fastScrollRate || next.time < catchingUntil) catchUp(next.time)
  }

  // A fragment jump (a skip link, the table of contents, the hero's scroll cue) lands mid-page,
  // and a smooth one keeps moving after the event.
  const onHashChange = () => {
    previous = { time: view.performance.now(), top: view.scrollY }

    if (!motion.matches) catchUp(previous.time)
  }

  view.addEventListener('scroll', onScroll, { passive: true })
  view.addEventListener('hashchange', onHashChange)

  return () => {
    view.removeEventListener('scroll', onScroll)
    view.removeEventListener('hashchange', onHashChange)
    view.clearTimeout(settle)
  }
}
