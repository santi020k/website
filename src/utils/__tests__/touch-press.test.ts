import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { pressDelay, pressHold, trackTouchPresses } from '../touch-press'

const find = (selector: string): HTMLElement => {
  const element = document.querySelector(selector)

  if (!(element instanceof HTMLElement)) throw new Error(`Missing ${selector}`)

  return element
}

// jsdom has no PointerEvent constructor with these fields on every version, so set them directly.
const send = (type: string, target: HTMLElement, pointerType = 'touch', isPrimary = true) => {
  const event = new Event(type, { bubbles: true })

  target.dispatchEvent(Object.assign(event, { isPrimary, pointerType }))
}

const leaveFor = (sourceElement?: HTMLElement) => {
  document.dispatchEvent(Object.assign(new Event('astro:before-preparation'), { sourceElement }))
}

describe('trackTouchPresses', () => {
  let link: HTMLElement
  let label: HTMLElement
  let stop: () => void

  beforeEach(() => {
    vi.useFakeTimers()
    document.body.innerHTML = `
      <a href="/work/"><span>Work</span></a>
      <button type="button">Theme</button>
      <button type="button" class="off" disabled>Off</button>
      <p>Text</p>`
    link = find('a')
    label = find('a span')
    stop = trackTouchPresses(document)
  })

  afterEach(() => {
    stop()
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  test('marks the control around a finger once the press has settled', () => {
    send('pointerdown', label)
    vi.advanceTimersByTime(pressDelay - 1)

    expect(link.hasAttribute('data-pressed')).toBe(false)

    vi.advanceTimersByTime(1)

    expect(link.hasAttribute('data-pressed')).toBe(true)
    expect(label.hasAttribute('data-pressed')).toBe(false)
  })

  test('never marks a row the finger only scrolls past', () => {
    send('pointerdown', label)
    vi.advanceTimersByTime(pressDelay / 2)
    send('pointercancel', label)
    vi.runAllTimers()

    expect(document.querySelector('[data-pressed]')).toBeNull()
  })

  test('drops a visible press as soon as it becomes a scroll', () => {
    send('pointerdown', label)
    vi.advanceTimersByTime(pressDelay)
    send('pointercancel', label)

    expect(link.hasAttribute('data-pressed')).toBe(false)
  })

  test('shows a quick tap, then returns the control to rest', () => {
    const button = find('button')

    send('pointerdown', button)
    send('pointerup', button)

    expect(button.hasAttribute('data-pressed')).toBe(true)

    vi.advanceTimersByTime(pressHold)

    expect(button.hasAttribute('data-pressed')).toBe(false)
  })

  test('keeps the tapped link pressed until its page arrives', () => {
    send('pointerdown', label)
    send('pointerup', label)
    leaveFor(link)
    vi.runAllTimers()

    expect(link.hasAttribute('data-pressed')).toBe(true)

    document.dispatchEvent(new Event('astro:after-swap'))

    expect(link.hasAttribute('data-pressed')).toBe(false)
  })

  test('clears the press when another navigation starts or the page is restored', () => {
    send('pointerdown', label)
    vi.advanceTimersByTime(pressDelay)
    leaveFor()

    expect(link.hasAttribute('data-pressed')).toBe(false)

    send('pointerdown', label)
    send('pointerup', label)
    leaveFor(link)
    window.dispatchEvent(new Event('pageshow'))

    expect(link.hasAttribute('data-pressed')).toBe(false)
  })

  test('follows only the last control pressed', () => {
    send('pointerdown', label)
    send('pointerup', label)
    send('pointerdown', find('button'))
    vi.advanceTimersByTime(pressDelay)

    expect([...document.querySelectorAll('[data-pressed]')]).toEqual([find('button')])
  })

  test('ignores mice, second fingers, disabled controls, and plain text', () => {
    send('pointerdown', label, 'mouse')
    vi.advanceTimersByTime(pressDelay)
    send('pointerdown', label, 'touch', false)
    vi.advanceTimersByTime(pressDelay)
    send('pointerdown', find('.off'))
    vi.advanceTimersByTime(pressDelay)
    send('pointerdown', find('p'))
    vi.advanceTimersByTime(pressDelay)

    expect(document.querySelector('[data-pressed]')).toBeNull()
  })

  test('stops listening once released', () => {
    stop()
    send('pointerdown', label)
    vi.advanceTimersByTime(pressDelay)

    expect(link.hasAttribute('data-pressed')).toBe(false)
  })
})
