/**
 * Shared helpers for the hover covers on index rows (travel, blog, work). A cover is placed
 * where it never hides the row being read: beside the text when the row has room, or just
 * outside the row otherwise.
 */
import { prefersReducedMotion } from '@/utils/motion-preference'

export type CoverSide = 'above' | 'below'

/** Space kept between a floating cover and its row's edge, plus a little breathing room. */
const COVER_GAP = 16

/**
 * Where a cover that floats outside its row should go: above the row by default, so the row
 * itself stays readable, and below it when the sticky header or the viewport's top edge
 * leaves too little room above.
 */
export const pickCoverSide = (row: Element, cover: HTMLElement): CoverSide => {
  const box = row.getBoundingClientRect()
  const header = document.querySelector('.site-header')
  const ceiling = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0
  const above = box.top - ceiling
  const below = window.innerHeight - box.bottom

  return above >= cover.offsetHeight + COVER_GAP || above >= below ? 'above' : 'below'
}

/**
 * Applies a cover's first position for a newly hovered row without its glide (the
 * `--cover-glide` duration its stylesheet puts on `left`), so it rises in place instead of
 * sliding over from wherever it last was. Later moves glide as usual.
 */
export const placeWithoutGlide = (cover: HTMLElement, place: () => void) => {
  cover.style.setProperty('--cover-glide', '0ms')
  place()
  // Commit the new position before restoring the transition.
  cover.getBoundingClientRect()
  cover.style.removeProperty('--cover-glide')
}

const boundRows = new WeakSet<HTMLElement>()

// A floating cover may overlap a neighbouring row. Let Escape clear it without moving
// focus, and keep the mouse and keyboard from opening two previews at the same time.
const dismissCover = () => {
  document.querySelector('[data-cover-side]:not([data-cover-dismissed])')?.setAttribute('data-cover-dismissed', '')
}

const handleEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') dismissCover()
}

/** The writing and case study indexes share one preview interaction. CSS decides when a
 * cover floats, and keeps it centered for keyboard users and people who prefer less motion. */
export const bindRowCovers = (rowSelector: string, coverSelector: string) => {
  document.addEventListener('keydown', handleEscape)

  for (const row of document.querySelectorAll<HTMLElement>(rowSelector)) {
    const cover = row.querySelector<HTMLElement>(coverSelector)
    if (!cover || boundRows.has(row)) continue
    boundRows.add(row)

    const floating = () => getComputedStyle(cover).position === 'absolute'
    const show = () => {
      dismissCover()
      row.removeAttribute('data-cover-dismissed')
      row.dataset.coverSide = pickCoverSide(row, cover)
    }
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || prefersReducedMotion() || !floating()) return

      const box = row.getBoundingClientRect()
      const width = cover.offsetWidth
      const left = Math.max(0, Math.min(event.clientX - box.left - width / 2, box.width - width))

      row.style.setProperty('--cover-x', `${Math.round(left)}px`)
    }

    row.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || !floating()) return
      show()
      if (!prefersReducedMotion()) placeWithoutGlide(cover, () => follow(event))
    })
    row.addEventListener('pointermove', follow, { passive: true })
    row.addEventListener('focus', () => {
      if (!row.matches(':focus-visible') || !floating()) return
      show()
      placeWithoutGlide(cover, () => row.style.removeProperty('--cover-x'))
    })
  }
}
