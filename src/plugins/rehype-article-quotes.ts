import { getLumenIcon } from '@santi020k/lumen-core/icons'
import type { Root } from 'hast'
import type { Plugin } from 'unified'
import { visit } from 'unist-util-visit'

import { element, getArticlePath, iconNode } from './hast'

/** Give article quotations a decorative margin without changing their authored content. */
export const rehypeArticleQuotes: Plugin<[], Root> = () => (tree, file) => {
  if (!getArticlePath(file)) return

  visit(tree, 'element', node => {
    if (node.tagName !== 'blockquote' || node.properties.dataArticleQuote !== undefined) return

    node.properties.dataArticleQuote = ''

    node.children = [
      element('div', { dataQuoteLayout: '' }, [
        element(
          'svg',
          {
            ariaHidden: 'true',
            dataQuoteMark: '',
            fill: 'none',
            focusable: 'false',
            stroke: 'currentColor',
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            strokeWidth: '2',
            viewBox: '0 0 24 24'
          },
          getLumenIcon('quote')?.node.map(iconNode) ?? []
        ),
        element('div', { dataQuoteBody: '' }, node.children)
      ])
    ]
  })
}
