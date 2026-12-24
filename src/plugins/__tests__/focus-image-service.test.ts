// @vitest-environment node
import { describe, expect, test } from 'vitest'

import { getFocusCrop } from '../focus-image-service'

const scene = { height: 900, width: 1600 }
const card = { height: 900, width: 675 }

describe('getFocusCrop', () => {
  test.each([
    { left: 0, position: '0% 50%' },
    { left: 463, position: '50% 50%' },
    { left: 740, position: '80% 50%' },
    { left: 925, position: '100% 50%' }
  ])('places a tall crop of a wide scene at $position', ({ left, position }) => {
    expect(getFocusCrop(scene, card, position)).toEqual({ ...card, left, top: 0 })
  })

  test('keeps the target shape when the source is smaller than the target', () => {
    expect(getFocusCrop({ height: 450, width: 800 }, card, '50% 50%')).toEqual({
      height: 450,
      left: 231,
      top: 0,
      width: 338
    })
  })

  test('leaves named positions to Sharp', () => {
    expect(getFocusCrop(scene, card, 'top right')).toBeUndefined()
  })
})
