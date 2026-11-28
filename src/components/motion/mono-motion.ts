/**
 * Studio motion for the v6 home page and /work/, after the reference studio's interactions:
 * smooth scrolling, letter-by-letter titles, the pinned stage that becomes a card over a
 * mosaic, scrubbed statements, curtain reveals on work frames (the curtain lifts, the image
 * sharpens and settles from 1.2x), sheets whose arcs flatten as they pass, slide-in cards,
 * and a velocity marquee. Buttons stay still; their hover lives in CSS (`mono-pill`). The
 * greeting itself runs in MonoPreloader.astro.
 *
 * Everything here only enhances. Without JavaScript, or with reduced motion, the pages are
 * complete and at rest. The pre-paint boot script in Base sets `data-motion="pending"` on
 * <html> so the opening can start hidden; `ready` is written as soon as the from-states exist.
 */
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText)

const root = document.documentElement

let lenis: Lenis | null = null
let media: gsap.MatchMedia | null = null
let splits: SplitText[] = []
let tickerCallback: ((time: number) => void) | null = null
let cleanups: (() => void)[] = []
// Titles an opening already splits and raises, so the scroll reveals leave them alone.
let openedTitles = new Set<Element>()

const ease = {
  out: 'power4.out',
  inOut: 'expo.inOut',
  soft: 'power2.out'
} as const

// Where the stages pin, the home mosaic shows, and stage statements open line by line.
const desktopQuery = '(min-width: 64rem)'

const all = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document) => [
  ...scope.querySelectorAll<T>(selector)
]

const markReady = () => {
  root.dataset.motion = 'ready'
}

/* ─── Setting up in slices ─────────────────────────────────────────────────── */
// The scroll reveals are set up per element, and each new ScrollTrigger measures the page as
// it is created. Splitting text or adding a curtain, then measuring, element after element,
// forced a layout every time: one long task of about 0.6s on a fast desktop and several
// seconds on a phone. So each reveal queues a job instead. A job changes the page (splits,
// curtains, starting values) and returns the step that creates its animation and trigger; a
// job with nothing to change returns that step straight away. Jobs run in document order, so
// a trigger measures after everything above it has changed, in short slices: all the changes
// in a slice, then all its measurements, then a pause for the browser. Jobs on screen run
// before the browser paints again, so nothing it has already shown is hidden afterwards.
interface Job {
  element: Element
  prepare: () => (() => unknown) | undefined
  // Measured at the element's end (a lower arc), so it runs after the jobs inside it.
  atEnd: boolean
}

let jobs: Job[] = []

const queue = (element: Element, prepare: Job['prepare'], atEnd = false) => {
  jobs.push({ element, prepare, atEnd })
}

const inDocumentOrder = (a: Job, b: Job) => {
  if (a.element === b.element) return 0

  const relation = a.element.compareDocumentPosition(b.element)

  if (relation & Node.DOCUMENT_POSITION_CONTAINED_BY) return a.atEnd ? 1 : -1

  if (relation & Node.DOCUMENT_POSITION_CONTAINS) return b.atEnd ? -1 : 1

  return relation & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
}

const onScreen = ({ atEnd, element }: Job) => {
  const { bottom, top } = element.getBoundingClientRect()

  return atEnd ? bottom > 0 && bottom < window.innerHeight : bottom > 0 && top < window.innerHeight
}

// `scheduler.yield()` resumes ahead of other queued tasks; older browsers take a timeout.
const yieldToMain = () => {
  const { scheduler } = globalThis as { scheduler?: { yield?: () => Promise<void> } }

  if (scheduler?.yield) return scheduler.yield()

  return new Promise<void>(resolve => {
    setTimeout(resolve, 0)
  })
}

const runSlice = (slice: Job[]) => {
  const steps = slice.map(job => job.prepare())

  for (const step of steps) step?.()
}

