/** Keep dots out of the way of cached images and quick searches. */
export const SKELETON_DELAY_MS = 220

/** Leave image priority and native lazy loading alone. Only decorate a slow frame. */
export const showCoverSkeleton = (frame: Element) => {
  const image = frame.querySelector('img')

  if (!image || image.complete) return

  window.setTimeout(() => {
    if (!image.isConnected || image.complete || frame.querySelector('[data-cover-skeleton]')) return

    const template = document.querySelector('[data-cover-skeleton-template]')

    if (!(template instanceof HTMLTemplateElement)) return

    const dots = template.content.firstElementChild?.cloneNode(true)

    if (!(dots instanceof HTMLElement)) return

    const clear = () => {
      dots.remove()
      image.removeEventListener('load', clear)
      image.removeEventListener('error', clear)
    }

    image.addEventListener('load', clear)
    image.addEventListener('error', clear)
    frame.append(dots)
  }, SKELETON_DELAY_MS)
}
