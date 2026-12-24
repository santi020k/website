import type { CollectionEntry } from 'astro:content'

import type { ProjectPurpose } from '@/data/project-purposes'

type ProjectSectionData = Pick<CollectionEntry<'project'>['data'], 'kind' | 'purpose' | 'status'>

/** The part of the site that lists a project: a chapter of /projects/, its archive, /work/, or the community. */
export type ProjectSection = ProjectPurpose | 'archive' | 'community' | 'work'

export const getProjectSection = ({ kind, purpose, status }: ProjectSectionData): ProjectSection => {
  if (kind !== 'project') return kind

  // The content schema requires a purpose on every independent project.
  return status === 'archived' ? 'archive' : (purpose ?? 'experiments')
}

/** Where each section is listed, and the messages that introduce more of it under a case study. */
export const projectSections = {
  'developer-tools': {
    browse: 'collection.browseDeveloperTools',
    heading: 'collection.moreDeveloperTools',
    intro: 'collection.sharedFoundationsAndPracticalToolsFor',
    path: '/projects/#developer-tools'
  },
  'personal-tools': {
    browse: 'collection.browsePersonalTools',
    heading: 'collection.morePersonalTools',
    intro: 'collection.personalToolsDescription',
    path: '/projects/#personal-tools'
  },
  apps: {
    browse: 'collection.browseApps',
    heading: 'collection.moreApps',
    intro: 'collection.productsForEverydayLifeCreativeWork',
    path: '/projects/#apps'
  },
  experiments: {
    browse: 'collection.browseExperiments',
    heading: 'collection.moreExperiments',
    intro: 'collection.earlyProjectsWhereITestAn',
    path: '/projects/#experiments'
  },
  archive: {
    browse: 'collection.browseArchive',
    heading: 'collection.moreFromTheArchive',
    intro: 'collection.otherRetiredProjects',
    path: '/projects/#archive'
  },
  community: {
    browse: 'portfolio.browseCommunity',
    heading: 'collection.moreCommunityWork',
    intro: undefined,
    path: '/portfolio/#community'
  },
  work: {
    browse: 'collection.browseAllWork',
    heading: 'collection.moreProfessionalWork',
    intro: 'collection.otherTeamsAndProducts',
    path: '/work/'
  }
} as const satisfies Record<ProjectSection, Record<string, string | undefined>>
