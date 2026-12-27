import { isMotionPaused, onMotionToggle } from '@/utils/motion-preference'

import { FilmFlight } from './home-film-flight'

interface FlightParts {
  dialog: HTMLDialogElement
  opener: HTMLButtonElement
  video: HTMLVideoElement
  pause: () => void
  signal: AbortSignal
}

const usedPointer = (event: Event) => event instanceof MouseEvent && event.detail > 0

// Safari marks every scripted focus as a keyboard one, which lights the control up after a click.
const focusQuietly = (element: HTMLElement) => {
  element.blur()

  element.focus({ focusVisible: false, preventScroll: true })
}

// Measure once on entry, before playback. A resize should never restart the loop or fetch a second file.
const previewSource = (loop: HTMLVideoElement) => {
  const { src, largeSrc, av1Src } = loop.dataset

  if (loop.clientWidth * window.devicePixelRatio <= 1920) return src
  if (av1Src && loop.canPlayType('video/mp4; codecs="av01.0.12M.08"')) return av1Src

  return largeSrc ?? src
}

class HomeProductFilm extends HTMLElement {
  #events: AbortController | undefined
  #binding: MutationObserver | undefined
  #video: HTMLVideoElement | null = null

  connectedCallback() {
    this.#events?.abort()

    this.#binding?.disconnect()

    this.#events = new AbortController()

    const { signal } = this.#events
    const opener = this.querySelector<HTMLButtonElement>('[data-film-open]')
    const fallback = this.querySelector<HTMLElement>('[data-film-fallback]')
    const dialog = this.querySelector<HTMLDialogElement>('[data-film-dialog]')
    const video = this.querySelector<HTMLVideoElement>('[data-film-video]')
    const error = this.querySelector<HTMLElement>('[data-film-error]')
    const retry = this.querySelector<HTMLButtonElement>('[data-film-retry]')
    const tracks = this.querySelector<HTMLTemplateElement>('[data-film-tracks]')

    if (!opener || !fallback || !dialog || !video || !error || !retry || !tracks) return

    this.#video = video

    let playbackRequest = 0

    const showError = () => {
      error.textContent = this.dataset.errorLabel ?? ''

      retry.hidden = false
    }

    const load = (source: string) => {
      error.textContent = this.dataset.loadingLabel ?? ''

      retry.hidden = true

      video.replaceChildren(document.importNode(tracks.content, true))

      video.src = source

      video.load()
    }

    const play = () => {
      const request = ++playbackRequest

      // A direct user request starts playback; native controls remain available if blocked.
      void video.play().catch(() => {
        if (!signal.aborted && this.isConnected && request === playbackRequest && video.error) showError()
      })
    }

    const pause = () => {
      playbackRequest += 1

      video.pause()
    }

    const enable = () => {
      if (opener.dataset.uiBound !== 'true') return

      opener.hidden = false

      fallback.hidden = true

      this.#binding?.disconnect()
    }

    this.#binding = new MutationObserver(enable)

    this.#binding.observe(opener, { attributes: true, attributeFilter: ['data-ui-bound'] })

    enable()

    opener.addEventListener(
      'click',
      () => {
        const portrait = window.matchMedia('(max-width: 639px)').matches
        const source = portrait ? video.dataset.portraitSrc : video.dataset.src
        const poster = portrait ? video.dataset.portraitPoster : video.dataset.poster
        const fileLink = this.querySelector<HTMLAnchorElement>('[data-film-file]')

        if (!source) return

        video.dataset.format = portrait ? 'portrait' : 'landscape'

        if (poster) video.poster = poster

        if (video.getAttribute('src') !== source || video.error) load(source)

        if (fileLink) fileLink.href = source

        this.#showArtwork()

        if (video.ended) video.currentTime = 0

        play()
      },
      { capture: true, signal }
    )

    retry.addEventListener(
      'click',
      () => {
        const source = video.getAttribute('src')

        if (!source) return

        load(source)

        video.focus({ preventScroll: true })

        play()
      },
      { signal }
    )

    video.addEventListener(
      'loadedmetadata',
      () => {
        error.textContent = ''

        retry.hidden = true
      },
      { signal }
    )

    video.addEventListener('error', showError, { signal })

    // Chapters jump to where each part of the film starts, and the part playing is marked.
    const chapters = [...this.querySelectorAll<HTMLButtonElement>('[data-film-seek]')]

    for (const chapter of chapters) {
      chapter.addEventListener(
        'click',
        () => {
          const at = Number(chapter.dataset.filmSeek)

          if (!Number.isFinite(at)) return

          video.currentTime = at

          play()
        },
        { signal }
      )
    }

    if (chapters.length > 0) {
      video.addEventListener(
        'timeupdate',
        () => {
          const starts = chapters.map(chapter => Number(chapter.dataset.filmSeek))
          const current = starts.filter(start => video.currentTime + 0.25 >= start).length - 1

          for (const [index, chapter] of chapters.entries()) {
            const start = starts[index] ?? 0
            const length = (starts[index + 1] ?? video.duration) - start
            const played = length > 0 ? (video.currentTime - start) / length : 0

            chapter.toggleAttribute('data-active', index === current)

            chapter.style.setProperty('--film-played', String(Math.min(1, Math.max(0, played))))
          }
        },
        { signal }
      )
    }

    dialog.addEventListener('close', pause, { signal })

    this.#bindFlight({ dialog, opener, video, pause, signal })

    document.addEventListener('astro:before-swap', pause, { signal })

    window.addEventListener('pagehide', pause, { signal })

    const loop = this.querySelector<HTMLVideoElement>('[data-film-loop]')

    if (loop) {
      opener.addEventListener(
        'click',
        () => {
          loop.pause()
        },
        { signal }
      )
      this.#watchLoop(loop, dialog, signal)
    }
  }

