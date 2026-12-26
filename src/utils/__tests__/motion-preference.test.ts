import { afterEach, describe, expect, test, vi } from 'vitest'

import { isMotionPaused, onMotionToggle, prefersReducedMotion } from '../motion-preference'

const systemPrefers = (reduced: boolean) => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduced && query === '(prefers-reduced-motion: reduce)' }))
}

describe('motion preference', () => {
  afterEach(() => {
    delete document.documentElement.dataset.uiMotion

    vi.unstubAllGlobals()
  })

  test('moves when neither the system nor the visitor asks for stillness', () => {
    systemPrefers(false)

    expect(isMotionPaused()).toBe(false)
    expect(prefersReducedMotion()).toBe(false)
  })

  test('holds still for the system setting', () => {
    systemPrefers(true)

    expect(isMotionPaused()).toBe(false)
    expect(prefersReducedMotion()).toBe(true)
  })

  test('holds still while the footer toggle pauses motion', () => {
    systemPrefers(false)

    document.documentElement.dataset.uiMotion = 'reduce'

    expect(isMotionPaused()).toBe(true)
    expect(prefersReducedMotion()).toBe(true)
  })

  test('reports each toggle until its listener is released', () => {
    const listener = vi.fn()
    const release = new AbortController()
    const button = document.body.appendChild(document.createElement('button'))
    const toggle = () => button.dispatchEvent(new CustomEvent('ui:motion-change', { bubbles: true }))

    onMotionToggle(listener, { signal: release.signal })

    toggle()

    expect(listener).toHaveBeenCalledTimes(1)

    release.abort()

    toggle()

    expect(listener).toHaveBeenCalledTimes(1)

    button.remove()
  })
})
