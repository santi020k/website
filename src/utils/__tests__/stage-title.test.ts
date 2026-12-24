import { describe, expect, test } from 'vitest'

import { measureStageTitle, splitStageTitle } from '@/utils/stage-title'

describe('measureStageTitle', () => {
  test('keeps a short title on one line', () => {
    expect(measureStageTitle('Lumen UI.')).toEqual({ isOneLine: true, longestLine: 9, longestWord: 5 })
  })

  test('breaks a long title into the rows its stage allows', () => {
    const title = 'Between Contractions.'

    expect(measureStageTitle(title)).toEqual({ isOneLine: false, longestLine: 12.5, longestWord: 13 })
    expect(measureStageTitle(title, { rows: 3 }).longestLine).toBe(13)
  })

  test('measures the longer of a title and its second line', () => {
    expect(measureStageTitle('Blog', { subtitle: 'Notes from the work.' })).toEqual({
      isOneLine: false,
      longestLine: 20,
      longestWord: 5
    })
  })

  test('breaks a long package name after its scope and measures the pieces', () => {
    const title = 'What Is New in @santi020k/eslint-config-basic v2.0'

    expect(splitStageTitle(title)).toEqual(['What Is New in @santi020k/', 'eslint-config-basic v2.0'])
    expect(measureStageTitle(title).longestWord).toBe(19)
  })

  test('keeps hyphenated words and short pairs whole', () => {
    expect(splitStageTitle('Test-driven CI/CD')).toEqual(['Test-driven CI/CD'])
    expect(measureStageTitle('Test-driven CI/CD').longestWord).toBe(11)
  })

  test('counts an accented letter once and never measures a word under four characters', () => {
    expect(measureStageTitle('Medelli\u0301n').longestWord).toBe(8)
    expect(measureStageTitle('og').longestWord).toBe(4)
  })
})
