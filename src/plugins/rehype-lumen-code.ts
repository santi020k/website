import { getLumenIcon, type LumenIconNode } from '@santi020k/lumen-core/icons'
import type { Element, ElementContent, Root, RootContent, Text } from 'hast'
import type { Plugin } from 'unified'
import type { Node } from 'unist'
import { visit } from 'unist-util-visit'

import { createLumenScrollCue } from './lumen-scroll-cue'

const element = (
  tagName: string,
  properties: Element['properties'] = {},
  children: ElementContent[] = []
): Element => ({ children, properties, tagName, type: 'element' })

const text = (value: string): Text => ({ type: 'text', value })

const classNames = (node: Element): string[] => {
  const value = node.properties.className

  if (Array.isArray(value)) return value.map(String)

  return []
}

const dataProperty = (node: Element, property: string): unknown => {
  const kebabName = `data-${property}`

  const camelName = `data${property
    .replaceAll(/-([a-z])/gu, (_, letter: string) => letter.toUpperCase())
    .replace(/^./u, letter => letter.toUpperCase())}`

  return Reflect.get(node.properties, kebabName) ?? Reflect.get(node.properties, camelName)
}

const isElement = (node: Node): node is Element =>
  node.type === 'element' && 'tagName' in node && 'properties' in node && 'children' in node

const isPrettyCodeFigure = (node: Node): node is Element =>
  isElement(node) && node.tagName === 'figure' && dataProperty(node, 'rehype-pretty-code-figure') !== undefined

const nodeText = (node: RootContent | ElementContent): string => {
  if (node.type === 'text') return node.value

  if ('children' in node) return node.children.map(child => nodeText(child)).join('')

  return ''
}

const copyIcon = () =>
  element(
    'svg',
    {
      ariaHidden: 'true',
      className: ['ui-icon__svg', 'lucide-copy', 'ui-code__copy-icon'],
      fill: 'none',
      focusable: 'false',
      height: '1em',
      stroke: 'currentColor',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      strokeWidth: '2',
      viewBox: '0 0 24 24',
      width: '1em',
      xmlns: 'http://www.w3.org/2000/svg'
    },
    [
      element('rect', { height: '14', rx: '2', ry: '2', width: '14', x: '8', y: '8' }),
      element('path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' })
    ]
  )

const checkIcon = () =>
  element(
    'svg',
    {
      ariaHidden: 'true',
      className: ['ui-icon__svg', 'lucide-check', 'ui-code__check-icon'],
      fill: 'none',
      focusable: 'false',
      height: '1em',
      stroke: 'currentColor',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      strokeWidth: '2',
      viewBox: '0 0 24 24',
      width: '1em',
      xmlns: 'http://www.w3.org/2000/svg'
    },
    [element('path', { d: 'M20 6 9 17l-5-5' })]
  )

const getCodeMetadata = (figure: Element) => {
  const title = figure.children.find(
    child => child.type === 'element' && dataProperty(child, 'rehype-pretty-code-title') !== undefined
  )

  const pre = figure.children.find(child => child.type === 'element' && child.tagName === 'pre')

  const language =
    (title?.type === 'element' ? dataProperty(title, 'language') : undefined) ??
    (pre?.type === 'element' ? dataProperty(pre, 'language') : undefined)

  return {
    label: title ? nodeText(title).trim() : '',
    language: typeof language === 'string' ? language : '',
    pre: pre?.type === 'element' ? pre : undefined
  }
}

const getCodeElement = (figure: Element): Element | undefined => {
  const { pre } = getCodeMetadata(figure)

  const code = pre?.children.find(child => child.type === 'element' && child.tagName === 'code')

  return code?.type === 'element' ? code : undefined
}

// Mirrors the installed Lumen `Code` copy defaults; the runtime restores these
// from data attributes after each copy, falling back to generic text otherwise.
const COPY_LABEL = 'Copy code to clipboard'
const COPIED_LABEL = 'Code copied to clipboard'
const COPY_ERROR_LABEL = 'Could not copy code. Select and copy it manually.'