  // The film flies with the artwork of its frame, which is already decoded, until its own poster or
  // first frame paints over it.
  #showArtwork() {
    const artwork = this.querySelector<HTMLImageElement>('[data-film-artwork] img')
    const screen = this.querySelector<HTMLElement>('[data-film-screen]')

    if (artwork?.currentSrc && screen) screen.style.backgroundImage = `url("${artwork.currentSrc}")`
  }

  // Lumen opens and closes the dialog at once. With motion allowed, the film flies out of its frame
  // on the way in, and every way out (the button, Escape, the night around the film) flies it back
  // before the dialog closes. A second Escape is not cancelable, so it always closes at once.
  #bindFlight({ dialog, opener, video, pause, signal }: FlightParts) {
    const frame = this.querySelector<HTMLElement>('[data-film-artwork]')
    const screen = this.querySelector<HTMLElement>('[data-film-screen]')
    const scrim = this.querySelector<HTMLElement>('[data-film-scrim]')

    if (!frame || !screen || !scrim) return

    const flight = new FilmFlight(frame, screen, scrim)
    let openedByPointer = false
    let pressedNight = false

    // The native controls stay out of the way while the film moves.
    const enter = async () => {
      video.controls = false

      if (openedByPointer && document.activeElement instanceof HTMLElement) focusQuietly(document.activeElement)

      await flight.open()

      if (!dialog.hasAttribute('data-film-closing')) video.controls = true
    }

    const leave = async (byPointer: boolean) => {
      if (dialog.hasAttribute('data-film-closing')) return

      pause()

      dialog.setAttribute('data-film-closing', '')

      video.controls = false

      await flight.close()

      if (dialog.open) dialog.close()

      if (byPointer) focusQuietly(opener)
    }

    const intercept = (event: Event) => {
      if (!event.cancelable || !FilmFlight.allowed) return

      event.preventDefault()

      void leave(usedPointer(event))
    }

    opener.addEventListener(
      'click',
      event => {
        openedByPointer = usedPointer(event)
      },
      { capture: true, signal }
    )

    // The attribute changes inside showModal(), so this runs before the dialog's first paint.
    const opening = new MutationObserver(() => {
      if (dialog.open && FilmFlight.allowed) void enter()
    })

    opening.observe(dialog, { attributes: true, attributeFilter: ['open'] })

    dialog.addEventListener(
      'cancel',
      event => {
        if (event.target === dialog) intercept(event)
      },
      { signal }
    )

    dialog.querySelector('[data-ui-dialog-close]')?.addEventListener('click', intercept, { capture: true, signal })

    dialog.addEventListener(
      'pointerdown',
      event => {
        pressedNight = event.target === dialog
      },
      { signal }
    )

    dialog.addEventListener(
      'click',
      event => {
        if (!pressedNight || event.target !== dialog) return

        if (FilmFlight.allowed) void leave(true)
        else dialog.close()
      },
      { signal }
    )

    dialog.addEventListener(
      'close',
      () => {
        flight.cancel()

        dialog.removeAttribute('data-film-closing')

        video.controls = true
      },
      { signal }
    )

    signal.addEventListener('abort', () => {
      opening.disconnect()

      flight.cancel()
    })
  }

  // The showreel's silent loop loads the first time the frame is in view on a wide screen with
  // motion allowed and no data saver, then plays only while it is on screen, the tab is visible,
  // and the full film is closed. Everywhere else the poster under it stays still. Wherever the loop
  // may play, a labeled button pauses it (WCAG 2.2.2), and a visitor's pause outlasts the full film.
  #watchLoop(loop: HTMLVideoElement, dialog: HTMLDialogElement, signal: AbortSignal) {
    const allowed = window.matchMedia('(min-width: 48rem) and (prefers-reduced-motion: no-preference)')
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } }
    const toggle = this.querySelector<HTMLButtonElement>('[data-film-loop-toggle]')
    let visible = false
    let pausedByUser = toggle?.hasAttribute('data-paused') ?? false

    const canPlay = () => allowed.matches && !isMotionPaused() && !connection?.saveData

    const sync = () => {
      const eligible = canPlay()

      if (toggle) toggle.hidden = !eligible || !loop.hasAttribute('data-playing')

      if (!visible || !eligible || pausedByUser || dialog.open || document.visibilityState !== 'visible') {
        loop.pause()

        return
      }

      if (!loop.hasAttribute('src')) {
        const source = previewSource(loop)

        if (!source) return

        loop.src = source
      }

      void loop.play().catch(() => {
        // Autoplay can be refused (low-power mode, browser policy); the poster stays in place.
      })
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false

        sync()
      },
      { threshold: 0.15 }
    )

    observer.observe(loop)

    toggle?.addEventListener(
      'click',
      () => {
        pausedByUser = !pausedByUser

        toggle.toggleAttribute('data-paused', pausedByUser)

        toggle.setAttribute('aria-label', (pausedByUser ? toggle.dataset.playLabel : toggle.dataset.pauseLabel) ?? '')

        sync()
      },
      { signal }
    )

    sync()

    loop.addEventListener(
      'playing',
      () => {
        loop.dataset.playing = ''

        if (toggle) toggle.hidden = !canPlay()
      },
      { signal }
    )

    allowed.addEventListener('change', sync, { signal })

    onMotionToggle(sync, { signal })

    dialog.addEventListener('close', sync, { signal })

    document.addEventListener('visibilitychange', sync, { signal })

    signal.addEventListener('abort', () => {
      observer.disconnect()

      loop.pause()
    })
  }

  disconnectedCallback() {
    this.#video?.pause()

    this.#events?.abort()

    this.#binding?.disconnect()
  }
}

if (!customElements.get('home-product-film')) customElements.define('home-product-film', HomeProductFilm)
