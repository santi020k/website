import { unified } from '@astrojs/markdown-remark'
import { archiveConfig } from '@santi020k/website-history/config'
import rehypeExternalLinks from 'rehype-external-links'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeUnwrapImages from 'rehype-unwrap-images'
import remarkDirective from 'remark-directive'

import { defaultLocale, locales } from './src/i18n'
import { codeHighlightingOptions } from './src/plugins/code-highlighting'
import { externalLinkRel } from './src/plugins/external-link-rel'
import { rehypeArticleChecklists } from './src/plugins/rehype-article-checklists'
import { rehypeArticleFigures } from './src/plugins/rehype-article-figures'
import { rehypeArticleHeadings } from './src/plugins/rehype-article-headings'
import { rehypeArticleOpening } from './src/plugins/rehype-article-opening'
import { rehypeArticleQuotes } from './src/plugins/rehype-article-quotes'
import { rehypeArticleReferences } from './src/plugins/rehype-article-references'
import { rehypeCodeTokenClasses } from './src/plugins/rehype-code-token-classes'
import { rehypeLumenCode } from './src/plugins/rehype-lumen-code'
import { rehypePrintReferences } from './src/plugins/rehype-print-references'
import { rehypeProjectLedger } from './src/plugins/rehype-project-ledger'
import { rehypeReadableTables } from './src/plugins/rehype-readable-tables'
import { remarkAdmonitions } from './src/plugins/remark-admonitions'

// The v5.3.0 configuration without its live-only integrations: no sitemap, legacy redirects,
// Webmentions, analytics or service worker. The shared archive config sets the /v5/ base and output rewrites.
export default {
  ...archiveConfig('v5', []),
  i18n: { defaultLocale, locales: [...locales], routing: { prefixDefaultLocale: false } },
  markdown: {
    syntaxHighlight: false,
    processor: unified({
      rehypePlugins: [
        [rehypeExternalLinks, { rel: externalLinkRel, target: '_blank' }],
        [rehypePrettyCode, codeHighlightingOptions],
        rehypeLumenCode,
        rehypeArticleQuotes,
        rehypeReadableTables,
        rehypeProjectLedger,
        rehypeArticleChecklists,
        rehypeUnwrapImages,
        rehypeArticleFigures,
        rehypeArticleReferences,
        rehypeArticleOpening,
        rehypeArticleHeadings,
        [rehypePrintReferences, { site: 'https://santi020k.com' }],
        rehypeCodeTokenClasses
      ],
      remarkPlugins: [remarkDirective, remarkAdmonitions],
      remarkRehype: { footnoteBackContent: '↩', footnoteLabelProperties: { className: [''] } }
    })
  },
  prefetch: true,
  build: { inlineStylesheets: 'auto' },
  vite: {
    plugins: archiveConfig('v5', []).vite?.plugins,
    build: {
      modulePreload: { polyfill: false },
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('/libphonenumber-js/')) return 'phone-formatting'

            if ((id.includes('astro/dist/runtime') || id.includes('@astrojs/')) && !id.includes('client-router'))
              return 'astro-runtime'

            return null
          }
        }
      }
    }
  }
}