const iconNode = ([tagName, attributes, children = []]: LumenIconNode): Element =>
  element(tagName, { ...attributes }, children.map(iconNode))

const codeIcon = (name = 'code-xml'): Element =>
  element(
    'svg',
    {
      ariaHidden: 'true',
      dataCodeFolioIcon: '',
      fill: 'none',
      focusable: 'false',
      stroke: 'currentColor',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      strokeWidth: '2',
      viewBox: '0 0 24 24'
    },
    getLumenIcon(name)?.node.map(iconNode) ?? []
  )

const createHeader = (language: string, label: string, folio: boolean, copyValue?: string): Element => {
  const metadata: ElementContent[] = []

  if (language || folio) {
    metadata.push(
      element('span', { className: ['ui-code__language'], dataProseCodeLanguage: '' }, [text(language || 'Code')])
    )
  }

  if (label) {
    metadata.push(element('span', { className: ['ui-code__label'] }, [text(label)]))
  }

  return element('figcaption', { className: ['ui-code__header'] }, [
    folio
      ? codeIcon()
      : element('span', { ariaHidden: 'true', className: ['ui-code__dots'] }, [
          element('span', { className: ['ui-code__dot', 'ui-code__dot--red'] }),
          element('span', { className: ['ui-code__dot', 'ui-code__dot--yellow'] }),
          element('span', { className: ['ui-code__dot', 'ui-code__dot--green'] })
        ]),
    element('span', { className: ['ui-code__meta'] }, metadata),
    element(
      'button',
      {
        ariaLabel: COPY_LABEL,
        className: ['ui-code__copy'],
        dataCopyCopiedLabel: COPIED_LABEL,
        dataCopyErrorLabel: COPY_ERROR_LABEL,
        dataCopyLabel: COPY_LABEL,
        dataCopyValue: copyValue,
        dataState: 'idle',
        dataUiCodeCopy: '',
        title: COPY_LABEL,
        type: 'button'
      },
      [
        copyIcon(),
        checkIcon(),
        ...(folio
          ? [
              element('span', { dataSlot: 'copy-idle' }, [text('Copy')]),
              element('span', { dataSlot: 'copy-copied', hidden: true }, [text('Copied')]),
              element('span', { dataSlot: 'copy-error', hidden: true }, [text('Copy failed')])
            ]
          : [])
      ]
    )
  ])
}

export interface ImportedCodeMetadata {
  codeLabel: string
  copyValue?: string
  label: string
}

interface Options {
  imported?: ImportedCodeMetadata
}

const FOLD_AFTER_LINES = 24
const PREVIEW_LINES = 12

const codeSource = (code: Element): string =>
  code.children
    .filter(child => isElement(child) && dataProperty(child, 'line') !== undefined)
    .map(nodeText)
    .join('\n')

const createExampleFold = (pre: Element, lineCount: number): Element[] => {
  const preview = structuredClone(pre)
  const previewCode = preview.children.find(child => child.type === 'element' && child.tagName === 'code')

  if (previewCode?.type !== 'element') return [pre]

  let lines = 0
  const previewChildren: ElementContent[] = []

  for (const child of previewCode.children) {
    previewChildren.push(child)

    if (isElement(child) && dataProperty(child, 'line') !== undefined) lines += 1

    if (lines === PREVIEW_LINES) break
  }

  previewCode.children = previewChildren

  // A preview must not duplicate authored fragment targets or descriptions.
  visit(preview, 'element', node => {
    delete node.properties.id

    delete node.properties.ariaDescribedBy
  })

  preview.properties.ariaLabel = `Preview, first ${PREVIEW_LINES} lines: ${String(pre.properties.ariaLabel)}`

  pre.properties.dataCodeComplete = ''

  const region = (content: Element, properties: Element['properties'] = {}) =>
    element(
      'div',
      {
        dataCodeFoldRegion: '',
        dataUiScrollCue: '',
        ...properties
      },
      [content, createLumenScrollCue(undefined, 'Scroll horizontally to read more')]
    )

  return [
    element('details', { dataExampleFold: '', dataUiCollapsible: '' }, [
      element('summary', {}, [
        element('span', { dataFoldExpand: '' }, [text('Show full example')]),
        element('span', { dataFoldCollapse: '' }, [text('Collapse example')]),
        element('span', { dataFoldCount: '' }, [text(`${lineCount} lines · Copy includes the complete example`)])
      ]),
      region(pre)
    ]),
    region(preview, { dataCodePreview: '' })
  ]
}

