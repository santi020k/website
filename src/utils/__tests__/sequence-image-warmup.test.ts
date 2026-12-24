import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { warmSequenceImages, warmSequencesAhead } from '../sequence-image-warmup'

type ObserverCallback = (entries: Partial<IntersectionObserverEntry>[]) => void

const images = (selector: string) =>
  [...document.querySelectorAll<HTMLImageElement>(`${selector} img`)].map(
    image => image.getAttribute('loading') ?? 'auto'
  )

describe('warmSequenceImages', () => {
  test('switches lazy pictures to eager and leaves the others alone', () => {
    document.body.innerHTML = `
      <ol data-project-stack>
        <li><img loading="lazy" alt=""><img loading="lazy" alt=""></li>
        <li><img loading="eager" alt=""><img alt=""></li>
      </ol>`

    expect(warmSequenceImages(document.body)).toBe(2)
    expect(images('[data-project-stack]')).toEqual(['eager', 'eager', 'eager', 'auto'])
  })
})

describe('warmSequencesAhead', () => {
  let callback: ObserverCallback | undefined
  let options: IntersectionObserverInit | undefined
  const observed: Element[] = []
  const unobserve = vi.fn()
  const disconnect = vi.fn()

  beforeEach(() => {
    callback = undefined
    observed.length = 0
    document.body.innerHTML = `
      <div data-mono-flight-track><img loading="lazy" alt=""></div>
      <div data-mono-shelf-track><img loading="lazy" alt=""></div>
      <p><img loading="lazy" alt=""></p>`
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(handler: ObserverCallback, init?: IntersectionObserverInit) {
          callback = handler
          options = init
        }
        observe = (target: Element) => observed.push(target)
        unobserve = unobserve
        disconnect = disconnect
      }
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  test('watches each sequence a few screens ahead and warms only the one it nears', () => {
    const release = warmSequencesAhead(document)

    expect(observed).toHaveLength(2)
    expect(options?.rootMargin).toBe('300% 0px')

    const [flight, shelf] = observed

    if (!flight || !shelf) throw new Error('Both sequences should be observed')

    callback?.([
      { isIntersecting: true, target: flight },
      { isIntersecting: false, target: shelf }
    ])

    expect(images('[data-mono-flight-track]')).toEqual(['eager'])
    expect(images('[data-mono-shelf-track]')).toEqual(['lazy'])
    expect(images('p')).toEqual(['lazy'])
    expect(unobserve).toHaveBeenCalledWith(flight)

    release()
    expect(disconnect).toHaveBeenCalled()
  })

  test('warms every sequence ahead of a fling at once', () => {
    let now = 0
    vi.spyOn(window.performance, 'now').mockImplementation(() => now)
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
    for (const sequence of document.querySelectorAll<HTMLElement>('[data-mono-flight-track], [data-mono-shelf-track]'))
      sequence.getBoundingClientRect = () => DOMRect.fromRect({ height: 2000, width: 320, x: 0, y: 4000 })

    const release = warmSequencesAhead(document)
    now = 200
    Object.defineProperty(window, 'scrollY', { configurable: true, value: window.innerHeight })
    window.dispatchEvent(new Event('scroll'))

    expect(images('[data-mono-flight-track]')).toEqual(['eager'])
    expect(images('[data-mono-shelf-track]')).toEqual(['eager'])
    expect(images('p')).toEqual(['lazy'])
    expect(disconnect).toHaveBeenCalled()
    release()
    vi.restoreAllMocks()
  })

  test('does nothing on a page without sequences', () => {
    document.body.innerHTML = '<p><img loading="lazy" alt=""></p>'

    warmSequencesAhead(document)()

    expect(observed).toHaveLength(0)
    expect(images('p')).toEqual(['lazy'])
  })
})