const runJobs = async (context: gsap.Context, cancelled: () => boolean) => {
  const queued = jobs.sort(inDocumentOrder)
  // Fonts still loading change line breaks, and a visit that opens below the top (a restored
  // scroll) sets up the jobs above the viewport after the ones on screen: both measure again
  // once at the end. Otherwise every trigger was measured in place and needs no second pass.
  const remeasure = document.fonts.status !== 'loaded' || window.scrollY > 0
  const now = queued.filter(job => onScreen(job))
  const later = queued.filter(job => !now.includes(job))
  let size = 4

  jobs = []

  context.add(() => {
    runSlice(now)
  })

  for (let index = 0; index < later.length; ) {
    await yieldToMain()

    if (cancelled()) return

    const slice = later.slice(index, index + size)
    const begun = performance.now()

    index += slice.length

    context.add(() => {
      runSlice(slice)
    })

    // Keep each slice well under the 50ms a browser counts as a long task.
    const took = performance.now() - begun

    if (took < 12) size = Math.min(size * 2, 64)
    else if (took > 30) size = Math.max(1, Math.floor(size / 2))
  }

  if (!remeasure) return

  await document.fonts.ready

  if (!cancelled()) ScrollTrigger.refresh()
}

/* ─── Smooth scrolling ─────────────────────────────────────────────────────── */
const startLenis = () => {
  // Anchors land where native scrolling does: Lenis already honours the page's scroll-padding-top,
  // so an extra offset here would push every heading a header-height lower than reduced motion.
  lenis = new Lenis({ anchors: true, autoRaf: false, lerp: 0.085, wheelMultiplier: 0.9 })
  lenis.on('scroll', ScrollTrigger.update)
  tickerCallback = time => lenis?.raf(time * 1000)
  gsap.ticker.add(tickerCallback)
  gsap.ticker.lagSmoothing(0)
}

/* ─── Split text ───────────────────────────────────────────────────────────── */
type SplitKind = 'chars' | 'lines' | 'words'

// Lines and words keep their spaces and reading order, so text keeps the same accessible name.
const split = (element: HTMLElement, type: SplitKind, mask = true) => {
  const instance = SplitText.create(element, {
    aria: 'none',
    tag: 'span',
    type: type === 'chars' ? 'words,chars' : type,
    ...(mask ? { mask: type === 'chars' ? 'words' : type } : {}),
    linesClass: 'motion-line',
    wordsClass: 'motion-word',
    charsClass: 'motion-char'
  })

  splits.push(instance)

  if (type === 'lines') return instance.lines

  return type === 'words' ? instance.words : instance.chars
}

// Letters would read one by one: a split heading is named by its visible words instead
// (decorative counts stay out), and its letter spans leave the accessibility tree.
const splitHeading = (heading: HTMLElement) => {
  const copy = heading.cloneNode(true) as HTMLElement

  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove()

  const name = copy.textContent?.replaceAll(/\s+/g, ' ').trim()

  // A count stays out of the split. Inside a word mask (an inline block with `vertical-align:
  // top`) it would ride up to the top of the line box and float well above the title, instead
  // of sitting level with the capitals where mono-page.css places it. A comment holds its place
  // while the words are wrapped; callers fade it in with headingCounts().
  const counts = all(':scope > .mono-count', heading)
  const markers = counts.map(count => {
    const marker = document.createComment('')

    count.replaceWith(marker)

    return marker
  })
  const chars = split(heading, 'chars')

  markers.forEach((marker, index) => {
    marker.replaceWith(counts[index] as HTMLElement)
  })

  if (name && !heading.hasAttribute('aria-label')) {
    heading.setAttribute('aria-label', name)
    cleanups.push(() => {
      heading.removeAttribute('aria-label')
    })
  }

  for (const child of heading.children) child.setAttribute('aria-hidden', 'true')

  return chars
}

// The counts splitHeading leaves whole; they fade in as the letters land.
const headingCounts = (heading: HTMLElement | null | undefined) => (heading ? all(':scope > .mono-count', heading) : [])

