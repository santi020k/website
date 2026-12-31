/**
 * The film's flight between its frame on the home page and its place in the dialog. Opening lifts
 * the film out of the frame while the night fades in behind it; closing flies it back and lets the
 * frame take over. The dialog stays modal until the film lands, because browsers without `overlay`
 * transitions (Safari, Firefox) drop a closed dialog from the top layer at once.
 */
import { prefersReducedMotion } from '@/utils/motion-preference'

interface Box {
  left: number
  top: number
  width: number
  height: number
}

interface Pose {
  transform: string
  /** Set only when the frame and the film have different shapes, so matching ones skip the clip. */
  clipPath?: string
}

const OPEN_MS = 680
const CLOSE_MS = 520
// A soft start hides the frames the browser spends opening the dialog and loading the film.
const FLIGHT_EASE = 'cubic-bezier(0.45, 0, 0.1, 1)'

/** Lays the film over its frame: centers match, the film covers the frame, and any excess is cropped. */
export const poseOver = (frame: Box, film: Box, radius = 0): Pose => {
  const scale = Math.max(frame.width / film.width, frame.height / film.height)
  const x = frame.left + frame.width / 2 - (film.left + film.width / 2)
  const y = frame.top + frame.height / 2 - (film.top + film.height / 2)
  const cropX = (film.width - frame.width / scale) / 2
  const cropY = (film.height - frame.height / scale) / 2
  const transform = `translate(${x}px, ${y}px) scale(${scale})`

  if (cropX <= 1 && cropY <= 1) return { transform }

  return { transform, clipPath: `inset(${cropY}px ${cropX}px round ${radius / scale}px)` }
}

const isOnScreen = (box: Box) =>
  box.width > 0 && box.height > 0 && box.top < window.innerHeight && box.top + box.height > 0

const cornerOf = (screen: HTMLElement) => Number.parseFloat(getComputedStyle(screen).borderTopLeftRadius) || 0

const uncropped = (screen: HTMLElement) => `inset(0px 0px round ${cornerOf(screen)}px)`

/** Where the film leaves from and returns to. A frame that is out of view gets a small rise instead. */
const restingPose = (frame: HTMLElement, screen: HTMLElement): Pose => {
  const from = frame.getBoundingClientRect()
  const film = screen.getBoundingClientRect()

  return isOnScreen(from) && film.width > 0
    ? poseOver(from, film, cornerOf(screen))
    : { transform: 'translate(0, 1.5rem) scale(0.97)' }
}

export class FilmFlight {
  #frame: HTMLElement
  #screen: HTMLElement
  #scrim: HTMLElement
  #animations: Animation[] = []

  constructor(frame: HTMLElement, screen: HTMLElement, scrim: HTMLElement) {
    this.#frame = frame
    this.#screen = screen
    this.#scrim = scrim
  }

  static get allowed() {
    return typeof Element.prototype.animate === 'function' && !prefersReducedMotion()
  }

  /** Settles once the film is in place, or as soon as a close interrupts it. */
  async open() {
    this.cancel()

    const pose = restingPose(this.#frame, this.#screen)
    const flight = { duration: OPEN_MS, easing: FLIGHT_EASE }

    this.#play(this.#scrim, { opacity: [0, 1] }, { duration: OPEN_MS * 0.6, easing: 'ease-out' })

    this.#play(this.#screen, { transform: [pose.transform, 'none'] }, flight)

    this.#play(this.#screen, { opacity: [0, 1] }, { duration: 200, easing: 'ease-out' })

    if (pose.clipPath) this.#play(this.#screen, { clipPath: [pose.clipPath, uncropped(this.#screen)] }, flight)

    await this.#settled()
  }

  /** Settles once the film is back in its frame. It can start halfway through the opening. */
  async close() {
    const { transform, opacity, clipPath } = getComputedStyle(this.#screen)
    const night = getComputedStyle(this.#scrim).opacity

    // Measure the film at rest. Nothing paints between this and the first frame of the return.
    this.cancel()

    const pose = restingPose(this.#frame, this.#screen)
    const flight: KeyframeAnimationOptions = { duration: CLOSE_MS, easing: FLIGHT_EASE, fill: 'both' }
    const landing = CLOSE_MS * 0.7

    this.#play(this.#screen, { transform: [transform, pose.transform] }, flight)

    this.#play(
      this.#screen,
      { opacity: [opacity, '0'] },
      { delay: landing, duration: CLOSE_MS - landing, easing: 'ease-in', fill: 'both' }
    )

    this.#play(
      this.#scrim,
      { opacity: [night, '0'] },
      { duration: CLOSE_MS * 0.85, easing: 'ease-in-out', fill: 'both' }
    )

    if (pose.clipPath) {
      const from = clipPath === 'none' ? uncropped(this.#screen) : clipPath

      this.#play(this.#screen, { clipPath: [from, pose.clipPath] }, flight)
    }

    await this.#settled()
  }

  cancel() {
    for (const animation of this.#animations) animation.cancel()

    this.#animations = []
  }

  async #settled() {
    await Promise.allSettled(this.#animations.map(animation => animation.finished))
  }

  #play(element: HTMLElement, keyframes: PropertyIndexedKeyframes, options: KeyframeAnimationOptions) {
    this.#animations.push(element.animate(keyframes, options))
  }
}
