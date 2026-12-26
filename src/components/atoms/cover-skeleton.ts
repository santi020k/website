/** Keep dots out of the way of cached images and quick searches. */
export const SKELETON_DELAY_MS = 220

/** Leave image priority and native lazy loading alone. Only decorate a slow frame. */
export const showCoverSkeleton = (frame: Element) => {
  const image = frame.querySelector('img')

  if (!image || image.complete) return

  window.setTimeout(() => {
    if (!image.isConnected || image.complete || frame.querySelector('[data-cover-skeleton]')) return

    const preview = frame.querySelector('[data-cover-preview]')
    const template = preview ?? document.querySelector('[data-cover-skeleton-template]')

    if (!(template instanceof HTMLTemplateElement)) return

    const dots = template.content.firstElementChild?.cloneNode(true)

    if (!(dots instanceof HTMLElement)) return

    let release: (() => void) | undefined
    const clear = () => {
      release?.()
      dots.remove()
      image.removeEventListener('load', clear)
      image.removeEventListener('error', clear)
      document.removeEventListener('astro:before-swap', clear)
    }

    if (preview) {
      // This short-lived DotImage owns its cleanup. Keep the page runtime from binding it twice.
      delete dots.dataset.uiDots
      document.addEventListener('astro:before-swap', clear)
      void import('@santi020k/lumen-core/dots')
        .then(({ bindLumenDotImage }) => {
          if (dots.isConnected) release = bindLumenDotImage(dots)
        })
        .catch(() => undefined)
    }

    image.addEventListener('load', clear)
    image.addEventListener('error', clear)
    frame.append(dots)
  }, SKELETON_DELAY_MS)
}
