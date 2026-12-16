import type { Element, ElementContent, Root } from 'hast'
import { unified } from 'unified'
import { describe, expect, test } from 'vitest'

import { rehypeReadableTables } from '../rehype-readable-tables'

const element = (tagName: string, children: ElementContent[] = []): Element => ({
  children, properties: {}, tagName, type: 'element'
})
const text = (value: string): ElementContent => ({ type: 'text', value })
const transform = (children: ElementContent[]): Root => unified()
  .use(rehypeReadableTables)
  .runSync({ children, type: 'root' })

describe('readable Markdown tables', () => {
  test('adds one stationary Lumen cue to article tables and preserves project markup', () => {
    const table = element('table', [element('tbody', [element('tr', [element('td', [text('Evidence')])])])])
    const processor = unified().use(rehypeReadableTables)
    const file = { path: '/site/src/content/post/2026/example/index.md' }
    const tree = processor.runSync({ children: [table], type: 'root' }, file)
    const surface = tree.children[0]

    expect(surface).toMatchObject({ properties: { dataArticleTableFolio: '', dataUiScrollCue: '' } })
    if (surface?.type !== 'element') throw new Error('Missing table surface')
    expect(surface.children[0]).toMatchObject({ properties: {
      dataScrollCueMessage: '', hidden: true, id: 'article-table-scroll-cue-1'
    } })
    expect(surface.children[1]).toMatchObject({ children: [table],
      properties: {
        ariaLabel: 'Table 1', dataProseTable: '', dataScrollCueViewport: '', role: 'region', tabIndex: 0
      } })
    const before = structuredClone(tree)
    processor.runSync(tree, file)
    expect(tree).toEqual(before)
    expect(JSON.stringify(transform([table]))).not.toContain('dataUiScrollCue')
  })

  test('preserves native table structure inside a named keyboard scroll region', () => {
    const table = element('table', [element('thead', [element('tr', [element('th', [text('Name')])])])])
    const heading = element('h2', [text('Compare '), element('em', [text('options')])])
    const tree = transform([heading, table])

    expect(tree.children).toEqual([heading, {
      children: [table],
      properties: {
        ariaLabel: 'Table 1: Compare options',
        className: ['ui-table-wrap'],
        dataProseTable: '',
        dataSlot: 'table',
        role: 'region',
        tabIndex: 0
      },
      tagName: 'div',
      type: 'element'
    }])
  })

  test('applies numeric presentation to right-aligned header and data cells', () => {
    const heading = element('th', [text('Cash fee')])
    const price = element('td', [text('Gs. 234,154')])
    const name = element('td', [text('Certificate')])

    heading.properties.align = 'right'
    price.properties.align = 'right'
    name.properties.align = 'left'

    transform([element('table', [
      element('thead', [element('tr', [element('th'), heading])]),
      element('tbody', [element('tr', [name, price])])
    ])])

    expect(heading.properties.dataNumeric).toBe('true')
    expect(price.properties.dataNumeric).toBe('true')
    expect(name.properties.dataNumeric).toBeUndefined()
  })

  test('uses a caption before a nearby heading and numbers repeated tables', () => {
    const tree = transform([
      element('h2', [text('Results')]),
      element('table', [element('caption', [text('  Speed '), element('strong', [text('comparison')])])]),
      element('table')
    ])

    expect(tree.children[1]).toMatchObject({ properties: { ariaLabel: 'Table 1: Speed comparison' } })
    expect(tree.children[2]).toMatchObject({ properties: { ariaLabel: 'Table 2: Results' } })
  })

  test('provides a fallback name and does not double-wrap tables on a second pass', () => {
    const tree = transform([element('table')])
    const before = structuredClone(tree)

    unified().use(rehypeReadableTables).runSync(tree)

    expect(tree).toEqual(before)
    expect(tree.children[0]).toMatchObject({ properties: { ariaLabel: 'Table 1' } })
  })

  test('leaves other content unchanged', () => {
    const children = [element('p', [text('A paragraph')]), element('pre', [text('Code')])]

    expect(transform(children).children).toEqual(children)
  })
})
