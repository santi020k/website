/**
 * The /about/ chapters band holds still on desktop while its rail travels sideways: the counter
 * follows the chapter nearest the reading line, the band leans toward that chapter's brand
 * surface, each panel opens from a letterbox as it enters, and each cover drifts against the
 * track (AboutChapters.astro). CSS holds the band with `position: sticky` (about.css); a
 * ScrollTrigger pin would switch it to `position: fixed`, which browsers count as a layout shift
 * of the whole screen. GSAP's ScrollTrigger also runs on the home stage and in /work/'s replay.
 * Below 64rem, on devices with a coarse pointer, with reduced motion, or without
 * JavaScript, the band uses the native horizontal scroller (about.css).
 */
import { isMotionPaused, onMotionToggle } from '@/utils/motion-preference'
import { gsap, ScrollTrigger } from '@/utils/scroll-trigger'
import { warmSequenceImages } from '@/utils/sequence-image-warmup'

const all = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document): T[] => [
  ...scope.querySelectorAll<T>(selector)
]

let media: gsap.MatchMedia | null = null
const cleanups: (() => void)[] = []

// Keyboard focus reveals the whole panel in the native scroller. A link that is only partly
// visible already counts as visible, so the browser would leave its panel cut off at the edge.
// The pinned desktop rail reveals its cards by moving the page instead.
const revealNativeChapter = (target: EventTarget | null) => {
  if (!(target instanceof Element) || !target.matches(':focus-visible')) return

  const chapter = target.closest<HTMLElement>('[data-about-chapter]')
  const viewport = chapter?.closest<HTMLElement>('[data-about-chapters-viewport]')

  if (!chapter || !viewport || viewport.closest('[data-pinned]')) return

  const panel = chapter.getBoundingClientRect()
  const view = viewport.getBoundingClientRect()

  if (panel.left >= view.left && panel.right <= view.right && panel.bottom > 0 && panel.top < innerHeight) return

  chapter.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'start' })
}

const restoreNativeFocus = () => requestAnimationFrame(() => revealNativeChapter(document.activeElement))
document.addEventListener('focusin', event => revealNativeChapter(event.target))
window.addEventListener('resize', restoreNativeFocus)
ScrollTrigger.addEventListener('refresh', restoreNativeFocus)

