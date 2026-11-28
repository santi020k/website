// @vitest-environment node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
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

describe('frozen archives', () => {
  test('round-trips files, including case-only twins and long nested paths', async () => {
    const source = await tempDirectory()
    const longPath = `blog/${'nested-directory/'.repeat(8)}index.html`
    const files: Record<string, string> = {
      'index.html': '<!doctype html><title>v1</title>',
      'technologies/GitHub/index.html': 'GitHub',
      'technologies/Github/index.html': 'Github',
      [longPath]: 'deep'
    }

    for (const [path, contents] of Object.entries(files)) {
      mkdirSync(join(source, path, '..'), { recursive: true })
      writeFileSync(join(source, path), contents)
    }

    const { archive, files: count } = await packArchive(source)
    const destination = await tempDirectory()

    expect(count).toBe(4)
    expect(unpackArchive(archive, destination)).toBe(4)

    for (const [path, contents] of Object.entries(files)) {
      expect(readFileSync(join(destination, path), 'utf8')).toBe(contents)
    }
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
