import { expect, it as test, vi } from 'vitest'
import { installRecapTracking } from '../tracking'

test('only credits a visible chapter ending after a second and never sends contact details', () => {
  const previous = location.href
  const send = vi.fn(async (_url: URL, _options: RequestInit) => new Response(null, { status: 204 }))
  vi.useFakeTimers()
  vi.stubGlobal('fetch', send)
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn()
      disconnect = vi.fn()
    }
  )
  const section = document.createElement('section')
  section.dataset.scene = ''
  const panel = document.createElement('div')
  panel.dataset.panel = ''
  const link = document.createElement('a')
  link.href = 'mailto:example@example.org'
  link.addEventListener('click', event => event.preventDefault())
  panel.append(link)
  section.append(panel)
  document.body.append(section)
  const box = vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 120, 200, 120))
  try {
    history.replaceState(null, '', '/es/recap/2026/')
    installRecapTracking()
    document.dispatchEvent(new Event('astro:page-load'))
    vi.advanceTimersByTime(900)
    box.mockReturnValue(new DOMRect(0, 900, 200, 120))
    window.dispatchEvent(new Event('scroll'))
    vi.advanceTimersByTime(1500)
    expect(send).toHaveBeenCalledTimes(1)
    box.mockReturnValue(new DOMRect(0, 120, 200, 120))
    window.dispatchEvent(new Event('scroll'))
    vi.advanceTimersByTime(1000)
    link.click()
    link.click()
    expect(send).toHaveBeenCalledTimes(3)
    const payload = send.mock.calls[2]?.[1].body
    expect(payload).toContain('"chapters":1')
    expect(payload).toContain('"channel":"email"')
    expect(payload).not.toContain('example.org')
  } finally {
    document.dispatchEvent(new Event('astro:before-swap'))
    section.remove()
    history.replaceState(null, '', previous)
    vi.unstubAllGlobals()
    vi.useRealTimers()
  }
})