const pinChapters = () => {
  const section = document.querySelector<HTMLElement>('[data-about-chapters]')
  const pin = section?.querySelector<HTMLElement>('[data-about-chapters-pin]')
  const rail = section?.querySelector<HTMLElement>('[data-about-chapters-rail]')

  if (!section || !pin || !rail) return

  const cards = all('[data-about-chapter]', rail)
  const current = section.querySelector<HTMLElement>('[data-about-chapters-current]')
  const bar = section.querySelector<HTMLElement>('[data-about-chapters-bar] > span')
  const distance = () => Math.max(0, rail.scrollWidth - pin.clientWidth)
  let active = -1

  // The active chapter is the last one whose left edge has crossed the reading line.
  const setActive = (index: number) => {
    if (index === active) return

    active = index

    if (current) current.textContent = String(Math.max(0, index) + 1).padStart(2, '0')

    const surface = cards[index]?.style.getPropertyValue('--chapter-surface')

    if (surface) section.style.setProperty('--chapter-tint', surface)
    else section.style.removeProperty('--chapter-tint')
  }

  // Runs on every rendered frame of the scrubbed travel, so it reads where the cards are now.
  // Back above the band (not pinned, nothing travelled) no chapter is active.
  const update = (progress: number, pinned: boolean) => {
    const line = window.innerWidth * 0.55
    let index = -1

    if (pinned || progress > 0) {
      for (const [position, card] of cards.entries()) {
        if (card.getBoundingClientRect().left < line) index = position
      }
    }

    setActive(index)

    if (bar) bar.style.transform = `scaleX(${progress})`
  }

  // The page scroll that carries the rail from its first chapter to its last (about.css). It is
  // measured before ScrollTrigger reads the page, so the triggers below the band count it.
  const reserveTravel = () => {
    section.style.setProperty('--chapters-travel', `${distance()}px`)
  }

  section.dataset.pinned = ''
  reserveTravel()
  ScrollTrigger.addEventListener('refreshInit', reserveTravel)
  cleanups.push(() => {
    ScrollTrigger.removeEventListener('refreshInit', reserveTravel)
    delete section.dataset.pinned
    restoreNativeFocus()

    section.style.removeProperty('--chapters-travel')
    section.style.removeProperty('--chapter-tint')
  })

  const travel = gsap.to(rail, {
    x: () => -distance(),
    ease: 'none',
    onUpdate(this: gsap.core.Tween) {
      update(this.progress(), Boolean(this.scrollTrigger?.isActive))
    },
    scrollTrigger: {
      // The section, not the band: a band that already sticks reports where it is held.
      trigger: section,
      start: () => `top+=${Number.parseFloat(getComputedStyle(section).paddingTop)} top`,
      end: () => `+=${distance()}`,
      scrub: 0.8,
      invalidateOnRefresh: true,
      onToggle: self => {
        update(self.animation?.progress() ?? 0, self.isActive)
      }
    }
  })

  // The panels wait beyond the band's clipped edge, where a lazy picture only starts to load as it
  // slides in. Load them all once the band comes on screen.
  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    once: true,
    onEnter: () => {
      warmSequenceImages(rail)
    }
  })

  // The rail moves with the page scroll, so focus can't scroll it natively: a chapter that gets
  // keyboard focus off screen moves the page to the point where that chapter is centred.
  const revealFocus = () => {
    const card = rail.querySelector(':focus-visible')?.closest<HTMLElement>('[data-about-chapter]')
    const trigger = travel.scrollTrigger

    if (!card || !section.hasAttribute('data-pinned') || !trigger || distance() === 0) return

    const bounds = card.getBoundingClientRect()

    if (bounds.left >= 0 && bounds.right <= window.innerWidth && bounds.bottom > 0 && bounds.top < innerHeight) return

    const centre = card.offsetLeft + card.offsetWidth / 2 - pin.clientWidth / 2
    const progress = Math.min(1, Math.max(0, centre / distance()))
    const top = trigger.start + progress * (trigger.end - trigger.start)

    window.scrollTo({ top, behavior: 'instant' })

    travel.progress(progress)
    trigger.update()
  }

  const afterRefresh = () => requestAnimationFrame(revealFocus)
  ScrollTrigger.addEventListener('refresh', afterRefresh)
  afterRefresh()
  rail.addEventListener('focusin', revealFocus)
  cleanups.push(() => {
    ScrollTrigger.removeEventListener('refresh', afterRefresh)
    rail.removeEventListener('focusin', revealFocus)
  })

  for (const card of cards) {
    const frame = card.querySelector('[data-about-chapter-frame]')
    const art = card.querySelectorAll('[data-about-chapter-art], [data-about-chapter-light]')
    const copy = card.querySelector('[data-about-chapter-copy]')
    const entering = { trigger: card, containerAnimation: travel, start: 'left right', end: 'left 68%', scrub: true }

    if (frame) {
      gsap.fromTo(
        frame,
        { clipPath: 'inset(16% 0% 16% 0% round 10px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 10px)', ease: 'none', scrollTrigger: { ...entering } }
      )
    }

    // Opacity only, so the link keeps its full name for assistive technology while it waits.
    if (copy) {
      gsap.fromTo(copy, { opacity: 0, x: 48 }, { opacity: 1, x: 0, ease: 'none', scrollTrigger: { ...entering } })
    }

    if (art.length > 0) {
      gsap.fromTo(
        art,
        { xPercent: -5 },
        {
          xPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: card,
            containerAnimation: travel,
            start: 'left right',
            end: 'right left',
            scrub: true
          }
        }
      )
    }
  }
}
const stop = () => {
  media?.revert()

  media = null
}

const start = () => {
  stop()

  if (!document.querySelector('[data-about-chapters]') || isMotionPaused()) return

  media = gsap.matchMedia()
  media.add(
    '(min-width: 64rem) and (hover: hover) and (pointer: fine) and (not (any-pointer: coarse)) and (prefers-reduced-motion: no-preference)',
    () => {
      pinChapters()

      // Fonts still loading change the cards' widths; measure the travel again once they land.
      document.fonts.ready
        .then(() => {
          ScrollTrigger.refresh()
        })
        .catch(() => undefined)

      return () => {
        for (const cleanup of cleanups.splice(0)) cleanup()
      }
    }
  )
}

document.addEventListener('astro:page-load', start)
onMotionToggle(start)
document.addEventListener('astro:before-swap', stop)
