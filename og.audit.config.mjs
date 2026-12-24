import { defineAuditConfig } from '@santi020k/og/audit/config'
import { standardAuditRules } from '@santi020k/og/audit/rules'

export default defineAuditConfig({
  directory: 'dist',
  // The frozen v1–v5 builds are assembled into dist/ after the current site's build and its
  // postbuild audit. Leave them out so a run after `pnpm run build` audits the same pages.
  exclude: ['v1/**', 'v2/**', 'v3/**', 'v4/**', 'v5/**'],
  manifest: 'public/og/manifest.json',
  maxImageBytes: 512_000,
  requireUniqueTitles: true,
  siteUrl: 'https://santi020k.com',
  ...standardAuditRules({
    alternates: false,
    // /llms.txt is an index only; routes do not publish Markdown copies.
    llms: { fullFile: false, markdownPath: () => undefined, severity: 'error' },
    sitemap: { reportOrphans: true }
  })
})
