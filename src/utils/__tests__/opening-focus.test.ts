import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import { type EntranceAnimation, finishEntrances, finishOpeningsOnKeyboardFocus } from '../opening-focus'

interface FakeAnimation extends EntranceAnimation {
  finished: boolean
}

interface AnimateOptions {
  css?: boolean
  iterations?: number
  playState?: string
  timeline?: object
}

// The page's own timeline; scroll-driven animations run on a scroll or view timeline instead.
const documentTimeline = { currentTime: 0 }

const animate = (
  target: Element,
  { css = true, iterations = 1, playState = 'running', timeline = documentTimeline }: AnimateOptions = {}
): FakeAnimation => {
  const animation: FakeAnimation = {
    ...(css ? { animationName: 'mono-detail-rise' } : {}),
    effect: { getTiming: () => ({ iterations }), target },
    finish: () => {
      animation.finished = true
    },
    finished: false,
    playState,
    timeline
  }

  return animation
}

const find = <T extends Element>(selector: string, type: new () => T): T => {
  const element = document.querySelector(selector)

  if (!(element instanceof type)) throw new Error(`Missing ${selector}`)

  return element
}

describe('finishEntrances', () => {
  beforeEach(() => {
    document.body.innerHTML = '<header><a href="/">Home</a></header><main><a href="/work/">Work</a></main>'
  })

  test('finishes finite CSS animations inside main and leaves everything else running', () => {
    const main = find('main', HTMLElement)
    const inside = animate(find('main a', HTMLAnchorElement))
    const outside = animate(find('header a', HTMLAnchorElement))
    const looping = animate(main, { iterations: Number.POSITIVE_INFINITY })
    const scripted = animate(main, { css: false })
    const done = animate(main, { playState: 'finished' })

    finishEntrances(main, [inside, outside, looping, scripted, done], documentTimeline)

    expect(inside.finished).toBe(true)
    expect(outside.finished).toBe(false)
    expect(looping.finished).toBe(false)
    expect(scripted.finished).toBe(false)
    expect(done.finished).toBe(false)
  })

  // A sheet arc or a Parallax cover finished here would hold its end state for the rest of the page.
  test('leaves scroll-driven animations following the scroll', () => {
    const main = find('main', HTMLElement)
    const sheetArc = animate(find('main a', HTMLAnchorElement), { timeline: { source: main } })

    finishEntrances(main, [sheetArc], documentTimeline)

    expect(sheetArc.finished).toBe(false)
  })
})

describe('finishOpeningsOnKeyboardFocus', () => {
  let opening: FakeAnimation
  let release: () => void

  beforeEach(() => {
    document.body.innerHTML =
      '<a href="#main" id="skip">Skip</a><main id="main" tabindex="-1"><a href="/work/">Work</a></main>'
    opening = animate(find('main a', HTMLAnchorElement))
    Object.defineProperty(document, 'getAnimations', { configurable: true, value: () => [opening] })
    Object.defineProperty(document, 'timeline', { configurable: true, value: documentTimeline })
    release = finishOpeningsOnKeyboardFocus(document)
  })

  afterEach(() => {
    release()
    Reflect.deleteProperty(document, 'getAnimations')
    Reflect.deleteProperty(document, 'timeline')
    document.body.innerHTML = ''
  })

  test('finishes the opening when keyboard focus enters main', () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    find('main a', HTMLAnchorElement).focus()

    expect(opening.finished).toBe(true)
  })

  test('leaves the opening running for keyboard focus outside main', () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    find('#skip', HTMLAnchorElement).focus()

    expect(opening.finished).toBe(false)
  })

  test('leaves the opening running when a pointer press focuses a control', () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    const link = find('main a', HTMLAnchorElement)

    link.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    link.focus()

    expect(opening.finished).toBe(false)
  })

  test('stops listening once released', () => {
    release()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
    find('main a', HTMLAnchorElement).focus()

    expect(opening.finished).toBe(false)
  })
})
