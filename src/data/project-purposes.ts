export const projectPurposeIds = ['developer-tools', 'apps', 'personal-tools', 'experiments'] as const

export type ProjectPurpose = (typeof projectPurposeIds)[number]

export const projectPurposes = {
  'developer-tools': {
    title: 'Developer tools',
    description: 'Shared foundations and practical tools for building, checking, and shipping software.'
  },
  apps: {
    title: 'Apps',
    description: 'Products for everyday life, creative work, and the devices we use.'
  },
  'personal-tools': {
    title: 'Personal tools',
    description: 'I built these tools for my own projects, from the pages visitors see to the Workers behind them.'
  },
  experiments: {
    title: 'Experiments',
    description: 'Early projects where I test an idea and refine its direction in public.'
  }
} as const satisfies Record<ProjectPurpose, { title: string; description: string }>
