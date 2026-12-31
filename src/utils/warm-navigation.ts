// Cloudflare rejects speculative document requests. Use the same HTTP cache as the
// client router without asking the browser for a speculative navigation.
const warmed = new Set<string>()

export const warmPage = (link: HTMLAnchorElement): void => {
  // New tabs and full reloads skip the client router, so warming its cache would be wasted.
  if (
    link.hasAttribute('download') ||
    link.hasAttribute('data-astro-reload') ||
    link.target === '_blank' ||
    link.dataset.astroPrefetch === 'false' ||
    !navigator.onLine
  )
    return

  const connection = 'connection' in navigator ? navigator.connection : undefined
  if (connection && typeof connection === 'object') {
    if ('saveData' in connection && connection.saveData) return
    if ('effectiveType' in connection && ['slow-2g', '2g'].includes(String(connection.effectiveType))) return
  }

  const url = new URL(link.href, location.href)
  url.hash = ''
  if (url.origin !== location.origin || !url.pathname.endsWith('/') || url.href === location.href.split('#')[0]) return
  if (warmed.has(url.href)) return

  warmed.add(url.href)
  void fetch(url.href, { priority: 'low' })
    .then(response => {
      if (!response.ok) warmed.delete(url.href)
    })
    .catch(() => warmed.delete(url.href))
}

export const warmOnIntent = (): void => {
  let timer: number | undefined
  const cancel = () => window.clearTimeout(timer)
  const schedule = (event: Event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null
    if (!(link instanceof HTMLAnchorElement)) return
    cancel()
    timer = window.setTimeout(() => warmPage(link), 80)
  }
  document.addEventListener('mouseover', schedule)
  document.addEventListener('mouseout', cancel)
  document.addEventListener('focusin', schedule)
  document.addEventListener('focusout', cancel)
}
