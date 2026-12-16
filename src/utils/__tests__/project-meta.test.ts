import { describe, expect, test } from 'vitest'

import { collectionTranslator } from '@/i18n/collection-copy'

import {
  getProjectDateRangeLabel,
  getProjectDurationLabel,
  getProjectNotesLabel,
  getProjectStageLabel,
  getProjectStatusLabel,
  getProjectTimelineLabel,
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

// ─── getProjectTimelineLabel ──────────────────────────────────────────────────

describe('getProjectTimelineLabel', () => {
  test('shows "Present" when no end date is given', () => {
    const start = new Date('2022-01-01')
    expect(getProjectTimelineLabel(start)).toContain('Present')
  })

  test('includes both start and end dates when provided', () => {
    const start = new Date('2021-06-15T12:00:00Z')
    const end = new Date('2023-09-15T12:00:00Z')
    const label = getProjectTimelineLabel(start, end)
    expect(label).toContain('2021')
    expect(label).toContain('2023')
    expect(label).toContain(' - ')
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

// ─── getProjectDurationLabel ──────────────────────────────────────────────────

describe('getProjectDurationLabel', () => {
  test('returns duration in months when less than 12 months', () => {
    const start = new Date('2023-01-01')
    const end = new Date('2023-06-01')
    const label = getProjectDurationLabel(start, end)
    expect(label).toMatch(/\d+ mo/)
  })

  test('returns duration in years when exactly 12 months', () => {
    // getMonthDifference adds +1 when endDate.getUTCDate() >= startDate.getUTCDate(),
    // so to land on exactly 12 the end day must be strictly before the start day.
    const start = new Date('2022-06-15T12:00:00Z')
    const end = new Date('2023-06-14T12:00:00Z')
    const label = getProjectDurationLabel(start, end)
    expect(label).toBe('1 yr')
  })

  test('returns duration in years and months when not evenly divisible', () => {
    const start = new Date('2021-06-15T12:00:00Z')
    const end = new Date('2022-08-15T12:00:00Z')
    const label = getProjectDurationLabel(start, end)
    expect(label).toContain('yr')
    expect(label).toContain('mo')
  })

  test('returns "yr" (not "yrs") for exactly 1 year', () => {
    const start = new Date('2022-06-15T12:00:00Z')
    const end = new Date('2023-06-15T12:00:00Z')
    expect(getProjectDurationLabel(start, end)).toContain('1 yr')
    expect(getProjectDurationLabel(start, end)).not.toContain('1 yrs')
  })

  test('returns "yrs" for more than 1 year with no leftover months', () => {
    // End day must be strictly before start day so getMonthDifference doesn't add +1
    const start = new Date('2020-06-15T12:00:00Z')
    const end = new Date('2023-06-14T12:00:00Z')
    expect(getProjectDurationLabel(start, end)).toBe('3 yrs')
  })

  test.each([
    { start: '2020-03-01T00:00:00.000Z', end: '2020-03-31T00:00:00.000Z', expected: '1 mo' },
    { start: '2020-01-01T00:00:00.000Z', end: '2020-12-01T00:00:00.000Z', expected: '1 yr' }
  ])('counts UTC calendar months from $start to $end', ({ start, end, expected }) => {
    expect(getProjectDurationLabel(new Date(start), new Date(end))).toBe(expected)
  })

  test('uses the current date when no end date is provided (minimum 1 mo)', () => {
    // Started just now — should return at least "1 mo"
    const start = new Date()
    const label = getProjectDurationLabel(start)
    expect(label).toMatch(/mo|yr/)
  })
})
