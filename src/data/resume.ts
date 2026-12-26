/** The print edition links to these products and uses a short bilingual summary for each. */
export const resumeProductIds = ['roadscore', 'postlens', 'lumen-ui'] as const

/** Projects the résumé shows, by section. Their role, description and metrics are localized through the page catalog. */
export const resumeProjectIds = {
  work: ['smith-commerce', 'xgames', 'void', 'optic-power'],
  earlier: ['pads', 'datagran', 'justbit', 'nebular'],
  community: ['react-js-colombia']
} as const

/**
 * Skills by group. Strings are technology names shown as written. `{ name, technology }`
 * shows `name` but links `technology`'s archive; `{ labelKey }` is translated copy.
 */
export const resumeSkillGroups = [
  {
    title: 'page.frontEnd',
    skills: ['React.js', 'Next.js', 'Astro', 'TypeScript', 'Tailwind CSS', 'Redux', 'TanStack Query', 'Radix UI']
  },
  { title: 'page.nativeAndMobile', skills: ['React Native', 'Expo', 'SwiftUI', 'Swift', 'Jetpack Compose', 'Kotlin'] },
  {
    title: 'page.backEnd',
    skills: [
      'Node.js',
      'Express.js',
      'NestJS',
      'Hono',
      { name: 'REST', technology: 'REST APIs' },
      'GraphQL',
      'PostgreSQL',
      'MongoDB',
      'PHP',
      'Ruby on Rails'
    ]
  },
  {
    title: 'page.devopsAndArchitecture',
    skills: [
      'AWS',
      'Cloudflare Workers',
      'Cloudflare D1',
      'Docker',
      'CI/CD',
      'GitHub Actions',
      { labelKey: 'page.systemDesign' },
      'Microservices',
      'Turborepo'
    ]
  }
] as const
