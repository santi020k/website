import type { ImageMetadata } from 'astro'

/** One card of a stage's fan (components/molecules/StageFan.astro). */
export interface StageCard {
  /** Describes a picture that is content, such as a portrait; such a fan has no links. */
  alt?: string | undefined
  /** Where a pointer goes; the same destination is a named link further down the page. */
  href?: string | undefined
  /** An astro-icon name, for `tile` cards. */
  icon?: string | undefined
  image?: ImageMetadata | undefined
  /** A short name on the card, such as a topic or a version. */
  label?: string | undefined
  /** A second line under the label. */
  note?: string | undefined
  /** A drawing in one path, such as a country's silhouette. */
  outline?: { path: string; viewBox: string } | undefined
  /** Inline custom properties, such as a project's brand color. */
  style?: string | undefined
}

/** Cards beyond this many places from the middle stand outside a phone's screen. */
const PHONE_REACH = 1.5

interface StageCardPlace {
  /** Right of the front card, so its neighbor covers its left edge. */
  after: boolean
  /** Outside a phone's screen, so it is neither shown nor loaded there. */
  far: boolean
  /** The front card, the largest picture in the first screen. */
  front: boolean
  style: string
}

/**
 * Where a card stands: `--at` counts cards from the middle of the fan (negative to the left),
 * `--at-phone` does the same on a phone, where a row that ends on its front card slides along to
 * keep that card in view, and `--away` counts them from the front card, for the stacking and the
 * order they rise in.
 */
export const stageCardPlace = (index: number, count: number, front: 'center' | 'last'): StageCardPlace => {
  const middle = (count - 1) / 2
  const frontIndex = front === 'last' ? count - 1 : Math.floor(middle)
  const at = index - middle
  const atPhone = front === 'last' && count > 2 ? index - frontIndex + 1 : at
  const away = Math.abs(index - frontIndex)

  return {
    after: index > frontIndex,
    far: Math.abs(atPhone) > PHONE_REACH,
    front: away === 0,
    style: `--at: ${at}; --at-phone: ${atPhone}; --away: ${away}; z-index: ${count - away}`
  }
}

/**
 * Orders a ranked list for the fan: the first item takes the middle and the next ones alternate
 * right and left of it, so the best cards stay in view on a phone.
 */
export const fanFromCenter = <T>(ranked: readonly T[]): T[] => {
  const left: T[] = []
  const right: T[] = []

  for (const [index, item] of ranked.entries()) {
    if (index % 2 === 0) left.unshift(item)
    else right.push(item)
  }

  return [...left, ...right]
}
