/**
 * GSAP's ScrollTrigger, set up once for the three scripts that scrub with the page: the home
 * stage, the /about/ chapter rail and the /work/ career replay. Import `gsap` and
 * `ScrollTrigger` from here rather than from the package.
 *
 * A refresh measures from the top of the page, then puts the reader back. With smooth scrolling
 * WebKit animates the trip to the top and never cancels it, so Back or a resize would lose the
 * reader's place. GSAP can turn smooth scrolling off itself, but it reads the style only once,
 * while Base.astro still holds `data-instant-scroll`, and so never sees it. Hold it here instead,
 * for the length of each refresh, which is a single synchronous call.
 */
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let inlineBehavior: string | undefined

ScrollTrigger.addEventListener('refreshInit', () => {
  const { style } = document.documentElement

  inlineBehavior ??= style.scrollBehavior
  style.scrollBehavior = 'auto'
})

ScrollTrigger.addEventListener('refresh', () => {
  document.documentElement.style.scrollBehavior = inlineBehavior ?? ''
  inlineBehavior = undefined
})

export { gsap, ScrollTrigger }
