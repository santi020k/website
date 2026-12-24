import { describe, expect, test } from 'vitest'

import { collectionTranslator } from '@/i18n/collection-copy'

import {
  getMonthDifference,
  getProjectDateRangeLabel,
  getProjectNotesLabel,
  getProjectStageLabel,
  getProjectStatusLabel,
  getProjectTypeLabel
} from '../project-meta'
import { getProjectSection, projectSections } from '../project-section'

// ─── getProjectTypeLabel ──────────────────────────────────────────────────────

describe('getProjectTypeLabel', () => {
  test('returns "Personal project" for independent projects', () => {
    expect(getProjectTypeLabel('project')).toBe('Personal project')
  })

  test('returns "Professional work" for work', () => {
    expect(getProjectTypeLabel('work')).toBe('Professional work')
  })

  test('returns "Community work" for community type', () => {
    expect(getProjectTypeLabel('community')).toBe('Community work')
  })

  test('returns "Professional work" for undefined type', () => {
    expect(getProjectTypeLabel(undefined)).toBe('Professional work')
  })
})

// ─── getProjectStageLabel ─────────────────────────────────────────────────────

describe('getProjectStageLabel', () => {
  test('returns a draft label before active or completed state', () => {
    expect(getProjectStageLabel('project', undefined, true)).toBe('Draft personal project')
  })

  test('returns "Completed project" for a project with end date', () => {
    expect(getProjectStageLabel('project', new Date())).toBe('Completed project')
  })

  test('returns "Active project" for a project without end date', () => {
    expect(getProjectStageLabel('project')).toBe('Active project')
  })

  test('keeps archived projects out of the active stage even without an end date', () => {
    expect(getProjectStageLabel('project', undefined, false, 'archived')).toBe('Archived')
    expect(getProjectStageLabel('project', new Date(), false, 'archived')).toBe('Archived')
  })

  test('labels an ongoing prototype until it is archived or completed', () => {
    expect(getProjectStageLabel('project', undefined, false, 'active', 'prototype')).toBe('Prototype')
    expect(getProjectStageLabel('project', undefined, false, 'archived', 'prototype')).toBe('Archived')
    expect(getProjectStageLabel('project', new Date(), false, 'active', 'prototype')).toBe('Completed project')
    expect(getProjectStageLabel('project', undefined, true, 'active', 'prototype')).toBe('Draft personal project')
  })

  test('returns "Completed work" for work with end date', () => {
    expect(getProjectStageLabel('work', new Date())).toBe('Completed work')
  })

  test('returns "Active work" for work without end date', () => {
    expect(getProjectStageLabel('work')).toBe('Active work')
  })

  test('returns "Active community" for ongoing community work', () => {
    expect(getProjectStageLabel('community')).toBe('Active community')
  })

  test('returns "Active work" for undefined without end date', () => {
    expect(getProjectStageLabel(undefined)).toBe('Active work')
  })
})

describe('getProjectStatusLabel', () => {
  test('returns Draft for draft projects regardless of their timeline', () => {
    expect(getProjectStatusLabel(true)).toBe('Draft')
    expect(getProjectStatusLabel(true, new Date())).toBe('Draft')
  })

  test('returns Active or Completed for published projects', () => {
    expect(getProjectStatusLabel(false)).toBe('Active')
    expect(getProjectStatusLabel(false, new Date())).toBe('Completed')
  })

  test('returns Prototype only while the project is ongoing', () => {
    expect(getProjectStatusLabel(false, undefined, 'prototype')).toBe('Prototype')
    expect(getProjectStatusLabel(false, new Date(), 'prototype')).toBe('Completed')
    expect(getProjectStatusLabel(true, undefined, 'prototype')).toBe('Draft')
  })
})

// ─── getProjectNotesLabel ─────────────────────────────────────────────────────

describe('getProjectNotesLabel', () => {
  test('returns "Project notes" for personal', () => {
    expect(getProjectNotesLabel('project')).toBe('Project notes')
  })

  test('returns "Work notes" for professional', () => {
    expect(getProjectNotesLabel('work')).toBe('Work notes')
  })

  test('returns "Work notes" for undefined', () => {
    expect(getProjectNotesLabel(undefined)).toBe('Work notes')
  })
})

// ─── related work heading ─────────────────────────────────────────────────────

describe('related work heading', () => {
  const heading = (data: Parameters<typeof getProjectSection>[0]) =>
    collectionTranslator('en')(projectSections[getProjectSection(data)].heading)

  test('names the purpose of a current personal project', () => {
    expect(heading({ kind: 'project', purpose: 'developer-tools', status: 'active' })).toBe('More developer tools.')
  })

  test('names the archive for a retired project', () => {
    expect(heading({ kind: 'project', purpose: 'developer-tools', status: 'archived' })).toBe('More from the archive.')
  })

  test('names professional work', () => {
    expect(heading({ kind: 'work', purpose: undefined, status: 'active' })).toBe('More professional work.')
  })
})

// ─── getProjectDateRangeLabel ─────────────────────────────────────────────────

describe('getProjectDateRangeLabel', () => {
  test('returns only the start year when no end date is given', () => {
    // Use mid-year dates to avoid UTC midnight rolling into the prior day in negative-offset timezones
    expect(getProjectDateRangeLabel(new Date('2021-06-15'))).toBe('2021')
  })

  test('returns only the start year when start and end are the same year', () => {
    expect(getProjectDateRangeLabel(new Date('2021-03-15'), new Date('2021-09-15'))).toBe('2021')
  })

  test('returns a year range when start and end differ', () => {
    expect(getProjectDateRangeLabel(new Date('2020-06-15'), new Date('2023-06-15'))).toBe('2020 - 2023')
  })

  test('uses UTC calendar years for content dates at UTC midnight', () => {
    const start = new Date('2020-01-01T00:00:00.000Z')
    const end = new Date('2021-01-01T00:00:00.000Z')

    expect(getProjectDateRangeLabel(start)).toBe('2020')
    expect(getProjectDateRangeLabel(start, end)).toBe('2020 - 2021')
  })
})

// ─── getMonthDifference ───────────────────────────────────────────────────────

describe('getMonthDifference', () => {
  // The end day counts as worked, so the same day of the next month starts another month.
  test.each([
    { start: '2020-03-01T00:00:00.000Z', end: '2020-03-31T00:00:00.000Z', expected: 1 },
    { start: '2020-01-01T00:00:00.000Z', end: '2020-12-01T00:00:00.000Z', expected: 12 },
    { start: '2022-06-15T12:00:00.000Z', end: '2023-06-14T12:00:00.000Z', expected: 12 },
    { start: '2022-06-15T12:00:00.000Z', end: '2023-06-15T12:00:00.000Z', expected: 13 },
    { start: '2021-06-15T12:00:00.000Z', end: '2022-08-15T12:00:00.000Z', expected: 15 }
  ])('counts $expected UTC calendar months from $start to $end', ({ start, end, expected }) => {
    expect(getMonthDifference(new Date(start), new Date(end))).toBe(expected)
  })
})