/* ─── Greeting hand-off ───────────────────────────────────────────────────── */
// MonoPreloader.astro owns the greeting; the opening starts as its panel lifts.
const whenLifted = (callback: () => void) => {
  if (root.dataset.intro === undefined || root.dataset.intro === 'lift') {
    callback()

    return
  }

  lenis?.stop()

  const listener = () => {
    lenis?.start()
    callback()
  }

  document.addEventListener('santi020k:intro-lift', listener, { once: true })
  cleanups.push(() => {
    document.removeEventListener('santi020k:intro-lift', listener)
  })
}

/* ─── Openings ─────────────────────────────────────────────────────────────── */
// The stage's column marks are the `_` of the `>_` mark; once they land, the last one blinks
// like a terminal caret (animations.css owns the rhythm).
const blinkCaret = (marks: HTMLElement[]) => {
  marks.at(-1)?.setAttribute('data-caret-blink', '')
}

// Opening copy rises line by line (and titles letter by letter) on desktop. On phones and
// tablets it opens in CSS instead (home.css, about.css, mono-page.css, work.css) and paints with
// the first frame: it is the largest text on the screen, so it never waits for the engine to
// load, split, and play.
const isDesktop = () => window.matchMedia(desktopQuery).matches

const openingLines = (elements: HTMLElement[]) =>
  isDesktop() ? elements.flatMap(element => split(element, 'lines')) : []

// A title the opening splits letter by letter on desktop, or null where CSS opens it whole.
const openingTitle = (title: HTMLElement | null) => (title && isDesktop() ? title : null)

const homeOpening = () => {
  const hero = document.querySelector<HTMLElement>('[data-home-hero]')

  if (!hero) return

  const letters = all('[data-mono-hero-line] > span', hero)
  const statement = openingLines(all('[data-mono-hero-statement], [data-mono-hero-description]', hero))
  const marks = all('[data-mono-hero-dots] span', hero)
  const timeline = gsap.timeline({ paused: true, defaults: { ease: ease.out } })

  gsap.set(letters, { yPercent: 115 })
  // Opacity only, never visibility: the hero actions stay in the tab order while they rise. The
  // scroll cue keeps autoAlpha because the pinned stage fades it with autoAlpha too, and the two
  // tweens must agree on its visibility.
  const cue = all('[data-mono-hero-scroll]', hero)

  gsap.set(all('[data-mono-hero-disciplines] li, [data-mono-hero-actions] > *, [data-mono-hero-meta] > *', hero), {
    opacity: 0,
    y: 18
  })
  gsap.set(cue, { autoAlpha: 0, y: 18 })
  gsap.set(marks, { scaleX: 0 })

  timeline.to(letters, { yPercent: 0, duration: 0.9, stagger: 0.018 })

  if (statement.length > 0) {
    gsap.set(statement, { yPercent: 105 })

    timeline.to(statement, { yPercent: 0, duration: 0.9, stagger: 0.06 }, 0.1)
  }

  timeline
    .to(all('[data-mono-hero-disciplines] li', hero), { opacity: 1, y: 0, duration: 0.7, stagger: 0.04 }, 0.18)
    .to(marks, { scaleX: 1, duration: 0.45, stagger: 0.06, ease: ease.soft }, 0.25)
    .call(blinkCaret, [marks], '>')
    .to(
      all('[data-mono-hero-meta] > *, [data-mono-hero-actions] > *', hero),
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.05 },
      0.3
    )
    .to(cue, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.45)

  return timeline
}

const aboutOpening = () => {
  const stage = document.querySelector<HTMLElement>('[data-about-stage]')

  if (!stage) return

  const letters = all('[data-about-stage-word] > span', stage)
  const statement = openingLines(all('[data-about-stage-statement]', stage))
  const index = all('[data-about-stage-index] .mono-kicker, [data-about-stage-index] li', stage)
  const details = all(
    '[data-about-stage-actions] > *, [data-about-stage-availability], [data-about-stage-socials] li, [data-about-stage-meta] > *',
    stage
  )
  const marks = all('[data-about-stage-dots] span', stage)
  const timeline = gsap.timeline({ paused: true, defaults: { ease: ease.out } })

  gsap.set(letters, { yPercent: 115 })
  gsap.set([...index, ...details], { autoAlpha: 0, y: 18 })
  gsap.set(marks, { scaleX: 0 })

  timeline.to(letters, { yPercent: 0, duration: 0.9, stagger: 0.015 })

  if (statement.length > 0) {
    gsap.set(statement, { yPercent: 105 })

    timeline.to(statement, { yPercent: 0, duration: 0.9, stagger: 0.05 }, 0.1)
  }

  timeline
    .to(index, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.04 }, 0.18)
    .to(marks, { scaleX: 1, duration: 0.45, stagger: 0.06, ease: ease.soft }, 0.25)
    .call(blinkCaret, [marks], '>')
    .to(details, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.04 }, 0.3)

  return timeline
}

