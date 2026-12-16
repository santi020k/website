import type { PlaywrightWorkerOptions } from '@playwright/test'

/** Require a rendered value without conditional assertions inside test bodies. */
export const requireValue = <T>(value: T | null | undefined): T => {
  if (value === null || value === undefined) throw new Error('Expected a rendered value')

  return value
}

/**
 * The computed cursor over a link or its contents. Chromium and Firefox resolve `pointer` from
 * their user-agent link styles. WebKit's leave links at `auto` and pick the hand cursor while hit
 * testing the link, so a link there shows the hand with a computed `auto`.
 */
export const linkCursor = (browserName: PlaywrightWorkerOptions['browserName']) =>
  browserName === 'webkit' ? 'auto' : 'pointer'