const convertFigure = (
  figure: Element,
  exampleNumber: number,
  folio: boolean,
  imported?: ImportedCodeMetadata,
  scrollCue = folio
): void => {
  const metadata = getCodeMetadata(figure)
  const { language, pre } = metadata
  const label = imported?.label ?? metadata.label
  const code = getCodeElement(figure)
  // Pretty Code's grid output has line elements without literal newline nodes.
  const source = code ? codeSource(code) : ''
  const lineCount = source.trimEnd().split('\n').length
  const fold = folio && pre && code && lineCount > FOLD_AFTER_LINES

  figure.properties.className = [...classNames(figure), 'ui-code', 'ui-code--block']

  figure.properties.dataCodeTheme = 'santi020k'

  figure.properties.dataLanguage = language

  figure.properties.dataUiCode = ''

  if (folio) {
    figure.properties.dataArticleCodeFolio = ''

    if (code && dataProperty(code, 'line-numbers') === undefined) {
      code.properties.dataLineNumbers = ''
    }
  }

  if (scrollCue && pre && !fold) figure.properties.dataUiScrollCue = ''

  if (pre) {
    pre.properties.tabIndex = 0

    pre.properties.role = 'region'

    pre.properties.dataCodeExample = ''

    pre.properties.ariaLabel =
      imported?.codeLabel ?? `Code example ${exampleNumber}: ${label || language || 'plain text'}`
  }

  figure.children = [
    createHeader(language, label, folio, imported?.copyValue ?? (fold ? source : undefined)),
    ...figure.children
      .flatMap(child => (fold && child === pre ? createExampleFold(pre, lineCount) : [child]))
      .filter(child => child.type !== 'element' || dataProperty(child, 'rehype-pretty-code-title') === undefined),
    ...(scrollCue && pre && !fold
      ? [
          createLumenScrollCue(
            imported ? undefined : `article-code-scroll-cue-${exampleNumber}`,
            'Scroll horizontally to read more'
          )
        ]
      : [])
  ]
}

const packageManager = (figure: Element): string | undefined => {
  const { pre } = getCodeMetadata(figure)
  const command = pre ? nodeText(pre).trimStart() : ''

  return /^(bun|npm|pnpm|yarn)(?=\s)/u.exec(command)?.[1]
}

const isOrParagraph = (node: RootContent | undefined): boolean =>
  node?.type === 'element' && node.tagName === 'p' && nodeText(node).trim().toLowerCase() === 'or'

const nextContentIndex = (children: RootContent[], start: number): number => {
  for (let index = start; index < children.length; index += 1) {
    const node = children.at(index)

    if (node?.type !== 'text' || node.value.trim()) return index
  }

  return -1
}

const createCodeTabs = (figures: [Element, Element], labels: [string, string]): Element => {
  const values = labels.map(label => label.toLowerCase())

  return element(
    'div',
    {
      className: ['ui-tabs', 'ui-code-tabs'],
      dataInitialValue: values.at(0) ?? '',
      dataPackageManagerCodeTabs: '',
      dataSlot: 'code-tabs',
      dataUiTabs: ''
    },
    [
      element(
        'div',
        {
          ariaLabel: 'Package manager',
          dataPackageManagerTablist: '',
          role: 'tablist'
        },
        labels.map((label, index) =>
          element(
            'button',
            {
              ariaSelected: index === 0 ? 'true' : 'false',
              dataValue: values.at(index) ?? '',
              role: 'tab',
              type: 'button'
            },
            [text(label)]
          )
        )
      ),
      ...figures.map((figure, index) =>
        element(
          'div',
          {
            dataValue: values.at(index) ?? '',
            hidden: index > 0,
            role: 'tabpanel'
          },
          [figure]
        )
      )
    ]
  )
}

