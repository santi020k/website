/**
 * The /about/ chapters band pins on desktop while its rail travels sideways: the counter
 * follows the chapter nearest the reading line, the band leans toward that chapter's brand
 * surface, each panel opens from a letterbox as it enters, and each cover drifts against the
 * track (AboutChapters.astro). GSAP's ScrollTrigger runs only here and on the home stage. Below
 * 64rem, with reduced motion, or without JavaScript, the band is a native horizontal scroller
 * (about.css).
 */
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const all = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document): T[] => [
  ...scope.querySelectorAll<T>(selector)
]

let media: gsap.MatchMedia | null = null
const cleanups: (() => void)[] = []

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

  section.dataset.pinned = ''
  cleanups.push(() => {
    delete section.dataset.pinned

    section.style.removeProperty('--chapter-tint')
  })

  const travel = gsap.to(rail, {
    x: () => -distance(),
    ease: 'none',
    onUpdate(this: gsap.core.Tween) {
      update(this.progress(), Boolean(this.scrollTrigger?.isActive))
    },
    scrollTrigger: {
      trigger: pin,
      start: 'top top',
      end: () => `+=${distance()}`,
      // <main> is a flex column, where ScrollTrigger would otherwise skip the pin spacing.
      pin: true,
      pinSpacing: true,
      scrub: 0.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onToggle: self => {
        update(self.animation?.progress() ?? 0, self.isActive)
      }
    }
  })

  // The rail moves with the page scroll, so focus can't scroll it natively: a chapter that gets
  // keyboard focus off screen moves the page to the point where that chapter is centred.
  const onFocus = (event: FocusEvent) => {
    const card = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-about-chapter]') : null
    const trigger = travel.scrollTrigger

    if (!card || !trigger || distance() === 0) return

    const bounds = card.getBoundingClientRect()

    if (bounds.left >= 0 && bounds.right <= window.innerWidth) return

    const centre = card.offsetLeft + card.offsetWidth / 2 - pin.clientWidth / 2
    const progress = Math.min(1, Math.max(0, centre / distance()))
    const top = trigger.start + progress * (trigger.end - trigger.start)

    window.scrollTo({ top, behavior: 'instant' })

    travel.progress(progress)
    trigger.update()
  }

  rail.addEventListener('focusin', onFocus)
  cleanups.push(() => {
    rail.removeEventListener('focusin', onFocus)
  })

  for (const card of cards) {
    const frame = card.querySelector('[data-about-chapter-frame]')
    const art = card.querySelector('[data-about-chapter-art]')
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

    if (art) {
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

  if (!document.querySelector('[data-about-chapters]')) return

  media = gsap.matchMedia()
  media.add('(min-width: 64rem) and (prefers-reduced-motion: no-preference)', () => {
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
  })
}

document.addEventListener('astro:page-load', start)
document.addEventListener('astro:before-swap', stop)
