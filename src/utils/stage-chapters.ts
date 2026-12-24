/** The part of a Markdown heading the stage reads. */
interface StageHeading {
  readonly depth: number
  readonly slug: string
  readonly text: string
}

// Case studies open with an outcomes summary and often tell the results again later in the story
// ("Outcomes" and "Key outcomes", "Logros" and "Resultados"). Heading ids are English in both locales.
const outcomesSlug = /(?:^|-)(?:outcomes?|results)(?:-|$)/u

/**
 * The first chapters of a case study, one for each column mark of its stage. The stage names the
 * outcomes once, so a later chapter about them leaves its place to the next one.
 */
export const getStageChapters = <Heading extends StageHeading>(
  headings: readonly Heading[],
  { limit = 4, skip = [] }: { limit?: number; skip?: readonly string[] } = {}
): Heading[] => {
  const chapters = headings.filter(({ depth, slug }) => depth === 3 && !skip.includes(slug))
  const outcomes = chapters.find(({ slug }) => outcomesSlug.test(slug))

  return chapters.filter(chapter => chapter === outcomes || !outcomesSlug.test(chapter.slug)).slice(0, limit)
}
