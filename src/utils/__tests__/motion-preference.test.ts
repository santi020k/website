import { commitLumenMotionPause, lumenMotionStorageKey } from '@santi020k/lumen-core'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { isMotionPaused, onMotionToggle, prefersReducedMotion } from '../motion-preference'

const systemPrefers = (reduced: boolean) => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduced && query === '(prefers-reduced-motion: reduce)' }))
}

describe('motion preference', () => {
  afterEach(() => {
    delete document.documentElement.dataset.uiMotion

    delete document.documentElement.dataset.uiMotionPrevious

    localStorage.removeItem(lumenMotionStorageKey)

    vi.unstubAllGlobals()
  })

  test('follows the pause Lumen commits and resumes the earlier intensity', () => {
    systemPrefers(false)

    const listener = vi.fn()
    const release = new AbortController()
    const root = document.documentElement
    const button = document.body.appendChild(document.createElement('button'))

    root.dataset.uiMotion = 'calm'

    onMotionToggle(listener, { signal: release.signal })

    commitLumenMotionPause(root, true, { source: button })

    expect(listener).toHaveBeenCalledTimes(1)
    expect(isMotionPaused()).toBe(true)
    expect(prefersReducedMotion()).toBe(true)

    commitLumenMotionPause(root, false, { source: button })

    expect(listener).toHaveBeenCalledTimes(2)
    expect(isMotionPaused()).toBe(false)
    expect(prefersReducedMotion()).toBe(false)
    expect(root.dataset.uiMotion).toBe('calm')

    release.abort()

    button.remove()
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
