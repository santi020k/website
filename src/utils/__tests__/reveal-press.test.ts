import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import { keepPressedRevealsInPlace } from '../reveal-press'

// Mirrors Lumen's reveal controller (7.0): focus entering a bound reveal finishes it without animation.
const finishOnFocus = (reveal: HTMLElement) => {
  reveal.addEventListener('focusin', () => {
    reveal.classList.add('is-revealed')
    delete reveal.dataset.uiScrollRevealBound
  })
}

const find = <T extends Element>(selector: string, type: new () => T): T => {
  const element = document.querySelector(selector)

  if (!(element instanceof type)) throw new Error(`Missing ${selector}`)

  return element
}

const press = (target: HTMLElement) => {
  target.dispatchEvent(new Event('pointerdown', { bubbles: true }))
  target.focus()
}

describe('keepPressedRevealsInPlace', () => {
  let group: HTMLElement
  let link: HTMLAnchorElement
  let release: () => void

  beforeEach(() => {
    document.body.innerHTML = `
      <div data-ui-reveal-group data-ui-scroll-reveal-bound="true">
        <section><a href="/blog/2/">Next</a></section>
      </div>`
    group = find('[data-ui-reveal-group]', HTMLElement)
    link = find('a', HTMLAnchorElement)
    finishOnFocus(group)
    release = keepPressedRevealsInPlace(document)
  })

  afterEach(() => {
    release()
    document.body.innerHTML = ''
  })

  test('keeps the entrance transition when a press focuses a control inside an entering reveal', () => {
    press(link)

    expect(document.activeElement).toBe(link)
    expect(group.classList.contains('is-revealed')).toBe(true)
    expect(group.dataset.uiScrollRevealBound).toBe('true')
  })

  test('lets keyboard focus finish the reveal at rest', () => {
    link.focus()

    expect(group.classList.contains('is-revealed')).toBe(true)
    expect(group.dataset.uiScrollRevealBound).toBeUndefined()
  })

  test('forgets a press once the pointer is released', () => {
    link.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    link.dispatchEvent(new Event('pointerup', { bubbles: true }))
    link.focus()

    expect(group.dataset.uiScrollRevealBound).toBeUndefined()
  })

  test('leaves a reveal that was already at rest, such as under reduced motion', () => {
    delete group.dataset.uiScrollRevealBound
    group.classList.add('is-revealed')

    press(link)

    expect(group.dataset.uiScrollRevealBound).toBeUndefined()
  })

  test('restores every entering reveal around the pressed control', () => {
    const section = find('section', HTMLElement)

    section.dataset.uiScrollReveal = ''
    section.dataset.uiScrollRevealBound = 'true'
    finishOnFocus(section)

    press(link)

    expect(section.dataset.uiScrollRevealBound).toBe('true')
    expect(group.dataset.uiScrollRevealBound).toBe('true')
  })

  test('stops listening once released', () => {
    release()
    press(link)

    expect(group.dataset.uiScrollRevealBound).toBeUndefined()
  })
})
