import { YEARS_OF_EXPERIENCE } from '@/site.config'
import { getTechnologyPath } from '@/utils/links'

export interface SocialPageDefinition {
  description: string
  pathname: string
  title: string
  type: string
}

export const homeSocialPage: SocialPageDefinition = {
  description:
    'Lead Product Engineer in Medellín building full-stack web and mobile apps, APIs, and tools for developers.',
  pathname: '/',
  title: 'Lead Product Engineer',
  type: 'Homepage'
}

export const staticSocialPages: SocialPageDefinition[] = [
  {
    description:
      'A year of building developer tools, writing in two languages and making the web faster. See the numbers and my plans for 2027.',
    pathname: '/recap/2026/',
    title: '2026 in review',
    type: '2026'
  },
  {
    description:
      'A living history of santi020k.com, with real desktop and mobile captures and usable preserved design eras.',
    pathname: '/history/',
    title: 'Website History',
    type: 'History'
  },
  {
    description:
      'Explore the places I have visited across the Americas, Europe, and Asia, from my roots in Colombia to life abroad as a resident of Paraguay.',
    pathname: '/travel/',
    title: 'Travel & Life Abroad',
    type: 'Travel'
  },
  {
    description:
      `Santiago Molina is a lead product engineer in Medellín with ${YEARS_OF_EXPERIENCE} years ` +
      'building web and mobile products for commerce, gaming, and media.',
    pathname: '/about/',
    title: 'About Santiago Molina — Lead Product Engineer',
    type: 'About'
  },
  {
    description: 'Notes on software, reading, gaming, and everyday discoveries by Santiago Molina.',
    pathname: '/blog/',
    title: 'Personal Blog - Santiago Molina',
    type: 'Blog'
  },
  {
    description:
      'A practical guide to developer experience: measure delivery friction, encode useful standards, automate verification, and help teams ship confidently.',
    pathname: '/developer-experience/',
    title: 'Developer Experience & Engineering Quality',
    type: 'Guide'
  },
  {
    description:
      'Browse Santiago Molina’s blog series for connected reading tracks on Next.js delivery, ESLint tooling, testing, and software architecture.',
    pathname: '/blog/series/',
    title: 'Blog Series',
    type: 'Blog'
  },
  {
    description:
      'Selected client work, independent products, open-source tools, and community projects by Santiago Molina.',
    pathname: '/portfolio/',
    title: 'Engineering Portfolio - Santiago Molina',
    type: 'Portfolio'
  },
  {
    description:
      'Open-source tools and self-directed experiments — the projects I build to learn, share, and sharpen how I engineer beyond client work.',
    pathname: '/projects/',
    title: 'Side Projects — Santiago Molina',
    type: 'Projects'
  },
  {
    description:
      'Explore Santiago Molina’s work as a lead product engineer across web and mobile, from APIs and user interfaces to technical leadership.',
    pathname: '/resume/',
    title: 'Resume & Curriculum Vitae',
    type: 'Resume'
  },
  {
    description:
      'Talks, workshops, and community work around developer experience, technical leadership, frontend architecture, and practical knowledge sharing.',
    pathname: '/speaking/',
    title: 'Speaking & Community',
    type: 'Speaking'
  },
  {
    description:
      'Browse Santiago Molina’s capabilities and technologies across frontend architecture, product systems, testing, and delivery.',
    pathname: '/technologies/',
    title: 'Capabilities & Technologies',
    type: 'Technology'
  },
  {
    description:
      'Talk to Santiago Molina about a lead or staff product engineering role, a web or mobile project, a workshop, or a speaking invitation.',
    pathname: '/work-with-me/',
    title: 'Work with me',
    type: 'Contact'
  },
  {
    description: 'Write a message to Santiago Molina or choose another way to get in touch.',
    pathname: '/work-with-me/sent/',
    title: 'Start a conversation',
    type: 'Status'
  },
  {
    description: 'Offline fallback page for the santi020k portfolio and blog.',
    pathname: '/offline/',
    title: 'Offline',
    type: 'Status'
  },
  {
    description: 'The page you are looking for could not be found.',
    pathname: '/404/',
    title: 'Page not found',
    type: 'Status'
  }
]

export const getTechnologySocialPage = (technology: string): SocialPageDefinition => ({
  description:
    `Projects and case studies where ${technology} shaped the architecture, ` +
    'delivery workflow, or product experience.',
  pathname: getTechnologyPath(technology),
  title: `${technology} · Technology`,
  type: 'Technology'
})