const trimLineWhitespace = (children: ElementContent[]): ElementContent[] => {
  const trimmed = [...children]

  while (trimmed.length > 0) {
    const first = trimmed.at(0)

    if (first?.type !== 'text' || first.value.trim()) break

    trimmed.shift()
  }

  while (trimmed.length > 0) {
    const last = trimmed.at(-1)

    if (last?.type !== 'text' || last.value.trim()) break

    trimmed.pop()
  }

  return trimmed
}

const splitInlinePackageAlternatives = (parent: Root | Element): void => {
  for (let index = 0; index < parent.children.length; index += 1) {
    const child = parent.children.at(index)

    if (!child || !isPrettyCodeFigure(child)) continue

    const code = getCodeElement(child)

    const separatorIndex = code?.children.findIndex(line => /^#\s*or$/iu.test(nodeText(line).trim())) ?? -1

    if (!code || separatorIndex < 0) continue

    const first = structuredClone(child)
    const second = structuredClone(child)
    const firstCode = getCodeElement(first)
    const secondCode = getCodeElement(second)

    if (!firstCode || !secondCode) continue

    firstCode.children = trimLineWhitespace(code.children.slice(0, separatorIndex))

    secondCode.children = trimLineWhitespace(code.children.slice(separatorIndex + 1))

    const firstManager = packageManager(first)
    const secondManager = packageManager(second)

    if (!firstManager || !secondManager || firstManager === secondManager) continue

    parent.children.splice(index, 1, createCodeTabs([first, second], [firstManager, secondManager]))
  }
}

const groupChildren = (parent: Root | Element): void => {
  for (let index = 0; index < parent.children.length; index += 1) {
    const first = parent.children.at(index)

    if (!first || !isPrettyCodeFigure(first)) continue

    const separatorIndex = nextContentIndex(parent.children, index + 1)
    const secondIndex = nextContentIndex(parent.children, separatorIndex + 1)
    const separator = parent.children.at(separatorIndex)
    const second = parent.children.at(secondIndex)

    if (!second || !isPrettyCodeFigure(second)) continue

    if (!isOrParagraph(separator)) continue

    const firstManager = packageManager(first)
    const secondManager = packageManager(second)

    if (!firstManager || !secondManager || firstManager === secondManager) continue

    parent.children.splice(
      index,
      secondIndex - index + 1,
      createCodeTabs([first, second], [firstManager, secondManager])
    )
  }
}

const groupPackageManagerAlternatives = (tree: Root): void => {
  splitInlinePackageAlternatives(tree)

  groupChildren(tree)

  visit(tree, 'element', node => {
    splitInlinePackageAlternatives(node)

    groupChildren(node)
  })
}

/**
 * Adapts Rehype Pretty Code output to Lumen's Code and CodeTabs public DOM
 * contracts while retaining Shiki's syntax-highlighted children.
 */
export const rehypeLumenCode: Plugin<[Options?], Root> =
  (options = {}) =>
  (tree, file) => {
    // Imported files are literal examples, not authored package-manager alternatives.
    if (!options.imported) groupPackageManagerAlternatives(tree)

    const sourcePath = file.history.at(-1)?.replace(/\\/gu, '/') ?? ''
    const isArticle = Boolean(options.imported) || /(?:^|\/)src\/content\/post\//u.test(sourcePath)
    let exampleNumber = 0

    visit(tree, 'element', (node, _index, parent) => {
      if (!isPrettyCodeFigure(node)) return

      exampleNumber += 1

      const isTabPanel = parent?.type === 'element' && parent.properties.role === 'tabpanel'

      convertFigure(node, exampleNumber, isArticle && !isTabPanel, options.imported, isArticle)
    })
  }