// Stages differ (the centred layout has no marks, some have no introduction, and phones open
// the title and copy in CSS), and GSAP warns about empty targets, so each part joins an
// opening's timeline only when the page has it.
const openingStep = (
  timeline: gsap.core.Timeline,
  targets: Element[],
  from: gsap.TweenVars,
  to: gsap.TweenVars,
  position?: number
) => {
  if (targets.length === 0) return false

  gsap.set(targets, from)

  timeline.to(targets, to, position)

  return true
}

const workOpening = () => {
  const stage = document.querySelector<HTMLElement>('[data-work-stage]')

  if (!stage) return

  const heading = openingTitle(stage.querySelector<HTMLElement>('#work-heading'))
  const letters = heading ? splitHeading(heading) : []
  const lines = openingLines(all('[data-work-stage-summary] p', stage))
  const timeline = gsap.timeline({ paused: true, defaults: { ease: ease.out } })

  openingStep(timeline, letters, { yPercent: 115 }, { yPercent: 0, duration: 0.9, stagger: 0.022 }, 0)
  openingStep(timeline, lines, { yPercent: 105 }, { yPercent: 0, duration: 0.9, stagger: 0.05 }, 0.12)
  // Where CSS opens the heading whole, its count rises with it.
  openingStep(timeline, headingCounts(heading), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.45)
  openingStep(
    timeline,
    all('.mono-kicker, [data-work-stage-actions] > *', stage),
    { autoAlpha: 0, y: 16 },
    { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.05 },
    0.2
  )

  return timeline
}

// Studio pages (MonoStage, the article stage, the series stage) open like home and /about/:
// the title rises letter by letter, the introduction line by line, the label, index, actions,
// and meta follow, and the column marks type in before the last one blinks as the caret. Long
// display titles share one stagger budget, so an article title lands as fast as a short one.
const pageOpening = () => {
  const stage = document.querySelector<HTMLElement>('[data-mono-stage]')

  if (!stage) return

  const title = stage.querySelector<HTMLElement>('[data-mono-stage-title]')
  const splitTitle = openingTitle(title)
  const letters = splitTitle ? splitHeading(splitTitle) : []
  const lines = openingLines(all('[data-mono-stage-copy] > p, [data-post-stage-intro] > p', stage))
  const details = all(
    '[data-mono-stage-lead] > *, [data-mono-stage-kicker], [data-post-stage-crumbs], [data-post-stage-byline], [data-mono-stage-actions] > *, [data-post-stage-actions] > *, [data-mono-stage-meta] > *',
    stage
  )
  const marks = all('[data-mono-stage-dots] > span', stage)
  const timeline = gsap.timeline({ paused: true, defaults: { ease: ease.out } })
  const step = (targets: Element[], from: gsap.TweenVars, to: gsap.TweenVars, position: number) =>
    openingStep(timeline, targets, from, to, position)

  if (title) openedTitles.add(title)

  const letterStagger = Math.min(0.02, 0.5 / Math.max(letters.length, 1))

  step(letters, { yPercent: 115 }, { yPercent: 0, duration: 0.9, stagger: letterStagger }, 0)

  // Where CSS opens the title whole, its count rises with it.
  step(headingCounts(splitTitle), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.45)

  step(lines, { yPercent: 105 }, { yPercent: 0, duration: 0.9, stagger: 0.05 }, 0.1)

  step(details, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.04 }, 0.18)

  const typed = step(marks, { scaleX: 0 }, { scaleX: 1, duration: 0.45, stagger: 0.06, ease: ease.soft }, 0.25)

  if (typed) timeline.call(blinkCaret, [marks], '>')

  return timeline
}

