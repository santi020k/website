/**
 * Plays the /work/ career replay (WorkPlayback.astro). Each role gets an equal share of the
 * playback: across its share the playhead eases from the day that role began to the day the
 * next one did, so a short contract holds the spotlight as long as a long tenure. The board
 * itself is CSS: this script writes `--t` (the playhead, 0 to 1 along the axis) and marks the
 * role in play, and the bars fill from `--t` in work-playback.css.
 *
 * Larger screens with motion allowed scrub the replay with the page while the board holds
 * still (GSAP's ScrollTrigger, without a pin: the board is sticky), then keep the finished chart
 * in place while the sheet with the toolkit climbs over it. Smaller screens play it
 * once, in under five seconds, when the board comes into view, and keep a replay button.
 * Reduced motion and no JavaScript leave the finished chart that the server rendered.
 */
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const SCRUB = '(min-width: 48rem) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)'
const AUTOPLAY = '(not ((min-width: 48rem) and (min-height: 40rem))) and (prefers-reduced-motion: no-preference)'

/** Viewports of scroll after the last role: a beat on the finished chart, then the sheet's climb
 * (`--playback-tail` in work-playback.css). */
const TAIL = 1.25

/** Slow in and out of each role, so the playhead settles on every start date. */
const settle = (value: number) => value * value * (3 - 2 * value)

interface Scene {
  render: (progress: number) => void
  root: HTMLElement
}

const createScene = (root: HTMLElement): Scene | undefined => {
  const board = root.querySelector<HTMLElement>('[data-work-playback-board]')
  const bars = [...root.querySelectorAll<HTMLElement>('[data-work-playback-bar]')]
  const cards = [...root.querySelectorAll<HTMLElement>('[data-work-playback-card]')]
  const reels = [...root.querySelectorAll<HTMLElement>('[data-work-playback-reel]')]
  const month = root.querySelector<HTMLElement>('[data-work-playback-month]')
  const current = root.querySelector<HTMLElement>('[data-work-playback-current]')
  const start = Number(root.dataset.axisStart)
  const end = Number(root.dataset.axisEnd)

  if (!board || bars.length === 0 || bars.length !== cards.length || !(end > start)) return

  const stops = [...bars.map(bar => Number(bar.dataset.from)), 1]
  const monthName = new Intl.DateTimeFormat(root.dataset.locale, { month: 'long', timeZone: 'UTC' })
  // The server marks the current role; the playback moves the mark from there.
  let active = bars.findIndex(bar => bar.hasAttribute('data-active'))
  let shownMonth = ''

  const activate = (index: number) => {
    if (index === active) return

    bars[active]?.removeAttribute('data-active')
    cards[active]?.removeAttribute('data-active')
    active = index
    bars[index]?.setAttribute('data-active', '')
    cards[index]?.setAttribute('data-active', '')

    const accent = cards[index]?.style.getPropertyValue('--accent')

    if (accent) root.style.setProperty('--playback-tint', accent)
    if (current) current.textContent = String(index + 1).padStart(2, '0')
  }

  const render = (progress: number) => {
    const count = stops.length - 1
    const scaled = Math.min(count, Math.max(0, progress * count))
    const index = Math.min(count - 1, Math.floor(scaled))
    const from = stops[index] ?? 0
    const to = stops[index + 1] ?? 1
    const position = from + (to - from) * settle(scaled - index)
    const date = new Date(start + position * (end - start))
    const year = date.getUTCFullYear() % 100

    board.style.setProperty('--t', position.toFixed(4))
    board.toggleAttribute('data-started', progress > 0.005)
    activate(index)

    reels[0]?.style.setProperty('--d', String(Math.floor(year / 10)))
    reels[1]?.style.setProperty('--d', String(year % 10))

    const name = monthName.format(date)

    if (month && name !== shownMonth) {
      shownMonth = name
      month.textContent = name
    }
  }

  return { render, root }
}

let media: gsap.MatchMedia | null = null

/** ScrollTrigger measures from the top of the page, then puts the reader back. With smooth
 * scrolling WebKit animates the trip to the top and never cancels it, so the reader would lose
 * their place on Back and on every resize. GSAP turns it off itself only for pinned triggers. */
const holdSmoothScroll = () => {
  document.documentElement.style.scrollBehavior = 'auto'
}

const releaseSmoothScroll = () => {
  document.documentElement.style.removeProperty('scroll-behavior')
}

const scrub = ({ render, root }: Scene) => {
  const state = { progress: 0 }

  root.dataset.mode = 'scrub'
  render(0)
  ScrollTrigger.addEventListener('refreshInit', holdSmoothScroll)
  ScrollTrigger.addEventListener('refresh', releaseSmoothScroll)

  const tween = gsap.to(state, {
    progress: 1,
    ease: 'none',
    onUpdate: () => render(state.progress),
    scrollTrigger: {
      trigger: root,
      start: 'top top',
      // The last stretch holds the finished chart while the next sheet climbs over it.
      end: () => `+=${root.offsetHeight - innerHeight * (1 + TAIL)}`,
      scrub: 0.6,
      invalidateOnRefresh: true
    }
  })

  // The taller scroll area moves everything after it; measure again once fonts change widths.
  ScrollTrigger.refresh()
  document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => undefined)

  return () => {
    ScrollTrigger.removeEventListener('refreshInit', holdSmoothScroll)
    ScrollTrigger.removeEventListener('refresh', releaseSmoothScroll)
    releaseSmoothScroll()
    tween.scrollTrigger?.kill()
    tween.kill()
    delete root.dataset.mode
    render(1)
  }
}

const autoplay = ({ render, root }: Scene) => {
  const state = { progress: 1 }
  const replay = root.querySelector<HTMLButtonElement>('[data-work-playback-replay]')
  let tween: gsap.core.Tween | undefined

  const play = () => {
    tween?.kill()
    state.progress = 0
    render(0)
    // Under five seconds, so the motion needs no pause control (WCAG 2.2.2).
    tween = gsap.to(state, { progress: 1, duration: 4.5, ease: 'power1.inOut', onUpdate: () => render(state.progress) })
  }

  root.dataset.mode = 'autoplay'

  // A board already on screen keeps its finished chart rather than blanking under the reader.
  const bounds = root.getBoundingClientRect()
  const observer = new IntersectionObserver(
    entries => {
      if (!entries.some(entry => entry.isIntersecting)) return

      observer.disconnect()
      play()
    },
    { threshold: 0.35 }
  )

  if (bounds.top > innerHeight) {
    render(0)
    observer.observe(root)
  } else {
    render(1)
  }

  replay?.addEventListener('click', play)

  return () => {
    observer.disconnect()
    replay?.removeEventListener('click', play)
    tween?.kill()
    delete root.dataset.mode
    render(1)
  }
}

const stop = () => {
  media?.revert()
  media = null
}

const start = () => {
  stop()

  const root = document.querySelector<HTMLElement>('[data-work-playback]')
  const scene = root ? createScene(root) : undefined

  if (!scene || document.documentElement.dataset.uiMotion === 'reduce') return

  media = gsap.matchMedia()
  media.add(SCRUB, () => scrub(scene))
  media.add(AUTOPLAY, () => autoplay(scene))
}

document.addEventListener('astro:page-load', start)
document.addEventListener('astro:before-swap', stop)
