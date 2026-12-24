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
          const reached = chapters.filter(chapter => video.currentTime + 0.25 >= Number(chapter.dataset.filmSeek))
          const current = reached.at(-1)

          for (const chapter of chapters) chapter.toggleAttribute('data-active', chapter === current)
        },
        { signal }
      )
    }

    dialog.addEventListener('close', pause, { signal })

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

  // The showreel's silent loop loads the first time the frame is in view on a wide screen with
  // motion allowed and no data saver, then plays only while it is on screen, the tab is visible,
  // and the full film is closed. Everywhere else the poster under it stays still.
  #watchLoop(loop: HTMLVideoElement, dialog: HTMLDialogElement, signal: AbortSignal) {
    const allowed = window.matchMedia('(min-width: 48rem) and (prefers-reduced-motion: no-preference)')
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } }
    let visible = false

    const sync = () => {
      if (
        !visible ||
        !allowed.matches ||
        connection?.saveData ||
        dialog.open ||
        document.visibilityState !== 'visible'
      ) {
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

    loop.addEventListener(
      'playing',
      () => {
        loop.dataset.playing = ''
      },
      { signal }
    )

    allowed.addEventListener('change', sync, { signal })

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
