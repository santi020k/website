/**
 * What a stage title needs to fill its measure: the characters on its longest line, so each line
 * stays whole beside the introduction, and those in its longest word, so a long Spanish word
 * never leaves the stage. styles/components/mono-page.css turns both into a font size.
 */
interface StageTitleOptions {
  /** How many lines a title longer than `ONE_LINE` breaks into by itself. */
  rows?: number
  /** A second line, set in soft ink under the title. */
  subtitle?: string | undefined
}

interface StageTitleMeasure {
  isOneLine: boolean
  longestLine: number
  longestWord: number
}

/** Titles up to this many characters stand on one line, at the largest size. */
const ONE_LINE = 18
const SHORTEST_WORD = 4
const BREAK = '\u200B'

const graphemes = new Intl.Segmenter('und', { granularity: 'grapheme' })
const lengthOf = (text: string) => Array.from(graphemes.segment(text)).length

/**
 * The runs of a title that may each start a line. A split title keeps every word whole, so only a
 * word too long for a phone breaks, after its slash: `@santi020k/` then `eslint-config-basic`.
 */
export const splitStageTitle = (title: string): string[] =>
  title.replaceAll(/\S{21,}/gu, word => word.replaceAll(/\/(?=\S)/gu, `/${BREAK}`)).split(BREAK)

export const measureStageTitle = (title: string, { rows = 2, subtitle }: StageTitleOptions = {}): StageTitleMeasure => {
  const lines = [title.trim(), subtitle?.trim() ?? '']
  const [titleLength = 0, subtitleLength = 0] = lines.map(lengthOf)
  const breaks = subtitle === undefined && titleLength > ONE_LINE

  return {
    isOneLine: subtitle === undefined && !breaks,
    // Lines never break evenly: each keeps room for part of the next word, and more of it when
    // there are more breaks to land.
    longestLine: Math.max(breaks ? titleLength / rows + rows * (rows - 1) : titleLength, subtitleLength),
    longestWord: Math.max(
      ...lines
        .flatMap(splitStageTitle)
        .flatMap(run => run.split(/\s+/u))
        .map(lengthOf),
      SHORTEST_WORD
    )
  }
}
