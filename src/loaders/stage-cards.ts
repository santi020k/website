import type { CollectionEntry } from 'astro:content'
import { getProjectDetailCover } from '@/data/project-detail-cover'
import { getSignedScene, projectIllustrations } from '@/data/project-illustrations'
import type { Locale } from '@/i18n'
import { localizePath } from '@/i18n'
import { getPortfolioPath, getPostPath } from '@/utils/links'
import type { StageCard } from '@/utils/stage-fan'

/** How many cards a stage's fan holds: an odd number, so one of them stands in the middle. */
const FAN_SIZE = 5

type Post = CollectionEntry<'post'>
type Project = CollectionEntry<'project'>

/** The covers of the first posts that have one, in the order given. */
export const postStageCards = (posts: readonly Post[], locale: Locale, size = FAN_SIZE): StageCard[] =>
  posts
    .flatMap(({ data, id }) =>
      data.coverImage ? [{ href: localizePath(getPostPath(id), locale), image: data.coverImage.src }] : []
    )
    .slice(0, size)

/** The first projects with a website or app that opens on a wide screen, in their own colors. */
export const windowStageCards = (projects: readonly Project[], locale: Locale, size = FAN_SIZE): StageCard[] =>
  projects
    .flatMap(project => {
      const cover = getProjectDetailCover(project)

      return cover?.layout === 'responsive' || cover?.layout === 'desktop'
        ? [
            {
              href: localizePath(getPortfolioPath(project.id), locale),
              image: cover.primary.src,
              style: `--card-surface: ${project.data.brand.surface}`
            }
          ]
        : []
    })
    .slice(0, size)

/** One picture per project: its product or illustration, or its brand cover when it has neither. */
export const projectStageCards = (projects: readonly Project[], locale: Locale, size = FAN_SIZE): StageCard[] =>
  projects
    .flatMap(project => {
      const cover = getProjectDetailCover(project)
      const brandCover = project.data.coverImage?.horizontal ?? project.data.coverImage?.src
      const image = cover && cover.layout !== 'mobile' ? cover.primary.src : brandCover

      return image ? [{ href: localizePath(getPortfolioPath(project.id), locale), image }] : []
    })
    .slice(0, size)

/** The projects that have a miniature scene, each signed with its logo and cropped tall around its subject. */
export const posterStageCards = (projects: readonly Project[], locale: Locale): StageCard[] =>
  projects.flatMap(({ id }) => {
    const scene = projectIllustrations.get(id)

    return scene
      ? [
          {
            href: localizePath(getPortfolioPath(id), locale),
            image: getSignedScene(id) ?? scene.src,
            style: `--card-focus: ${scene.focus ?? 50}%`
          }
        ]
      : []
  })
