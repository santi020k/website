import { resumeSkillGroups } from '@/data/resume'
import type { Locale } from '@/i18n'
import type { pageTranslator } from '@/i18n/page-copy'

type PageTranslate = ReturnType<typeof pageTranslator>

/** Files whose history decides the résumé page's `dateModified`. */
export const resumeHistoryPaths = [
  'scripts/py/cv.md',
  'src/content/project',
  'src/data/resume.ts',
  'src/loaders/resume.ts',
  'src/pages/resume.astro',
  'src/site.config.ts'
]

/**
 * Skill labels link to their evidence: the technology archive when one exists, or the one
 * project that uses it (createTechnologyLinks in src/data/project.ts). Unused skills stay text.
 */
type TechnologyHref = (technology: string) => string | undefined

export const getResumeSkillGroups = (t: PageTranslate, technologyHref: TechnologyHref) =>
  resumeSkillGroups.map(group => ({
    title: t(group.title),
    skills: group.skills.map(skill => {
      let label: string
      let technology: string

      if (typeof skill === 'string') {
        label = skill

        technology = skill
      } else if ('labelKey' in skill) {
        label = t(skill.labelKey)

        technology = label
      } else {
        label = skill.name

        technology = skill.technology
      }

      return { label, href: technologyHref(technology) }
    })
  }))

export const getResumeSummary = (locale: Locale, t: PageTranslate, years: number) =>
  (locale === 'es'
    ? `Llevo más de ${years} años creando productos web y móviles. `
    : `I’ve spent ${years}+ years building web and mobile products. `) +
  t('page.modernizingFrontendSystemsAndHelpingTeams')
