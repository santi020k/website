import { describe, expect, test } from 'vitest'

import {
  createRowEntrances,
  ENTRANCE_MAX_STEPS,
  ENTRANCE_STEP_MS,
  OPENING_DELAY_MS,
  planEntrances
} from '../row-entrances'

const drawResults = (results: HTMLElement, paths: readonly string[]) => {
  results.replaceChildren(
    ...paths.map(path => {
      const li = document.createElement('li')
      const a = document.createElement('a')

      a.href = path

      a.setAttribute('data-site-search-result', '')

      li.append(a)

      return li
    })
  )
}

const entering = (results: HTMLElement) =>
  [...results.querySelectorAll<HTMLElement>('[data-site-search-enter]')].map(part => [
    part.getAttribute('href'),
    part.style.getPropertyValue('--search-enter-delay')
  ])

describe('row entrances', () => {
  test('new parts take consecutive steps and parts already showing stay put', () => {
    expect(planEntrances(['a', 'b', 'c', null], new Set(['b']))).toEqual([
      0,
      null,
      ENTRANCE_STEP_MS,
      2 * ENTRANCE_STEP_MS
    ])
  })

  test('a long list stops trailing after the last step', () => {
    const keys = Array.from({ length: ENTRANCE_MAX_STEPS + 3 }, (_, index) => `k${index}`)
    const delays = planEntrances(keys, new Set(), 100)

    expect(delays.at(-1)).toBe(100 + ENTRANCE_MAX_STEPS * ENTRANCE_STEP_MS)

    expect(delays.at(-2)).toBe(delays.at(-1))
  })

  test('after an open every row rises behind the panel; a redraw raises only new rows', () => {
    let clock = 1000
    const rows = createRowEntrances(() => clock)
    const results = document.createElement('ul')

    drawResults(results, ['/old/'])

    rows.open()

    rows.remember(results)

    drawResults(results, ['/old/', '/a/'])

    rows.mark(results)

    expect(entering(results)).toEqual([
      ['/old/', `${OPENING_DELAY_MS}ms`],
      ['/a/', `${OPENING_DELAY_MS + ENTRANCE_STEP_MS}ms`]
    ])

    clock += 1000

    rows.remember(results)

    drawResults(results, ['/a/', '/b/'])

    rows.mark(results)

    expect(entering(results)).toEqual([['/b/', '0ms']])
  })

  test('rows appended after a draw rise without replaying the ones already marked', () => {
    const rows = createRowEntrances(() => 0)
    const results = document.createElement('ul')

    rows.remember(results)

    drawResults(results, ['/a/'])

    rows.mark(results)

    const appended = document.createElement('li')
    const link = document.createElement('a')

    link.href = '/b/'

    link.setAttribute('data-site-search-result', '')

    appended.append(link)

    results.append(appended)

    results.querySelector('[href="/a/"]')?.removeAttribute('data-site-search-enter')

    rows.mark(results)

    expect(entering(results)).toEqual([['/b/', '0ms']])
  })
})
