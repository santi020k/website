/**
 * Lights the logo in each chapter's scene when its panel arrives, on the pinned rail and in the
 * phone column alike. Without JavaScript or with reduced motion the logos are lit from the start
 * (styles/pages/about.css).
 */
import { isMotionPaused, onMotionToggle, prefersReducedMotion } from '@/utils/motion-preference'

let observer: IntersectionObserver | null = null

/** Most of the panel is on screen, or it fills most of a screen that is too short to hold it. */
const hasArrived = ({ intersectionRatio, intersectionRect, rootBounds }: IntersectionObserverEntry) =>
  intersectionRatio >= 0.7 || (rootBounds !== null && intersectionRect.height >= rootBounds.height * 0.6)

const stop = () => {
  observer?.disconnect()
  observer = null
}

const start = () => {
  stop()

  if (prefersReducedMotion()) return

  const arrivals = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!hasArrived(entry)) continue

        entry.target.setAttribute('data-sign', 'lit')
        arrivals.unobserve(entry.target)
      }
    },
    { threshold: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7] }
  )

  for (const light of document.querySelectorAll('[data-about-chapter-light]')) {
    const frame = light.closest('[data-about-chapter-frame]')

    if (!frame) continue

    frame.setAttribute('data-sign', 'waiting')
    arrivals.observe(frame)
  }

  observer = arrivals
}

document.addEventListener('astro:page-load', start)
// A pause lights the signs that were still waiting, as reduced motion does from the start.
onMotionToggle(() => {
  if (!isMotionPaused()) return

  stop()

  for (const sign of document.querySelectorAll('[data-sign="waiting"]')) sign.setAttribute('data-sign', 'lit')
})
document.addEventListener('astro:before-swap', stop)
