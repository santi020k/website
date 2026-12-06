import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import { type EntranceAnimation, finishEntrances, finishOpeningsOnKeyboardFocus } from '../opening-focus'

interface FakeAnimation extends EntranceAnimation {
  finished: boolean
}

const animate = (target: Element, { css = true, iterations = 1, playState = 'running' } = {}): FakeAnimation => {
  const animation: FakeAnimation = {
    ...(css ? { animationName: 'mono-detail-rise' } : {}),
    effect: { getTiming: () => ({ iterations }), target },
    finish: () => {
      animation.finished = true
    },
    finished: false,
    playState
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

    finishEntrances(main, [inside, outside, looping, scripted, done])

    expect(inside.finished).toBe(true)
    expect(outside.finished).toBe(false)
    expect(looping.finished).toBe(false)
    expect(scripted.finished).toBe(false)
    expect(done.finished).toBe(false)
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
    release = finishOpeningsOnKeyboardFocus(document)
  })

  afterEach(() => {
    release()
    Reflect.deleteProperty(document, 'getAnimations')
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