/* ─── The stage becomes a card over the mosaic (desktop) ───────────────────── */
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

      gsap.to(loop, { timeScale: 1, duration: 1.4, delay: 0.25, ease: ease.soft })
    }
  }
}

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
    .to(stage, { scale: 0.62, borderRadius: 28, boxShadow: '0 40px 120px -30px hsl(258 60% 4% / 0.65)' }, 0)
    .to(stage.querySelector('[data-mono-hero-scroll]'), { autoAlpha: 0, duration: 0.15 }, 0)
    .fromTo(
      tiles,
      { scale: 1.15, autoAlpha: 0.3 },
      { scale: 1, autoAlpha: 1, stagger: { each: 0.004, from: 'random' } },
      0
    )
    .fromTo(all('[data-hero-column]:nth-child(odd)', wrap), { yPercent: 8 }, { yPercent: -4 }, 0)
    .fromTo(all('[data-hero-column]:nth-child(even)', wrap), { yPercent: -8 }, { yPercent: 4 }, 0)
}

/* ─── About: the chapters reel scrolls sideways while pinned (desktop) ─────── */
// The rail (the heading panel, then every chapter) moves left by its overflow while the band
// holds the viewport. The counter follows the chapter nearest the reading line, the band
// leans toward that chapter's brand surface, each panel opens from a letterbox as it enters,
// and each cover drifts against the track. Without this the band is a native horizontal
// scroller (about.css).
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

    if (lenis) lenis.scrollTo(top, { immediate: true, force: true })
    else window.scrollTo({ top, behavior: 'instant' })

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

/* ─── Scroll reveals ───────────────────────────────────────────────────────── */
// Each reveal queues one job per element (see `queue`): text splits and curtains in the
// job's first half, the animation and its trigger in the second.
// Each reveal plays once and stays played through the default toggleActions ('play none none
// none'), not `once: true`. A page that loads already scrolled (a reload, back and forward, a
// dev reload) refreshes earlier triggers while creating later ones; `once` triggers kill
// themselves inside that refresh, and ScrollTrigger then reads a trigger that is gone and
// throws ("reading 'end'"). That stopped the engine part-way and left reveals unplayed.
const revealTitles = () => {
  for (const title of all('.mono-title, [data-mono-contact-title]')) {
    if (openedTitles.has(title)) continue

    queue(title, () => {
      const chars = splitHeading(title)
      const counts = headingCounts(title)

      return () => {
        const scrollTrigger = { trigger: title, start: 'top 85%' }

        gsap.from(chars, { yPercent: 115, duration: 1, ease: ease.out, stagger: 0.022, scrollTrigger })

        if (counts.length > 0) gsap.from(counts, { autoAlpha: 0, duration: 0.6, delay: 0.45, scrollTrigger })
      }
    })
  }

  for (const line of all('[data-mono-contact-banner]')) {
    queue(line, () => {
      const words = split(line, 'words')

      return () =>
        gsap.from(words, {
          yPercent: 115,
          duration: 1.1,
          ease: ease.out,
          stagger: 0.05,
          scrollTrigger: { trigger: line, start: 'top 92%' }
        })
    })
  }
}

const scrubStatements = () => {
  for (const statement of all('.mono-statement')) {
    queue(statement, () => {
      const words = split(statement, 'words', false)

      return () =>
        gsap.fromTo(
          words,
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.12,
            scrollTrigger: { trigger: statement, start: 'top 82%', end: 'bottom 48%', scrub: true }
          }
        )
    })
  }
}

