class ReadingContentsElement extends HTMLElement {
  #observer: MutationObserver | undefined
  #activeLink: HTMLAnchorElement | null = null
  #automaticChapter: HTMLDetailsElement | null = null
  #manualChapters = new WeakSet<HTMLDetailsElement>()

  #revealFocus = (event: FocusEvent) => {
    const control = event.target
    // The mobile companion scrolls inside this element. WebKit can focus a link
    // before the newly opened menu has scrolled to reveal it.
    const scroller = this.closest('[data-companion-ready]') ? this : this.closest('[data-reading-rail]')

    if (!(control instanceof HTMLElement) || !scroller || !control.matches(':focus-visible')) return

    requestAnimationFrame(() => {
      if (document.activeElement !== control) return

      const bounds = control.getBoundingClientRect()
      const viewport = scroller.getBoundingClientRect()

      if (bounds.top < Math.max(0, viewport.top) || bounds.bottom > Math.min(innerHeight, viewport.bottom)) {
        control.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'nearest' })
      }
    })
  }

  #rememberChoice = (event: Event) => {
    const control =
      event.target instanceof Element ? event.target.closest('[data-chapter-summary], a[href^="#"]') : null
    const chapter = control?.closest('[data-chapter-group]')

    // Choosing a chapter link is also a manual choice. Keep it open while the
    // native fragment jump moves focus and the scroll marker catches up.
    if (chapter instanceof HTMLDetailsElement) this.#manualChapters.add(chapter)
  }

  #showChapter = (link: HTMLAnchorElement) => {
    // Embedded navigation lives inside another disclosure. Only chapter details
    // follow the active section; the outer mobile opener stays reader-controlled.
    const parent = link.closest('[data-chapter-group]')
    const chapter = parent instanceof HTMLDetailsElement ? parent : null
    const previous = this.#automaticChapter

    // An expanded mobile index sits above the story. Updating an offscreen
    // chapter must not move the section the reader has just scrolled to.
    const target =
      this.querySelector('[data-contents-embedded]') &&
      this.checkVisibility() &&
      this.getBoundingClientRect().bottom <= 0
        ? document.getElementById(link.getAttribute('href')?.slice(1) ?? '')
        : null

    const targetTop = target?.getBoundingClientRect().top

    if (
      previous &&
      previous !== chapter &&
      !this.#manualChapters.has(previous) &&
      !previous.contains(document.activeElement)
    ) {
      previous.open = false
    }

    if (chapter) chapter.open = true

    this.#automaticChapter = chapter

    if (target && targetTop !== undefined) {
      const shift = target.getBoundingClientRect().top - targetTop

      if (shift) window.scrollBy({ top: shift, behavior: 'instant' })
    }
  }

  #openFragment = () => {
    let fragment = window.location.hash.slice(1)

    try {
      fragment = decodeURIComponent(fragment)
    } catch {
      // A literal percent sign can still identify a heading.
    }

    const link = [...this.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')].find(
      item => item.getAttribute('href') === `#${fragment}`
    )

    if (link) this.#showChapter(link)
  }

  #revealCurrent = () => {
    const link = this.querySelector<HTMLAnchorElement>('a[aria-current="location"]')

    // Anchor rewrites its marker on scroll. Reopen only when the section changes,
    // so a reader can close the current chapter without fighting the scroll-spy.
    if (!link || link === this.#activeLink) return

    this.#activeLink = link

    this.#showChapter(link)
  }

  connectedCallback() {
    this.#observer?.disconnect()

    this.#activeLink = null

    this.#openFragment()

    this.#revealCurrent()

    this.#observer = new MutationObserver(this.#revealCurrent)

    this.#observer.observe(this, { attributeFilter: ['aria-current'], attributes: true, subtree: true })

    this.addEventListener('focusin', this.#revealFocus)
    this.addEventListener('click', this.#rememberChoice)

    window.addEventListener('hashchange', this.#openFragment)
  }

  disconnectedCallback() {
    this.#observer?.disconnect()

    window.removeEventListener('hashchange', this.#openFragment)

    this.removeEventListener('focusin', this.#revealFocus)
    this.removeEventListener('click', this.#rememberChoice)

    this.#activeLink = null

    this.#automaticChapter = null
  }
}

if (!customElements.get('reading-contents')) {
  customElements.define('reading-contents', ReadingContentsElement)
}
