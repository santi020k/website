import { expect, type Locator } from '@playwright/test'

/** Sends one touch pointer event to an element, as a finger would before the browser decides on a scroll. */
export const touch = (target: Locator, type: 'pointercancel' | 'pointerdown' | 'pointerup') =>
  target.dispatchEvent(type, { bubbles: true, isPrimary: true, pointerId: 1, pointerType: 'touch' })

/**
 * Shows a control's highlighted look: a mouse hovers it, and where the browser has no hover a finger
 * holds it, because hover styles answer to a press there (src/plugins/postcss-hover-press.ts).
 * Returns a function that lets go of a held control.
 */
export const highlight = async (target: Locator): Promise<() => Promise<void>> => {
  await target.hover()

  if (await target.evaluate(() => matchMedia('(hover: hover)').matches)) return async () => undefined

  await touch(target, 'pointerdown')
  await expect(target).toHaveAttribute('data-pressed', '')

  return async () => {
    await touch(target, 'pointercancel')
    await expect(target).not.toHaveAttribute('data-pressed')
  }
}