// Reveals fade with opacity only, never visibility: content waiting below the fold stays in the
// accessibility tree and in the tab order, and focusing it scrolls it in, which plays its reveal.
const revealGroups = () => {
  for (const group of all('[data-mono-reveal]')) {
    queue(
      group,
      () => () =>
        gsap.from(group.children.length > 1 ? [...group.children] : group, {
          opacity: 0,
          y: 40,
          duration: 1,
          ease: ease.out,
          stagger: 0.08,
          scrollTrigger: { trigger: group, start: 'top 90%' }
        })
    )
  }

  for (const list of all('[data-motion-stagger]')) {
    queue(
      list,
      () => () =>
        gsap.from([...list.children], {
          opacity: 0,
          y: 48,
          duration: 1,
          ease: ease.out,
          stagger: 0.09,
          scrollTrigger: { trigger: list, start: 'top 88%' }
        })
    )
  }

  // Cards rise 100px and fade in, once, as they enter.
  for (const card of all('[data-mono-slide]')) {
    queue(
      card,
      () => () =>
        gsap.from(card, {
          opacity: 0,
          y: 100,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 92%' }
        })
    )
  }

  for (const rule of all('[data-motion-rule]')) {
    queue(
      rule,
      () => () =>
        gsap.from(rule, {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 1.2,
          ease: ease.inOut,
          scrollTrigger: { trigger: rule, start: 'top 92%' }
        })
    )
  }
}

// Work frames: a curtain in the surrounding colour lifts away while the image sharpens from
// a blur and settles from 1.2x, once, a quarter of the way into view. The curtain exists only
// while motion runs, so without it every frame simply shows its image.
const revealFrames = () => {
  for (const frame of all('[data-mono-mask]')) {
    queue(frame, () => {
      const image = frame.querySelector('img')
      const curtain = document.createElement('span')

      curtain.dataset.monoCurtain = ''
      curtain.setAttribute('aria-hidden', 'true')
      frame.append(curtain)
      cleanups.push(() => {
        curtain.remove()
      })

      return () => {
        // A frame in a drifting column (driftColumns) sits higher than its layout box once the
        // column moves, so it lifts its curtain as its layout box enters instead.
        const start = frame.closest('[data-about-drift]') ? 'top bottom' : 'top 75%'
        const timeline = gsap.timeline({ scrollTrigger: { trigger: frame, start } })

        timeline.to(curtain, { yPercent: -102, duration: 1, ease: 'circ.inOut' }, 0)

        if (image) {
          timeline
            .fromTo(
              image,
              { filter: 'blur(12px)' },
              { filter: 'blur(0px)', duration: 1, ease: 'power2.out', clearProps: 'filter' },
              0.1
            )
            .fromTo(image, { scale: 1.2 }, { scale: 1, duration: 1.6, ease: 'power3.out' }, 0)
        }
      }
    })
  }

  // `drift` is the reference's gentler parallax for covers that stay in view while they are
  // stuck (the /projects/ stack): a fixed 1.08x zoom whose 4% margin always covers the ±3% move.
  for (const image of all('[data-motion-parallax]')) {
    const drift = image.dataset.motionParallax === 'drift'
    const trigger = image.parentElement ?? image

    queue(
      trigger,
      () => () =>
        gsap.fromTo(
          image,
          { scale: drift ? 1.08 : 1.18, yPercent: drift ? -3 : -8 },
          {
            scale: drift ? 1.08 : 1.02,
            yPercent: drift ? 3 : 4,
            ease: 'none',
            scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true }
          }
        )
    )
  }
}

