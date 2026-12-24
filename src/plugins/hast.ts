import type { LumenIconNode } from '@santi020k/lumen-core/icons'
import type { Element, ElementContent, Text } from 'hast'
import type { VFile } from 'vfile'

export const element = (
  tagName: string,
  properties: Element['properties'] = {},
  children: ElementContent[] = []
): Element => ({ type: 'element', tagName, properties, children })

export const text = (value: string): Text => ({ type: 'text', value })

export const iconNode = ([tagName, attributes, children = []]: LumenIconNode): Element =>
  element(tagName, { ...attributes }, children.map(iconNode))

export const textContent = (node: ElementContent): string => {
  if (node.type === 'text') return node.value

  return node.type === 'element' ? node.children.map(textContent).join('') : ''
}

/** The source path of a blog post, or undefined for other content and the archived apps. */
export const getArticlePath = (file: VFile): string | undefined => {
  const sourcePath = file.history.at(-1)?.replace(/\\/gu, '/')

  return sourcePath && /(?:^|\/)src\/content\/post\//u.test(sourcePath) && !/(?:^|\/)apps\//u.test(sourcePath)
    ? sourcePath
    : undefined
}
