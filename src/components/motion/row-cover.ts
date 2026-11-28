/**
 * Shared helpers for the hover covers on index rows (travel, blog, work). A cover is placed
 * where it never hides the row being read: beside the text when the row has room, or just
 * outside the row otherwise.
 */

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
  void cover.offsetWidth
  cover.style.removeProperty('--cover-glide')
}
