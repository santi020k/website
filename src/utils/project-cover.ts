export type ProjectCoverUsage = 'background' | 'hero' | 'portrait' | 'thumbnail'

interface ProjectCoverVariants<TImage> {
  background?: TImage
  horizontal?: TImage
  src: TImage
  vertical?: TImage
}

export const getProjectCoverForUsage = <TImage>(
  cover: ProjectCoverVariants<TImage> | undefined,
  usage: ProjectCoverUsage
): TImage | undefined => {
  if (!cover) return undefined

  if (usage === 'background') return cover.background ?? cover.horizontal ?? cover.src

  if (usage === 'hero') return cover.horizontal ?? cover.src

  if (usage === 'portrait') return cover.vertical ?? cover.src

  return cover.src
}

interface ProjectIdentityArtwork<TImage extends { height: number; width: number }> {
  logo?: TImage | undefined
  mark?: TImage | undefined
}

/**
 * The project's small square identity, used beside its name: a square `mark` (an app-icon tile
 * drawn for the covers) when there is one, otherwise the `logo`.
 */
export const getProjectIdentityMark = <TImage extends { height: number; width: number }>(
  artwork: ProjectIdentityArtwork<TImage> | undefined
): TImage | undefined => {
  const { logo, mark } = artwork ?? {}

  return mark && mark.width === mark.height ? mark : logo
}
