import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { catchUpRevealsOnFastScroll, finishReachedReveals, isReachedReveal, scrollRate } from '../reveal-catch-up'

const find = (selector: string): HTMLElement => {
  const element = document.querySelector(selector)

  if (!(element instanceof HTMLElement)) throw new Error(`Missing ${selector}`)

  return element
}

// jsdom has no layout, so each reveal reports the box the spec gives it.
const placeAt = (element: HTMLElement, top: number, height = 200) => {
  element.getBoundingClientRect = () => DOMRect.fromRect({ height, width: 320, x: 0, y: top })
}

describe('scrollRate', () => {
  test('reads viewport heights per second', () => {
    expect(scrollRate({ time: 0, top: 0 }, { time: 500, top: 800 }, 800)).toBe(2)
  })

  test('treats a jump of more than a screen and a half as instant', () => {
    expect(scrollRate({ time: 0, top: 0 }, { time: 5000, top: 1300 }, 800)).toBe(Number.POSITIVE_INFINITY)
  })

  test('stays at rest without elapsed time or a viewport', () => {
    expect(scrollRate({ time: 10, top: 0 }, { time: 10, top: 100 }, 800)).toBe(0)
    expect(scrollRate({ time: 0, top: 0 }, { time: 100, top: 100 }, 0)).toBe(0)
  })
})

describe('isReachedReveal', () => {
  test('counts boxes in view and above it, not below it or collapsed', () => {
    expect(isReachedReveal({ height: 100, top: 300, width: 100 }, 800)).toBe(true)
    expect(isReachedReveal({ height: 100, top: -900, width: 100 }, 800)).toBe(true)
    expect(isReachedReveal({ height: 100, top: 900, width: 100 }, 800)).toBe(false)
    expect(isReachedReveal({ height: 0, top: 300, width: 100 }, 800)).toBe(false)
  })
})

describe('finishReachedReveals', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div data-ui-reveal-group data-ui-scroll-reveal-bound="true" id="above"></div>
      <div data-ui-scroll-reveal data-ui-scroll-reveal-bound="true" id="inside"></div>
      <div data-ui-split-text data-ui-scroll-reveal-bound="true" id="below"></div>
      <div data-ui-reveal-group id="unbound"></div>
      <div data-ui-reveal-group data-ui-scroll-reveal-bound="true" class="is-revealed" id="entering"></div>`
    placeAt(find('#above'), -1200)
    placeAt(find('#inside'), 200)
    placeAt(find('#below'), window.innerHeight + 400)
    placeAt(find('#unbound'), 100)
    placeAt(find('#entering'), 400)
  })

  test('finishes reached reveals the way Lumen does for focus and leaves later ones entering', () => {
    expect(finishReachedReveals(document)).toBe(3)

    for (const id of ['#above', '#inside', '#entering']) {
      expect(find(id).classList.contains('is-revealed')).toBe(true)
      expect(find(id).dataset.uiScrollRevealBound).toBeUndefined()
    }

    expect(find('#below').dataset.uiScrollRevealBound).toBe('true')
    expect(find('#below').classList.contains('is-revealed')).toBe(false)
    expect(find('#unbound').classList.contains('is-revealed')).toBe(false)
  })
})

describe('catchUpRevealsOnFastScroll', () => {
  let release: () => void
  let now = 0
  let reduced = false

  const scrollTo = (top: number, at: number) => {
    now = at
    Object.defineProperty(window, 'scrollY', { configurable: true, value: top })
    window.dispatchEvent(new Event('scroll'))
  }

  beforeEach(() => {
    now = 0
    reduced = false
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
    vi.spyOn(window.performance, 'now').mockImplementation(() => now)
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    vi.spyOn(window, 'matchMedia').mockImplementation(
      query => ({ matches: reduced && query.includes('reduce'), media: query }) as MediaQueryList
    )
    document.body.innerHTML = '<div data-ui-reveal-group data-ui-scroll-reveal-bound="true" id="group"></div>'
    placeAt(find('#group'), 100)
  })

  afterEach(() => {
    release()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  test('keeps the entrance while the reader scrolls at reading pace', () => {
    release = catchUpRevealsOnFastScroll(document)
    scrollTo(120, 1000)

    expect(find('#group').dataset.uiScrollRevealBound).toBe('true')
  })

  test('finishes reached reveals on a fling', () => {
    release = catchUpRevealsOnFastScroll(document)
    scrollTo(window.innerHeight, 200)

    expect(find('#group').classList.contains('is-revealed')).toBe(true)
    expect(find('#group').dataset.uiScrollRevealBound).toBeUndefined()
  })

  test('keeps catching up while a fling settles, and once more when it stops', () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div data-ui-reveal-group data-ui-scroll-reveal-bound="true" id="later"></div>'
    )
    placeAt(find('#later'), window.innerHeight + 100)
    release = catchUpRevealsOnFastScroll(document)
    scrollTo(window.innerHeight, 200)

    // The settling scroll is slow, but still inside the catch-up window.
    placeAt(find('#later'), 300)
    scrollTo(window.innerHeight + 40, 600)
    expect(find('#later').classList.contains('is-revealed')).toBe(true)

    document.body.insertAdjacentHTML(
      'beforeend',
      '<div data-ui-reveal-group data-ui-scroll-reveal-bound="true" id="last"></div>'
    )
    placeAt(find('#last'), 500)
    vi.runAllTimers()
    expect(find('#last').dataset.uiScrollRevealBound).toBeUndefined()
  })

  test('returns to entrances once the catch-up window has passed', () => {
    release = catchUpRevealsOnFastScroll(document)
    scrollTo(window.innerHeight, 200)
    vi.runAllTimers()

    document.body.insertAdjacentHTML(
      'beforeend',
      '<div data-ui-reveal-group data-ui-scroll-reveal-bound="true" id="calm"></div>'
    )
    placeAt(find('#calm'), 300)
    scrollTo(window.innerHeight + 40, 3000)
    expect(find('#calm').dataset.uiScrollRevealBound).toBe('true')
  })

  test('finishes reached reveals after a fragment jump', () => {
    release = catchUpRevealsOnFastScroll(document)
    window.dispatchEvent(new Event('hashchange'))

    expect(find('#group').classList.contains('is-revealed')).toBe(true)
  })

  test('leaves reduced motion to Lumen', () => {
    reduced = true
    release = catchUpRevealsOnFastScroll(document)
    scrollTo(window.innerHeight, 200)

    expect(find('#group').dataset.uiScrollRevealBound).toBe('true')
  })

  test('stops listening once released', () => {
    release = catchUpRevealsOnFastScroll(document)
    release()
    scrollTo(window.innerHeight, 200)

    expect(find('#group').dataset.uiScrollRevealBound).toBe('true')
  })
})
