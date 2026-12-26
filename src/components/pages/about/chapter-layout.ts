import type { TransitionBeforeSwapEvent } from 'astro:transitions/client'

import { isMotionPaused } from '@/utils/motion-preference'

export const chapterRailMedia =
  '(min-width: 64rem) and (hover: hover) and (pointer: fine) and (not (any-pointer: coarse)) and (prefers-reduced-motion: no-preference)'

// Measure only after the section is in the live document and has its desktop layout.
export const pinChapterLayout = (section: HTMLElement) => {
  const pin = section.querySelector<HTMLElement>('[data-about-chapters-pin]')
  const rail = section.querySelector<HTMLElement>('[data-about-chapters-rail]')

  if (!pin || !rail) return

  const distance = () => Math.max(0, rail.scrollWidth - pin.clientWidth)
  const reserveTravel = () => {
    section.style.setProperty('--chapters-travel', `${distance()}px`)
  }

  section.dataset.pinned = ''
  reserveTravel()

  return { distance, pin, rail, reserveTravel }
}

// Astro restores history and follows fragments just after swap(). Waiting for the About script
// would clamp a deep position to the end of the shorter, unpinned page. The shared router can
// reserve this space even on the first visit after a reload, without loading GSAP on other pages.
export const prepareChapterSwap = (event: TransitionBeforeSwapEvent) => {
  const section = event.newDocument.querySelector<HTMLElement>('[data-about-chapters]')

  if (!section || !window.matchMedia(chapterRailMedia).matches) return

  const swap = event.swap

  event.swap = () => {
    swap()
    if (!isMotionPaused()) pinChapterLayout(section)
  }
}
