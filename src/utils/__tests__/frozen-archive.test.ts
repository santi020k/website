// @vitest-environment node
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import archives from '@santi020k/website-history/archives'
import {
  archiveDigest,
  frozenArchivePath,
  packArchive,
  readArchive,
  unpackArchive
} from '@santi020k/website-history/frozen'
import versions from '@santi020k/website-history/versions'
import { afterEach, describe, expect, test } from 'vitest'

const directories: string[] = []

const tempDirectory = async () => {
  const directory = await mkdtemp(join(tmpdir(), 'frozen-archive-'))

  directories.push(directory)

  return directory
}

afterEach(async () => {
  await Promise.all(directories.splice(0).map(directory => rm(directory, { recursive: true, force: true })))
})

const hasCaseSensitiveTemp = (() => {
  const probe = mkdtempSync(join(tmpdir(), 'frozen-archive-case-'))

  try {
    writeFileSync(join(probe, 'probe'), '')

    return !existsSync(join(probe, 'PROBE'))
  } finally {
    rmSync(probe, { recursive: true, force: true })
  }
})()

/** Packs the files from disk, unpacks them elsewhere and reads back what landed. */
const roundTrip = async (files: Record<string, string>) => {
  const source = await tempDirectory()

  for (const [path, contents] of Object.entries(files)) {
    mkdirSync(join(source, path, '..'), { recursive: true })
    writeFileSync(join(source, path), contents)
  }

  const { archive, files: packed } = await packArchive(source)
  const destination = await tempDirectory()
  const unpacked = unpackArchive(archive, destination)
  const restored = Object.fromEntries(
    Object.keys(files).map(path => [path, readFileSync(join(destination, path), 'utf8')])
  )

  return { packed, restored, unpacked }
}

describe('frozen archives', () => {
  test('round-trips files, including long nested paths', async () => {
    const files = {
      'index.html': '<!doctype html><title>v1</title>',
      'technologies/GitHub/index.html': 'GitHub',
      [`blog/${'nested-directory/'.repeat(8)}index.html`]: 'deep'
    }
    const { packed, restored, unpacked } = await roundTrip(files)

    expect(packed).toBe(3)
    expect(unpacked).toBe(3)
    expect(restored).toEqual(files)
  })

  // v1 holds case-only twins, which a case-insensitive disk (default macOS) cannot store side by side.
  test.runIf(hasCaseSensitiveTemp)('keeps case-only twins apart', async () => {
    const files = {
      'technologies/GitHub/index.html': 'GitHub',
      'technologies/Github/index.html': 'Github'
    }
    const { packed, restored, unpacked } = await roundTrip(files)

    expect(packed).toBe(2)
    expect(unpacked).toBe(2)
    expect(restored).toEqual(files)
  })

  test('packs the same files into the same bytes', async () => {
    const source = await tempDirectory()

    await writeFile(join(source, 'b.html'), 'b')
    await writeFile(join(source, 'a.html'), 'a')

    const first = await packArchive(source)
    const second = await packArchive(source)

    expect(archiveDigest(first.archive)).toBe(archiveDigest(second.archive))
    expect(readArchive(first.archive).map(entry => entry.path)).toEqual(['a.html', 'b.html'])
  })

  test('every archived era is a version, and only v5 still builds from source', () => {
    const ids = versions.map(({ id }) => id)

    expect(Object.keys(archives).every(id => ids.includes(id))).toBe(true)
    expect(ids.filter(id => !Object.hasOwn(archives, id))).toEqual(['v5'])
  })

  test.each(Object.keys(archives))('%s matches its recorded digest and file count', async id => {
    const archive = await readFile(frozenArchivePath(id))
    const recorded = archives[id as keyof typeof archives]

    expect(archiveDigest(archive)).toBe(recorded.sha256)
    expect(readArchive(archive)).toHaveLength(recorded.files)
  })
})
