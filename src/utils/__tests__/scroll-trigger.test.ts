import { afterEach, expect, test, vi } from 'vitest'

vi.mock('gsap', () => ({ gsap: { registerPlugin: vi.fn() } }))
const events = vi.hoisted(() => new EventTarget())
vi.mock('gsap/ScrollTrigger', () => ({ ScrollTrigger: events }))

const { style } = document.documentElement

afterEach(() => {
  style.scrollBehavior = ''
})

test('holds smooth scrolling off through repeated refresh starts, then restores it', async () => {
  const { gsap, ScrollTrigger } = await import('@/utils/scroll-trigger')

  expect(gsap.registerPlugin).toHaveBeenCalledExactlyOnceWith(ScrollTrigger)
  style.scrollBehavior = 'smooth'
  events.dispatchEvent(new Event('refreshInit'))
  expect(style.scrollBehavior).toBe('auto')
  events.dispatchEvent(new Event('refreshInit'))
  events.dispatchEvent(new Event('refresh'))
  expect(style.scrollBehavior).toBe('smooth')

  // The next refresh must use the new inline value, even when it is empty.
  style.scrollBehavior = ''
  events.dispatchEvent(new Event('refreshInit'))
  events.dispatchEvent(new Event('refresh'))
  expect(style.scrollBehavior).toBe('')
})
