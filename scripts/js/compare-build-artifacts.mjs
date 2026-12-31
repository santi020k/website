// Compares two built sites file by file, for example a local `dist/` with the `dist` artifact of a
// pull request build or a downloaded staging build:
//
//   node scripts/js/compare-build-artifacts.mjs <base-dir> <candidate-dir> [--ignore <path>]...
//
// It only reads both directories. Files that change on every build are skipped: release.json names
// the commit and security.txt carries a build-relative Expires date. The exit code is 0 when the
// builds match, 1 when they differ and 2 on a usage error.
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative, resolve, sep } from 'node:path'

export const volatileFiles = ['release.json', '.well-known/security.txt']

/**
 * @typedef {Map<string, string>} ArtifactManifest Relative POSIX path to SHA-256.
 * @typedef {{ added: string[], removed: string[], changed: string[] }} ArtifactDiff
 */

/**
 * @param {string} root
 * @returns {Promise<ArtifactManifest>}
 */
export const hashTree = async root => {
  /** @type {ArtifactManifest} */
  const manifest = new Map()
  const entries = await readdir(root, { recursive: true, withFileTypes: true })

  const hashEntry = async (/** @type {import('node:fs').Dirent} */ entry) => {
    if (!entry.isFile()) return

    const path = join(entry.parentPath, entry.name)
    const key = relative(root, path).split(sep).join('/')

    manifest.set(
      key,
      createHash('sha256')
        .update(await readFile(path))
        .digest('hex')
    )
  }

  // Limit open files on large sites.
  const pending = entries.values()
  const worker = async () => {
    const entry = pending.next()

    if (!entry.done) {
      await hashEntry(entry.value)
      await worker()
    }
  }

  await Promise.all(Array.from({ length: 8 }, worker))

  return manifest
}

/**
 * @param {ArtifactManifest} base
 * @param {ArtifactManifest} candidate
 * @param {string[]} ignore
 * @returns {ArtifactDiff}
 */
export const compareManifests = (base, candidate, ignore = volatileFiles) => {
  const skipped = new Set(ignore)

  /** @type {ArtifactDiff} */
  const diff = { added: [], removed: [], changed: [] }

  for (const [path, hash] of base) {
    if (skipped.has(path)) continue

    const other = candidate.get(path)

    if (other === undefined) diff.removed.push(path)
    else if (other !== hash) diff.changed.push(path)
  }

  for (const path of candidate.keys()) if (!skipped.has(path) && !base.has(path)) diff.added.push(path)

  for (const list of Object.values(diff)) list.sort()

  return diff
}

/**
 * @param {ArtifactDiff} diff
 * @param {number} limit Paths listed per group.
 * @returns {string}
 */
export const renderDiff = (diff, limit = 50) => {
  const total = diff.added.length + diff.removed.length + diff.changed.length

  if (total === 0) return 'The builds match, apart from the files that change on every build.'

  /** @type {string[]} */
  const lines = [`${total} files differ.`]

  for (const [label, paths] of Object.entries({ Added: diff.added, Removed: diff.removed, Changed: diff.changed })) {
    if (paths.length === 0) continue

    lines.push(`${label} (${paths.length}):`, ...paths.slice(0, limit).map(path => `  ${path}`))

    if (paths.length > limit) lines.push(`  … and ${paths.length - limit} more`)
  }

  return lines.join('\n')
}

/**
 * @param {string[]} args
 * @returns {{ base: string, candidate: string, ignore: string[] } | undefined}
 */
export const parseArgs = args => {
  /** @type {string[]} */
  const dirs = []
  const ignore = [...volatileFiles]

  for (let index = 0; index < args.length; index++) {
    const arg = args[index]

    if (arg === '--ignore') {
      const value = args[++index]

      if (!value) return

      ignore.push(value)
    } else if (arg !== undefined) dirs.push(arg)
  }

  const [base, candidate] = dirs

  return dirs.length === 2 && base && candidate ? { base, candidate, ignore } : undefined
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const options = parseArgs(process.argv.slice(2))

  if (options) {
    const [base, candidate] = await Promise.all([hashTree(options.base), hashTree(options.candidate)])
    const diff = compareManifests(base, candidate, options.ignore)

    console.log(renderDiff(diff))
    process.exitCode = diff.added.length + diff.removed.length + diff.changed.length === 0 ? 0 : 1
  } else {
    console.error('Usage: node scripts/js/compare-build-artifacts.mjs <base-dir> <candidate-dir> [--ignore <path>]...')
    process.exitCode = 2
  }
}
