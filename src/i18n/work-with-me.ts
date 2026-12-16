import { getWorkProcess, getWorkTopics, getWorkWithMeFaq, getWorkWithMeServices } from '@/data/work-with-me'
import type { Locale } from '@/i18n'
import { localizePageSource } from '@/i18n/page-copy'
import { getPortfolioMetricDisplay } from '@/utils/portfolio-metric'

/** One localized source drives both the visible FAQ and its structured data. */
export const getLocalizedWorkWithMe = (locale: Locale) => ({
  workWithMeServices: getWorkWithMeServices(locale),
  workTopics: getWorkTopics(locale),
  workProcess: getWorkProcess(locale),
  workWithMeFaq: getWorkWithMeFaq(locale)
})

/** The results band leads with the figure. Keep the time limit in its caption. */
export const getLocalizedContactMetric = (metric: string, locale: Locale) => {
  const months = /^Launched within (\d+) months$/u.exec(metric)?.[1]

  if (months) {
    return { value: months, label: locale === 'es' ? 'Meses o menos hasta el lanzamiento' : 'Months or less to launch' }
  }

  const display = getPortfolioMetricDisplay(metric)

  if (locale === 'en') return display

  return {
    ...display,
    label: localizePageSource(locale, display.label),
    ...(display.value ? { value: display.value.replace(/ less$/u, ' menos') } : {})
  }
}
