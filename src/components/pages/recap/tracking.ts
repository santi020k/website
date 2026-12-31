// Loaded only by Astro dev. A new page load gets a fresh ID. Nothing
// identifies a person, and no URL, message or contact detail is sent.
const route = () => location.pathname.replace(/^\/es\//u, '/')
const entry = '/recap/2026/'
const contact = '/work-with-me/'
const key = 'local-recap'
const read = () => {
  try {
    const value = sessionStorage.getItem(key)
    sessionStorage.removeItem(key)
    if (value) {
      const state: unknown = JSON.parse(value)
      if (
        state &&
        typeof state === 'object' &&
        'expires' in state &&
        typeof state.expires === 'number' &&
        state.expires > Date.now() &&
        'source' in state &&
        typeof state.source === 'string' &&
        ['stats', 'hero', 'about', 'footer', 'other'].includes(state.source)
      ) {
        const source = state.source
        if (
          'visit' in state &&
          typeof state.visit === 'string' &&
          /^[a-f0-9-]{36}$/u.test(state.visit) &&
          'chapters' in state &&
          typeof state.chapters === 'number' &&
          'started' in state &&
          state.started === true
        )
          return { source, visit: state.visit, chapters: state.chapters, started: true }
        return { source, started: false }
      }
    }
  } catch {
    /* Storage can be disabled. */
  }
  return null
}
const carry = (state: object) => {
  try {
    sessionStorage.setItem(key, JSON.stringify({ ...state, expires: Date.now() + 60000 }))
  } catch {
    /* Navigation still works. */
  }
}

export function installRecapTracking() {
  if (!['127.0.0.1', 'localhost'].includes(location.hostname)) return
  const endpoint = new URL('/analytics/recap', import.meta.env.PUBLIC_LOCAL_RECAP_API || 'http://127.0.0.1:8787')
  if (!['127.0.0.1', 'localhost'].includes(endpoint.hostname) || endpoint.protocol !== 'http:') return
  let cleanup: (() => void) | undefined
  document.addEventListener('astro:before-swap', () => cleanup?.())
  document.addEventListener('astro:page-load', () => {
    cleanup?.()
    const controller = new AbortController()
    const { signal } = controller
    cleanup = () => controller.abort()
    const state = read()
    const recap = route() === entry
    const active = recap || (route() === contact && state?.started === true)
    const visit = {
      edition: 2026,
      visit: recap ? crypto.randomUUID() : state?.visit,
      source: state?.source ?? 'other',
      started: !recap,
      chapters: recap ? 0 : (state?.chapters ?? 0),
      channel: null as string | null
    }
    const send = () => {
      void fetch(endpoint, {
        method: 'POST',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(visit),
        keepalive: true
      }).catch(() => undefined)
    }
    const convert = (channel: string) => {
      if (!active || visit.channel) return
      visit.channel = channel
      send()
    }
    document.addEventListener(
      'click',
      event => {
        const link = event.target instanceof Element ? event.target.closest('a') : null
        if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        const path = link.pathname.replace(/^\/es\//u, '/')
        if (link.origin === location.origin && path === entry) {
          carry({ source: link.dataset.recapSource ?? (link.closest('footer') ? 'footer' : 'other') })
        }
        if (!active) return
        if (recap && link.origin === location.origin && path === contact) {
          visit.started = true
          carry(visit)
          send()
        } else if (link.protocol === 'mailto:') convert('email')
        else if (link.hostname === 'calendar.app.google') convert('calendar')
        else if (link.hostname === 'wa.me') convert('whatsapp')
      },
      { signal, capture: true }
    )
    if (!active) return
    document.addEventListener(
      'submit',
      event => {
        if (event.target instanceof HTMLFormElement && event.target.matches('[data-whatsapp-intake]'))
          convert('whatsapp')
      },
      { signal }
    )
    if (!recap) return
    send()
    const rail = document.querySelector('[data-deck]')
    const canvas = document.querySelector('[data-stage] canvas')
    const endings = Array.from(document.querySelectorAll<HTMLElement>('[data-scene] [data-panel]'))
    const timers = new Map<number, number>()
    const check = () => {
      const bottom = rail?.getBoundingClientRect().top ?? innerHeight
      const art = canvas?.getBoundingClientRect()
      endings.forEach((element, i) => {
        const bit = 1 << i
        if (visit.chapters & bit) return
        const box = element.getBoundingClientRect()
        const top = art?.width && art.left < box.right ? art.bottom : 76
        const visible = !document.hidden && box.bottom <= bottom + 1 && box.bottom > top + 32
        if (!visible) {
          window.clearTimeout(timers.get(bit))
          timers.delete(bit)
        } else if (!timers.has(bit)) {
          timers.set(
            bit,
            window.setTimeout(() => {
              check()
              if (!timers.delete(bit)) return
              visit.chapters |= bit
              send()
            }, 1000)
          )
        }
      })
    }
    const observer = new ResizeObserver(check)
    endings.forEach(element => {
      observer.observe(element)
    })
    window.addEventListener('scroll', check, { passive: true, signal })
    window.addEventListener('resize', check, { signal })
    document.addEventListener('visibilitychange', check, { signal })
    signal.addEventListener('abort', () => {
      observer.disconnect()
      timers.forEach(timer => {
        window.clearTimeout(timer)
      })
    })
    check()
  })
}
