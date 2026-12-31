/**
 * Loads the pictures of a scroll-pinned sequence before a fast scroll lands in it.
 *
 * The home Work shelf, the Independent builds flight and the /projects/ stack hold their cards in
 * a sticky frame and move them with the scroll. Their screenshots are `loading="lazy"`, so a reader
 * who flings the page straight into one sees the cards in place with empty screens until the files
 * arrive. When a sequence comes within a few screens of the viewport, its lazy pictures switch to
 * eager loading, which starts them at once. A fling is faster than that reach, so a fast scroll
 * (the same rate that finishes reveals) warms every sequence still ahead
 * of the reader. Pages far from any sequence, read at a calm pace, still load nothing extra.
 */
// Match Lumen's fling threshold while preloading ahead of the visible reveals.
const fastScrollRate = 2.5
const jumpDistance = 1.5

const sequenceSelector = '[data-mono-shelf-track], [data-mono-flight-track], [data-project-stack]'

/** How far ahead of the viewport a sequence starts loading, in viewport heights. */
const warmupReach = '300%'

/** Switches every lazy picture inside a sequence to eager loading. Returns how many. */
export const warmSequenceImages = (sequence: ParentNode): number => {
  let warmed = 0

  for (const image of sequence.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')) {
    image.setAttribute('loading', 'eager')
    warmed += 1
  }

  return warmed
}

export const warmSequencesAhead = (root: Document): (() => void) => {
  const view = root.defaultView
  const sequences = [...root.querySelectorAll<HTMLElement>(sequenceSelector)]

  if (!view || sequences.length === 0) return () => undefined

  if (typeof view.IntersectionObserver !== 'function') {
    for (const sequence of sequences) warmSequenceImages(sequence)

    return () => undefined
  }

  const waiting = new Set<Element>(sequences)
  let previous = { time: view.performance.now(), top: view.scrollY }

  const warm = (sequence: Element) => {
    warmSequenceImages(sequence)
    waiting.delete(sequence)
    observer.unobserve(sequence)
    if (waiting.size === 0) release()
  }

  const observer = new view.IntersectionObserver(
    entries => {
      for (const entry of entries) if (entry.isIntersecting) warm(entry.target)
    },
    { rootMargin: `${warmupReach} 0px` }
  )

  const onScroll = () => {
    const next = { time: view.performance.now(), top: view.scrollY }
    const goingDown = next.top > previous.top
    const distance = Math.abs(next.top - previous.top) / Math.max(1, view.innerHeight)
    const elapsed = next.time - previous.time

    previous = next

    if (distance < jumpDistance && (elapsed <= 0 || distance * 1000 < fastScrollRate * elapsed)) return

    // Deleting the current entry while iterating a Set is safe: later entries are still visited.
    for (const sequence of waiting) {
      const bounds = sequence.getBoundingClientRect()

      if (goingDown ? bounds.bottom > 0 : bounds.top < view.innerHeight) warm(sequence)
    }
  }

  const release = () => {
    observer.disconnect()
    view.removeEventListener('scroll', onScroll)
  }

  for (const sequence of sequences) observer.observe(sequence)
  view.addEventListener('scroll', onScroll, { passive: true })

  return release
}
