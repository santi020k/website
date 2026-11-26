/**
 * Which parts of the search list rise in. The list is redrawn on every keystroke, so rows that
 * were already showing are drawn in place and only new ones rise, one after another. After the
 * dialog opens, everything rises, a beat behind the panel. Styles: `[data-site-search-enter]`
 * in SiteSearch.astro (no animation for reduced motion or forced colours).
 */

/** The parts of the list that rise in, each with an identity that survives a redraw. */
export const ENTERING_PARTS = [
  '[data-site-search-group-title]',
  '[data-site-search-suggestion]',
  '[data-site-search-result]',
  '[data-site-search-recovery]'
].join(', ')

/** Between one part and the next. */
export const ENTRANCE_STEP_MS = 40

/** Parts after this many rise together, so a long list doesn't trail. */
export const ENTRANCE_MAX_STEPS = 8

/** After an open, the first part waits this long for the panel to settle. */
export const OPENING_DELAY_MS = 160

export const entranceKey = (part: Element): string | null => {
  if (part.hasAttribute('data-site-search-result')) return `result:${part.getAttribute('href') ?? ''}`

  const suggestion = part.getAttribute('data-site-search-suggestion')

  if (suggestion !== null) return `suggestion:${suggestion}`

  const recovery = part.getAttribute('data-site-search-recovery')

  if (recovery !== null) return `recovery:${recovery}`

  if (part.hasAttribute('data-site-search-group-title')) return `group:${part.textContent.trim()}`

  return null
}

/**
 * The delay for each part, or `null` for a part that was already showing. New parts take
 * consecutive steps after `baseDelay`, capped at {@link ENTRANCE_MAX_STEPS}.
 */
export const planEntrances = (
  keys: readonly (string | null)[],
  shown: ReadonlySet<string>,
  baseDelay = 0
): (number | null)[] => {
  let step = 0

  return keys.map(key => {
    if (key !== null && shown.has(key)) return null

    const delay = baseDelay + Math.min(step, ENTRANCE_MAX_STEPS) * ENTRANCE_STEP_MS

    step += 1

    return delay
  })
}

const keysIn = (results: HTMLElement) =>
  new Set([...results.querySelectorAll(ENTERING_PARTS)].flatMap(part => entranceKey(part) ?? []))

export const createRowEntrances = (now = () => performance.now()) => {
  let shown = new Set<string>()
  let forget = false
  let openedAt = Number.NEGATIVE_INFINITY
  const marked = new WeakSet<Element>()

  return {
    /** The dialog opened: the next draw is all new, and waits for the panel. */
    open() {
      forget = true

      openedAt = now()
    },

    /** Before a draw clears the list: note what was showing. */
    remember(results: HTMLElement) {
      shown = forget ? new Set() : keysIn(results)

      forget = false
    },

    /** After a draw or an append: mark the new parts so they rise in turn. */
    mark(results: HTMLElement) {
      const parts = [...results.querySelectorAll<HTMLElement>(ENTERING_PARTS)].filter(part => !marked.has(part))

      if (parts.length === 0) return

      const baseDelay = Math.max(0, Math.round(OPENING_DELAY_MS - (now() - openedAt)))
      const delays = planEntrances(parts.map(entranceKey), shown, baseDelay)

      parts.forEach((part, index) => {
        marked.add(part)

        const delay = delays[index]

        if (delay === null || delay === undefined) return

        part.setAttribute('data-site-search-enter', '')

        part.style.setProperty('--search-enter-delay', `${delay}ms`)
      })
    }
  }
}
