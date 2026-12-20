import { describe, expect, test } from 'vitest'

import { getProjectSection, projectSections } from '../project-section'

describe('project sections', () => {
  test.each([
    [{ kind: 'project', purpose: 'apps', status: 'active' }, 'apps', '/projects/#apps'],
    [
      { kind: 'project', purpose: 'developer-tools', status: 'active' },
      'developer-tools',
      '/projects/#developer-tools'
    ],
    [{ kind: 'project', purpose: 'personal-tools', status: 'active' }, 'personal-tools', '/projects/#personal-tools'],
    [{ kind: 'project', purpose: 'apps', status: 'archived' }, 'archive', '/projects/#archive'],
    [{ kind: 'work', status: 'active' }, 'work', '/work/'],
    [{ kind: 'community', status: 'active' }, 'community', '/portfolio/#community']
  ] as const)('lists %o under %s', (data, section, path) => {
    expect(getProjectSection({ purpose: undefined, ...data })).toBe(section)
    expect(projectSections[section].path).toBe(path)
  })
})
