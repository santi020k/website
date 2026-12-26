import type { Locale } from './i18n/index.ts'
import { defaultLocale, sharedTranslator } from './i18n/index.ts'
import type { SiteConfig, SiteLink } from './types/site'

/** First professional development job. Experience figures count from here. */
export const CAREER_START_YEAR = 2014
/** First websites, built at school at 13. Story copy only; never an experience figure. */
export const CODING_START_YEAR = 2008

const whatsappPhone = '573507990136'

export const whatsappMessages = {
  default: 'Hi Santiago, I found your website and I’d like to talk about',
  speaking: 'Hi Santiago, I found your speaking page and I’d like to invite you to a talk or workshop. Event and date:'
} as const

/**
 * `wa.me` is WhatsApp's official click-to-chat link. It opens the app directly on phones and
 * offers WhatsApp Web or the desktop app on computers, without the extra api.whatsapp.com hop.
 */
export const createWhatsAppHref = (message: string = whatsappMessages.default) => {
  const text = encodeURIComponent(message)

  return `https://wa.me/${whatsappPhone}?text=${text}`
}

export const siteConfig: SiteConfig = {
  author: 'Santiago Molina',
  availability: 'Available for tech lead, staff-level full-stack, and engineering leadership roles',
  contact: {
    calendar: 'https://calendar.app.google/pQyPiv1yMViZUEcj8',
    email: 'hi@santi020k.com',
    github: 'https://github.com/santi020k',
    linkedin: 'https://linkedin.com/in/santi020k',
    medium: 'https://medium.com/@santi020k',
    resume: '/resume/',
    whatsapp: createWhatsAppHref(),
    whatsappPhone,
    workWithMe: '/work-with-me/'
  },
  date: {
    locale: 'en-US',
    options: {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }
  },
  description:
    'Engineering leader and full-stack architect helping teams modernize systems, automate delivery, and improve developer experience.',
  headline: 'I help teams modernize systems, automate delivery, and improve developer experience.',
  lang: 'en-US',
  location: 'Medellín, Colombia · Remote worldwide',
  ogLocale: 'en_US',
  newsletter: {
    archiveFeedUrl: 'https://buttondown.com/santi020k/rss',
    formAction: 'https://buttondown.com/api/emails/embed-subscribe/santi020k'
  },
  giscus: {
    category: 'General',
    categoryId: 'DIC_kwDOPRBHL84C--ud',
    repo: 'santi020k/website',
    repoId: 'R_kgDOPRBHLw'
  },
  showAvailabilityBanner: false,
  siteName: 'santi020k',
  socialLinks: [
    {
      href: 'https://linkedin.com/in/santi020k',
      icon: 'tabler:brand-linkedin',
      label: 'LinkedIn'
    },
    {
      href: 'https://github.com/santi020k',
      icon: 'tabler:brand-github',
      label: 'GitHub'
    },
    {
      href: 'https://medium.com/@santi020k',
      icon: 'tabler:brand-medium',
      label: 'Medium'
    },
    {
      href: createWhatsAppHref(),
      icon: 'tabler:brand-whatsapp',
      indieAuthRelMe: false,
      label: 'WhatsApp'
    }
  ],
  title: 'Santiago Molina | santi020k'
}

export const sameAsProfiles: string[] = [
  siteConfig.contact.github,
  siteConfig.contact.linkedin,
  siteConfig.contact.medium,
  'https://x.com/santi020k'
].filter(Boolean)

/** Structured data for the Person node: where Santiago is based and the languages they work in. */
export const authorAddress = {
  '@type': 'PostalAddress',
  addressLocality: 'Medellín',
  addressCountry: 'CO'
} as const
export const authorLanguages = ['es', 'en']

export const AUTHOR_JOB_TITLE = 'Engineering Leader & Full-Stack Architect'

export const YEARS_OF_EXPERIENCE = `${new Date().getFullYear() - CAREER_START_YEAR}+`

const defaultSiteUrl = new URL('https://santi020k.com/')

export type SchemaEntity = 'organization' | 'person' | 'website'

export const createSchemaEntityId = (entity: SchemaEntity, siteUrl?: URL) =>
  new URL(`#${entity}`, siteUrl ?? defaultSiteUrl).href

export const createAuthorSchema = (siteUrl: URL | undefined) => ({
  '@type': 'Person',
  '@id': createSchemaEntityId('person', siteUrl),
  name: siteConfig.author,
  url: new URL('/about/', siteUrl ?? defaultSiteUrl).href
})

export const createPublisherSchema = (siteUrl: URL | undefined) => ({
  '@type': 'Organization',
  '@id': createSchemaEntityId('organization', siteUrl)
})

export const createWebsiteSchemaReference = (siteUrl: URL | undefined) => ({
  '@type': 'WebSite',
  '@id': createSchemaEntityId('website', siteUrl)
})

export const getMenuLinks = (locale: Locale = defaultLocale): SiteLink[] => {
  const t = sharedTranslator(locale)

  return [
    {
      icon: 'tabler:home-2',
      path: '/',
      title: t('nav.home')
    },
    {
      icon: 'tabler:user-circle',
      path: '/about/',
      title: t('nav.about')
    },
    {
      icon: 'tabler:timeline',
      path: '/work/',
      title: t('nav.work')
    },
    {
      icon: 'tabler:layers-intersect',
      path: '/projects/',
      title: t('nav.projects')
    },
    {
      icon: 'tabler:speakerphone',
      path: '/speaking/',
      title: t('nav.speakingCommunity')
    },
    {
      icon: 'tabler:world',
      path: '/travel/',
      title: t('nav.travel')
    },
    {
      icon: 'tabler:edit',
      path: '/blog/',
      title: t('nav.blog')
    }
  ]
}

export const menuLinks = getMenuLinks()
