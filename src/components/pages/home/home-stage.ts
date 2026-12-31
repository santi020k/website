/**
 * The home stage pins on desktop and shrinks into a card over a mosaic of work shots whose
 * columns drift and speed up with the scroll (MonoHero.astro). GSAP's ScrollTrigger runs only
 * here, on /about/'s chapter rail and in /work/'s career replay; every other entrance on the site
 * is Lumen or CSS. Below 64rem, with reduced motion, or without JavaScript, the stage stays a
 * plain opening and the mosaic never loads.
 */
import { isMotionPaused, onMotionToggle } from '@/utils/motion-preference'
import { gsap, ScrollTrigger } from '@/utils/scroll-trigger'

const all = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document): T[] => [
  ...scope.querySelectorAll<T>(selector)
]

let media: gsap.MatchMedia | null = null
const cleanups: (() => void)[] = []

/* ─── The mosaic columns drift on endless loops ────────────────────────────── */
// Each column's track repeats its shots three times and loops over one copy (a third of the
// track), staying between 0.4 and 1.4 copies up so the column never shows an edge, even with
// the scrubbed parallax on top. Odd columns drift up, even ones down; scrolling speeds them up
// for a moment, and they pause while the mosaic is off screen. Returns the speed-up.
const driftMosaic = (wrap: HTMLElement) => {
  const loops = all('[data-hero-column]', wrap).flatMap((column, index) => {
    const track = column.querySelector<HTMLElement>('[data-hero-track]')

    if (!track) return []

    const [from, to] = column.dataset.drift === 'down' ? [-140 / 3, -40 / 3] : [-40 / 3, -140 / 3]
    const loop = gsap.fromTo(
      track,
      { yPercent: from },
      { yPercent: to, duration: 70 + index * 9, ease: 'none', repeat: -1 }
    )

    return [loop.progress((index * 0.29) % 1)]
  })

  const observer = new IntersectionObserver(entries => {
    const visible = entries.some(entry => entry.isIntersecting)

    for (const loop of loops) loop.paused(!visible)
  })

  observer.observe(wrap)

  cleanups.push(() => {
    observer.disconnect()
  })

  return (velocity: number) => {
    const boost = Math.min(Math.abs(velocity) / 400, 4)

    for (const loop of loops) {
      gsap.to(loop, { timeScale: 1 + boost, duration: 0.25, overwrite: true })

      gsap.to(loop, { timeScale: 1, duration: 1.4, delay: 0.25, ease: 'power2.out' })
    }
  }
}
/* ─── The stage becomes a card over the mosaic ─────────────────────────────── */
const pinStage = () => {
  const wrap = document.querySelector<HTMLElement>('[data-hero-pin]')
  const stage = wrap?.querySelector<HTMLElement>('[data-home-hero]')
  const tiles = wrap ? all('[data-hero-tile]', wrap) : []

  if (!wrap || !stage || tiles.length === 0) return

  const speedUp = driftMosaic(wrap)

  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    // <main> is a flex column, where ScrollTrigger would otherwise skip the pin spacing.
    scrollTrigger: {
      trigger: wrap,
      start: 'top top',
      end: '+=110%',
      pin: true,
      pinSpacing: true,
      scrub: 0.6,
      anticipatePin: 1,
      onUpdate: self => {
        speedUp(self.getVelocity())
      }
    }
  })

  timeline
    .to(stage, { scale: 0.62, borderRadius: 28, boxShadow: '0 40px 120px -30px hsl(0 0% 4% / 0.65)' }, 0)
    // An explicit start: the cue's CSS opening (openings.css) still holds it at opacity 0 when this
    // timeline records its start values, which would otherwise keep it hidden at the top.
    .fromTo(stage.querySelector('[data-mono-hero-scroll]'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.15 }, 0)
    .fromTo(
      tiles,
      { scale: 1.15, autoAlpha: 0.3 },
      { scale: 1, autoAlpha: 1, stagger: { each: 0.004, from: 'random' } },
      0
    )
    .fromTo(all('[data-hero-column]:nth-child(odd)', wrap), { yPercent: 8 }, { yPercent: -4 }, 0)
    .fromTo(all('[data-hero-column]:nth-child(even)', wrap), { yPercent: -8 }, { yPercent: 4 }, 0)
}
const stop = () => {
  media?.revert()

  media = null
}

const start = () => {
  stop()

  const wrap = document.querySelector<HTMLElement>('[data-hero-pin]')

  if (!wrap || isMotionPaused()) return

  media = gsap.matchMedia()
  media.add('(min-width: 64rem) and (prefers-reduced-motion: no-preference)', () => {
    // The mosaic shows only while this choreography runs (home.css).
    wrap.dataset.heroMotion = ''

    pinStage()

    // Fonts still loading change the stage's height; measure the pin again once they land.
    document.fonts.ready
      .then(() => {
        ScrollTrigger.refresh()
      })
      .catch(() => undefined)

    return () => {
      for (const cleanup of cleanups.splice(0)) cleanup()

      delete wrap.dataset.heroMotion
    }
  })
}

// A deep link or early scroll can reach the sheet before the desktop module arrives.
// Keep that content in place when the pin adds its scroll distance above it.
const sheet = document.querySelector('[data-home-content]')
const topBeforePin = sheet?.getBoundingClientRect().top

start()
if (sheet && topBeforePin !== undefined && topBeforePin < window.innerHeight && window.scrollY > 0) {
  window.scrollBy({ top: sheet.getBoundingClientRect().top - topBeforePin, behavior: 'instant' })
}

document.addEventListener('astro:page-load', start)
onMotionToggle(start)
document.addEventListener('astro:before-swap', stop)
