import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { archiveDigest, frozenArchivePath, packArchive } from '../../packages/website-history/frozen-archive.mjs'
import versions from '../../packages/website-history/versions.json' with { type: 'json' }

/**
 * Freezes a historical era: packs its built output (the `dist/` an archive app wrote with
 * the `/vN/` base and the website-history build hook) into
 * packages/website-history/archives/vN.tar.zst and records the digest that assembly checks.
 *
 * Usage: node scripts/js/freeze-website-archive.mjs v5 path/to/v5/dist
 */

const [id, source] = process.argv.slice(2)

if (!id || !source) throw new Error('Usage: node scripts/js/freeze-website-archive.mjs <id> <built-dist-directory>')

if (!versions.some(version => version.id === id)) {
  throw new Error(`${id} is not in packages/website-history/versions.json. Add the era there before freezing it.`)
}

const manifestPath = fileURLToPath(new URL('../../packages/website-history/archives.json', import.meta.url))
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
const { archive, files } = await packArchive(resolve(source))

await writeFile(frozenArchivePath(id), archive)

manifest[id] = { files, sha256: archiveDigest(archive) }

await writeFile(
  manifestPath,
  `${JSON.stringify(Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b))), null, 2)}\n`
)

console.log(`Froze ${id}: ${files} files, ${(archive.length / 1024 / 1024).toFixed(1)} MB`)