// The half circles: a sheet rises over the section before it on a deep arc that flattens as
// it climbs, and can hang into the next section on another that flattens as it leaves. GSAP
// scrubs unitless progress values; CSS turns them into lengths (mono.css, home.css). Both are
// registered as non-inherited (mono.css), so a scrubbed frame restyles the sheet alone rather
// than everything inside it.
const flattenSheets = () => {
  for (const sheet of all('[data-mono-sheet]')) {
    queue(
      sheet,
      () => () =>
        gsap.fromTo(
          sheet,
          { '--mono-arc-progress': 1 },
          {
            '--mono-arc-progress': 0,
            ease: 'none',
            scrollTrigger: { trigger: sheet, start: 'top bottom', end: 'top 20%', scrub: 0.8 }
          }
        )
    )
  }

  // Lower arcs include the article's after-sheet, which continues the sheet without a top arc.
  // They are measured at the sheet's bottom, after everything inside it has been set up.
  for (const sheet of all('[data-mono-sheet-end]')) {
    queue(
      sheet,
      () => () =>
        gsap.fromTo(
          sheet,
          { '--mono-arc-end-progress': 1 },
          {
            '--mono-arc-end-progress': 0,
            ease: 'none',
            scrollTrigger: { trigger: sheet, start: 'bottom bottom', end: 'bottom 25%', scrub: 0.8 }
          }
        ),
      true
    )
  }
}

/* ─── About: studio sections ───────────────────────────────────────────────── */
// The story by year: the beat beside each year rises word by word, once, while the year mark
// rolls its reels into place (rollYearMarks).
const revealYears = () => {
  for (const row of all('[data-about-year]')) {
    const text = row.querySelector<HTMLElement>('[data-about-year-text]')

    if (!text) continue

    queue(row, () => {
      const words = split(text, 'words')

      return () =>
        gsap.from(words, {
          yPercent: 100,
          autoAlpha: 0,
          duration: 0.9,
          ease: ease.out,
          stagger: 0.012,
          delay: 0.12,
          scrollTrigger: { trigger: row, start: 'top 85%' }
        })
    })
  }
}

// The photographs beside the approach drift up by a fifth of their column's height while the
// section crosses the viewport, so they slide past the copy (desktop).
const driftColumns = () => {
  for (const column of all('[data-about-drift]')) {
    const trigger = column.parentElement ?? column

    queue(
      trigger,
      () => () =>
        gsap.fromTo(
          column,
          { yPercent: 0 },
          {
            yPercent: -20,
            ease: 'none',
            scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true }
          }
        )
    )
  }
}

/* ─── Velocity marquee ─────────────────────────────────────────────────────── */
const runMarquees = () => {
  for (const marquee of all('[data-marquee]')) {
    const track = marquee.querySelector<HTMLElement>('[data-marquee-track]')

    if (!track) continue

    queue(marquee, () => () => {
      const loop = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 })
      let direction = 1

      ScrollTrigger.create({
        trigger: marquee,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: self => {
          if (self.direction !== direction) direction = self.direction
          const boost = Math.min(Math.abs(self.getVelocity()) / 220, 6)

          gsap.to(loop, { timeScale: direction * (1 + boost), duration: 0.25, overwrite: true })
          gsap.to(loop, { timeScale: direction, duration: 1.2, delay: 0.25, ease: 'power2.out' })
        }
      })
    })
  }
}

/* ─── Year marks ───────────────────────────────────────────────────────────── */
// The reels of each year mark (atoms/YearMark.astro) wait at zero and roll into place the
// first time the mark is in view. An observer rather than ScrollTrigger, so marks that arrive
// sideways (the pinned chapters rail, native scrollers) roll when they are actually seen.
const rollYearMarks = () => {
  const marks = all('[data-year-mark]')

  if (marks.length === 0) return

  const timers: number[] = []
  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) continue

        const mark = entry.target

        observer.unobserve(mark)
        mark.dataset.yearMark = 'rolling'
        // Back to rest once the roll has settled, so a released hover snaps instead of rewinding.
        timers.push(
          window.setTimeout(() => {
            mark.dataset.yearMark = ''
          }, 2000)
        )
      }
    },
    { threshold: 0.6 }
  )

  for (const mark of marks) {
    mark.dataset.yearMark = 'armed'
    observer.observe(mark)
  }

  cleanups.push(() => {
    observer.disconnect()

    for (const timer of timers) window.clearTimeout(timer)

    for (const mark of marks) mark.dataset.yearMark = ''
  })
}

