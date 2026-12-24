import type { Root } from 'hast'
import type { Plugin } from 'unified'

import { getArticlePath, textContent } from './hast'
import { applyLedger } from './rehype-project-ledger'

const checklistHeading = new RegExp(
  String.raw`\b(?:checklists?|listas?(?:\s+(?:final(?:es)?|prácticas?))?\s+` +
    String.raw`(?:de\s+(?:verificación|comprobación|revisión)|para\s+revisar))\b`,
  'iu'
)

/** Reuse Ownership ledger for labeled article checklists without changing ordinary lists. */
export const rehypeArticleChecklists: Plugin<[], Root> = () => (tree, file) => {
  if (!getArticlePath(file)) return

  const sections: { depth: number; checklist: boolean }[] = []

  for (const node of tree.children) {
    if (node.type !== 'element') continue

    if (/^h[1-6]$/u.test(node.tagName)) {
      const depth = Number(node.tagName.slice(1))

      while (sections.length && (sections.at(-1)?.depth ?? 0) >= depth) sections.pop()

      sections.push({ depth, checklist: checklistHeading.test(textContent(node)) })
    } else if (sections.some(section => section.checklist) && ['ul', 'ol'].includes(node.tagName)) {
      applyLedger(node, 'Checklist')
    }
  }
}
