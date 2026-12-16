/**
 * Ranks entries by the labels they share, weighing each label by how rare it is in the collection.
 * Two entries that share an unusual topic are closer than two that share one nearly everything has,
 * and neither a long list nor a very short one wins by its length.
 */
export const createRelatedness = (entries: readonly (readonly string[])[]) => {
  const counts = new Map<string, number>()

  for (const labels of entries) {
    for (const label of new Set(labels)) counts.set(label, (counts.get(label) ?? 0) + 1)
  }

  const weight = (label: string) => Math.log(1 + entries.length / (counts.get(label) ?? 1))
  const measure = (labels: readonly string[]) =>
    Math.sqrt([...new Set(labels)].reduce((total, label) => total + weight(label) ** 2, 0))
  const typical = entries.reduce((total, labels) => total + measure(labels), 0) / Math.max(entries.length, 1)
  // An entry with one or two labels says little about itself, so it counts as a typical one.
  const length = (labels: readonly string[]) => Math.max(measure(labels), typical)

  /** Labels both entries carry, from the most to the least distinctive. */
  const shared = (left: readonly string[], right: readonly string[]): string[] => {
    const rightLabels = new Set(right)

    return [...new Set(left)].filter(label => rightLabels.has(label)).sort((a, b) => weight(b) - weight(a))
  }

  /** From 0 (nothing in common) up to 1 (the same labels). */
  const score = (left: readonly string[], right: readonly string[]): number => {
    const size = length(left) * length(right)

    if (size === 0) return 0

    const overlap = shared(left, right).reduce((total, label) => total + weight(label) ** 2, 0)

    // Two decimals: a hair's difference between two matches says less than which one is newer.
    return Number((overlap / size).toFixed(2))
  }

  return { score, shared }
}
