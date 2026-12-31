import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join, relative, resolve as resolvePath } from 'node:path'

import { resumeProductIds, resumeProjectIds } from '../../src/data/resume.ts'

const projectRoot = resolvePath(import.meta.dirname, '../..')
// Both the work history and the print-only product links read the project collection.
const resumeProjectFiles = [...resumeProductIds, ...Object.values(resumeProjectIds).flat()].map(id => `${id}/index.mdx`)

export const resumeSourcePaths = [
  'package.json',
  'pnpm-lock.yaml',
  'public/fonts/montserrat-variable-font-wght.ttf',
  'public/fonts/montserrat-variable-font-wght.woff2',
  'public/fonts/montserrat-italic-variable-font-wght.ttf',
  'public/fonts/montserrat-italic-variable-font-wght.woff2',
  'scripts/js/generate-fonts.mjs',
  'scripts/js/generate-resume-pdf.mjs',
  'scripts/js/resume-source-fingerprint.mjs',
  'src/assets/fonts/montserrat-variable-font-wght.latin.woff2',
  'src/assets/fonts/montserrat-italic-variable-font-wght.latin.woff2',
  // Local render dependencies must participate alongside the page and project content.
  'src/components/atoms/AnimatedLogo.astro',
  'src/components/atoms/ArrowExchange.astro',
  'src/components/atoms/ArrowSprite.astro',
  'src/components/atoms/BackToTop.astro',
  'src/components/atoms/ButtonLink.astro',
  'src/components/atoms/CoverSkeleton.astro',
  'src/components/atoms/cover-skeleton.ts',
  'src/components/atoms/RollText.astro',
  'src/components/atoms/ThemeToggle.astro',
  'src/components/molecules/LanguageSwitcher.astro',
  'src/components/molecules/LinkRecovery.astro',
  'src/components/search/SearchDialog.astro',
  'src/components/molecules/ResumeEvidenceNote.astro',
  'src/components/search/SiteSearch.astro',
  'src/components/search/site-search.ts',
  'src/components/search/copy.ts',
  'src/components/search/dom.ts',
  'src/components/search/index-loader.ts',
  'src/components/search/recent-searches.ts',
  'src/components/search/results-view.ts',
  'src/components/layout/SiteFooter.astro',
  'src/components/layout/SiteHeader.astro',
  'src/components/shared/BaseHead.astro',
  'src/components/shared/NavProgress.astro',
  'src/components/shared/ServiceWorkerRegistration.astro',
  'src/components/shared/ThemeProvider.astro',
  'src/content.config.ts',
  'src/content-translations.ts',
  'src/data/og-manifest.ts',
  'src/data/project.ts',
  'src/data/resume.ts',
  'src/i18n/index.ts',
  'src/i18n/locale.ts',
  'src/i18n/messages.ts',
  'src/i18n/catalogs/shared.ts',
  'src/i18n/catalogs/page.ts',
  'src/i18n/catalogs/collection.ts',
  'src/i18n/shared-copy.ts',
  'src/i18n/page-copy.ts',
  'src/i18n/collection-copy.ts',
  'src/layouts/Base.astro',
  'src/loaders/projects.ts',
  'src/loaders/resume.ts',
  'src/utils/arrow-sprite.ts',
  'src/utils/content.ts',
  'src/utils/content-translations.ts',
  'src/utils/content-date.ts',
  'src/utils/date.ts',
  'src/utils/git.ts',
  'src/utils/links.ts',
  'src/utils/seo.ts',
  'src/utils/search.ts',
  'src/utils/full-text-search.ts',
  'src/utils/social-image.ts',
  'src/pages/resume.astro',
  'src/site.config.ts',
  'src/styles/global.css',
  'src/styles/pages/resume.css',
  'src/styles/partials/animations.css',
  'src/styles/partials/base.css',
  'src/styles/partials/footer.css',
  'src/styles/partials/mono.css',
  'src/styles/partials/nav.css',
  'src/styles/partials/remaining-pages.css',
  'src/styles/partials/tokens.css',
  'src/styles/partials/ui.css',
  'src/styles/partials/utilities.css',
  'src/styles/partials/view-transitions.css',
  ...resumeProjectFiles.map(file => `src/content/project/${file}`)
].sort()

/** @param {string} root - Directory containing the résumé render sources. */
export const getResumeSourceHash = async (root = projectRoot) => {
  const hash = createHash('sha256')

  // The rendered experience count changes each year even when source files do not.
  hash.update(String(new Date().getFullYear()))

  hash.update('\0')

  for (const sourcePath of resumeSourcePaths) {
    const absolutePath = join(root, sourcePath)
    const content = await readFile(absolutePath)

    hash.update(relative(root, absolutePath))

    hash.update('\0')

    if (sourcePath === 'package.json') {
      // A release updates the version without changing the résumé render inputs.
      /** @type {unknown} */
      const manifest = JSON.parse(content.toString('utf8'))

      if (typeof manifest !== 'object' || manifest === null || Array.isArray(manifest)) {
        throw new TypeError('Expected package.json to contain an object')
      }

      Reflect.deleteProperty(manifest, 'version')

      hash.update(JSON.stringify(manifest))
    } else {
      hash.update(content)
    }

    hash.update('\0')
  }

  return hash.digest('hex')
}
