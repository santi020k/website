import type { Root } from 'hast'
import type { Plugin } from 'unified'

import { articleTranslator } from '../i18n/article-copy'
import { element, getArticlePath, text } from './hast'

/** Turn authored Markdown image titles into captions without replacing Astro's image node. */
export const rehypeArticleFigures: Plugin<[], Root> = () => (tree, file) => {
  const sourcePath = getArticlePath(file)

  if (!sourcePath) return

  const t = articleTranslator(/\.es\.mdx?$/u.test(sourcePath) ? 'es' : 'en')
  const captions: string[] = []

  tree.children = tree.children.map(node => {
    // Only standalone images opt in; existing figures, inline images and linked artwork retain their semantics.
    if (node.type !== 'element' || node.tagName !== 'img') return node

    const caption = typeof node.properties.title === 'string' ? node.properties.title.trim() : ''

    if (!caption) return node

    const number = captions.push(caption)

    delete node.properties.title

    return element('figure', { dataArticleFigure: String(number) }, [
      node,
      element('figcaption', {}, [
        element('div', { dataFigureCopy: '' }, [
          element('span', { dataFigureLabel: '' }, [
            text(t('article.figure')),
            element('span', { className: ['sr-only'] }, [text(` ${number}`)])
          ]),
          element('p', { dataFigureCaption: '' }, [text(caption)])
        ]),
        element('span', { dataFigureNumber: '', ariaHidden: 'true' }, [text(String(number).padStart(2, '0'))])
      ])
    ])
  })

  if (captions.length > 0) {
    file.data.astro ??= { frontmatter: {} }

    file.data.astro.frontmatter ??= {}

    file.data.astro.frontmatter.articleFigureCaptions = captions
  }
}