/* ─── Focus ────────────────────────────────────────────────────────────────── */
// Keyboard focus never lands on unpainted content: it finishes the page opening and any
// entrance still running around the focused control. Scrubbed tweens follow the scroll
// position, so they are left alone.
const finishEntrancesOnFocus = (opening: gsap.core.Timeline | undefined) => {
  const onFocus = (event: FocusEvent) => {
    // Keyboard focus only: finishing an entrance under a pointer press would move the target
    // between mousedown and mouseup, and the click would miss it.
    if (!(event.target instanceof Element) || !event.target.matches(':focus-visible')) return

    if (opening && opening.progress() < 1) opening.progress(1)

    for (
      let element: Element | null = event.target;
      element && element !== document.body;
      element = element.parentElement
    ) {
      for (const tween of gsap.getTweensOf(element)) {
        if (tween.progress() < 1 && !tween.scrollTrigger?.vars.scrub) tween.progress(1)
      }
    }
  }

  document.addEventListener('focusin', onFocus)
  cleanups.push(() => {
    document.removeEventListener('focusin', onFocus)
  })
}

/* ─── Lifecycle ────────────────────────────────────────────────────────────── */
const start = () => {
  // A second page-load for the same document (a dev reload or a repeated event) starts clean.
  if (media) stop()

  const page = document.querySelector<HTMLElement>('[data-motion-page]')?.dataset.motionPage

  if (!page) {
    markReady()

    return
  }

  media = gsap.matchMedia()
  media.add(
    {
      motion: '(prefers-reduced-motion: no-preference)',
      desktop: desktopQuery,
      fine: '(hover: hover) and (pointer: fine)'
    },
    context => {
      const { desktop, fine, motion } = context.conditions ?? {}

      if (!motion) {
        markReady()

        return
      }

      if (fine) startLenis()

      const openings = { about: aboutOpening, home: homeOpening, page: pageOpening, work: workOpening } as const
      // Base's failsafe already showed the stage at rest because the engine came late; hiding
      // it again to replay the opening would flash the page the visitor is reading.
      const late = root.dataset.motion === 'off'
      const opening = openings[page as keyof typeof openings]?.()

      rollYearMarks()
      markReady()
      finishEntrancesOnFocus(opening)

      if (desktop && page === 'home') pinStage()

      if (desktop && page === 'about') {
        pinChapters()
        driftColumns()
      }

      revealTitles()
      scrubStatements()
      revealGroups()
      revealFrames()
      revealYears()
      flattenSheets()
      runMarquees()

      if (document.body.dataset.clientNavigation === undefined && !late) whenLifted(() => opening?.play())
      else opening?.progress(1)

      // The opening is set; the reveals queued above set up in slices from here.
      let cancelled = false

      void runJobs(context, () => cancelled)

      return () => {
        cancelled = true

        jobs = []

        for (const cleanup of cleanups) cleanup()

        for (const instance of splits) instance.revert()

        if (tickerCallback) gsap.ticker.remove(tickerCallback)

        cleanups = []
        openedTitles = new Set()
        splits = []
        tickerCallback = null
        lenis?.destroy()
        lenis = null
      }
    }
  )
}

const stop = () => {
  media?.revert()
  media = null
  ScrollTrigger.getAll().forEach(trigger => {
    trigger.kill()
  })
}

// On the first document, astro:page-load waits for the window `load` event, so the opening
// waited for every image on the page (on a phone, seconds after the page had painted). Where
// the boot script holds the stage (`pending`), start as soon as the fonts are ready instead,
// because line splits need the final font, and let that document's page-load start the engine
// only if it comes first.
let earlyBody: HTMLElement | null = null

const startEarly = () => {
  if (earlyBody !== document.body) return

  earlyBody = null

  start()
}

if (root.dataset.motion === 'pending') {
  earlyBody = document.body

  void Promise.race([
    document.fonts.ready,
    new Promise(resolve => {
      setTimeout(resolve, 1000)
    })
  ]).then(startEarly)
}

// Client navigation stops the engine before each swap, so every later page-load starts it.
document.addEventListener('astro:page-load', () => {
  if (earlyBody === document.body) startEarly()
  else if (!media) start()
})
document.addEventListener('astro:before-swap', stop)
