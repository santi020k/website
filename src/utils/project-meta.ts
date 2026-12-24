type ProjectType = 'community' | 'project' | 'work' | undefined

export type ProjectStatus = 'Active' | 'Completed' | 'Draft' | 'Prototype'

type ProjectStage = 'prototype' | undefined

// Content dates are UTC calendar dates, so local getters would shift them in negative offsets.
export const getMonthDifference = (startDate: Date, endDate: Date): number => {
  const years = endDate.getUTCFullYear() - startDate.getUTCFullYear()
  const months = endDate.getUTCMonth() - startDate.getUTCMonth()
  const totalMonths = years * 12 + months

  return Math.max(1, totalMonths + (endDate.getUTCDate() >= startDate.getUTCDate() ? 1 : 0))
}

const key = (type: ProjectType): 'community' | 'project' | 'work' => type ?? 'work'

const PROJECT_TYPE_META = {
  community: {
    typeLabel: 'Community work',
    notesLabel: 'Community story',
    notesDescription: 'A closer look at the events, mentorship, and organizing work behind this developer community.',
    stageActive: 'Active community',
    stageCompleted: 'Past community work'
  },
  project: {
    typeLabel: 'Personal project',
    notesLabel: 'Project notes',
    notesDescription:
      'A closer look at the design decisions, technical choices, and problems this project was built to solve.',
    stageActive: 'Active project',
    stageCompleted: 'Completed project'
  },
  work: {
    typeLabel: 'Professional work',
    notesLabel: 'Work notes',
    notesDescription:
      'A closer look at the delivery decisions, technical tradeoffs, and product constraints behind this work.',
    stageActive: 'Active work',
    stageCompleted: 'Completed work'
  }
} as const

export const getProjectTypeLabel = (type: ProjectType): string => PROJECT_TYPE_META[key(type)].typeLabel

export const getProjectStatusLabel = (draft: boolean, endingDate?: Date, stage?: ProjectStage): ProjectStatus => {
  if (draft) return 'Draft'
  if (endingDate) return 'Completed'

  return stage === 'prototype' ? 'Prototype' : 'Active'
}

export const getProjectStageLabel = (
  type: ProjectType,
  endingDate?: Date,
  draft = false,
  status?: 'active' | 'archived',
  stage?: ProjectStage
): string => {
  const meta = PROJECT_TYPE_META[key(type)]

  if (draft) return `Draft ${meta.typeLabel.toLowerCase()}`
  if (status === 'archived') return 'Archived'
  if (endingDate) return meta.stageCompleted

  return stage === 'prototype' ? 'Prototype' : meta.stageActive
}

export const getProjectNotesLabel = (type: ProjectType): string => PROJECT_TYPE_META[key(type)].notesLabel

export const getProjectNotesDescription = (type: ProjectType): string => PROJECT_TYPE_META[key(type)].notesDescription

export const getProjectDateRangeLabel = (startingDate: Date, endingDate?: Date): string => {
  const startYear = startingDate.getUTCFullYear()
  const endYear = endingDate?.getUTCFullYear()

  if (!endYear || startYear === endYear) return String(startYear)

  return `${startYear} - ${endYear}`
}
