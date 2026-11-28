import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, posix, relative, resolve, sep } from 'node:path'
import { constants, zstdCompressSync, zstdDecompressSync } from 'node:zlib'

import { archiveFiles } from './finalize-archive.mjs'

/*
 * A frozen era is the built output of its last source, stored as one reproducible
 * `.tar.zst`: ustar entries in path order, with fixed modes, owners and times, so
 * packing the same files always yields the same bytes. Only regular files are kept;
 * directories are implied by their paths.
 */

const block = 512
const encoder = new TextEncoder()
const decoder = new TextDecoder()

/** @param {Buffer} header @param {number} offset @param {number} length @param {string} value */
const writeText = (header, offset, length, value) => {
  const bytes = encoder.encode(value)

  if (bytes.length > length) throw new Error(`Archive header field is too long: ${value}`)

  header.set(bytes, offset)
}

/** @param {Buffer} header @param {number} offset @param {number} length @param {number} value */
const writeOctal = (header, offset, length, value) =>
  writeText(header, offset, length, `${value.toString(8).padStart(length - 1, '0')}\0`)

/** Splits a path into the ustar prefix and name fields. @param {string} path */
const splitPath = path => {
  if (encoder.encode(path).length <= 100) return { name: path, prefix: '' }

  for (let index = path.indexOf('/'); index !== -1; index = path.indexOf('/', index + 1)) {
    const prefix = path.slice(0, index)
    const name = path.slice(index + 1)

    if (encoder.encode(prefix).length <= 155 && encoder.encode(name).length <= 100) return { name, prefix }
  }

  throw new Error(`Archive path is too long for ustar: ${path}`)
}

/** @param {string} path @param {number} size */
const fileHeader = (path, size) => {
  const header = Buffer.alloc(block)
  const { name, prefix } = splitPath(path)

  writeText(header, 0, 100, name)

  writeOctal(header, 100, 8, 0o644)

  writeOctal(header, 108, 8, 0)

  writeOctal(header, 116, 8, 0)

  writeOctal(header, 124, 12, size)

  writeOctal(header, 136, 12, 0)

  header.fill(0x20, 148, 156)

  writeText(header, 156, 1, '0')

  writeText(header, 257, 6, 'ustar\0')

  writeText(header, 263, 2, '00')

  writeText(header, 345, 155, prefix)

  const checksum = header.reduce((sum, byte) => sum + byte, 0)

  writeText(header, 148, 8, `${checksum.toString(8).padStart(6, '0')}\0 `)

  return header
}

/** @param {string} a @param {string} b */
const compareCodeUnits = (a, b) => {
  if (a === b) return 0

  return a < b ? -1 : 1
}

/** @param {string} path */
const assertSafePath = path => {
  const segments = path.split('/')

  if (
    !path ||
    path.startsWith('/') ||
    path.includes('\\') ||
    segments.some(segment => segment === '' || segment === '.' || segment === '..')
  ) {
    throw new Error(`Unsafe archive path: ${path}`)
  }
}

/**
 * Packs a built site into a reproducible `.tar.zst` buffer.
 * @param {string} directory
 * @returns {Promise<{ archive: Buffer, files: number }>}
 */
export const packArchive = async directory => {
  const paths = (await archiveFiles(directory))
    .map(file => relative(directory, file).split(sep).join(posix.sep))
    // Code-unit order, not locale order, so every machine packs the same sequence.
    .sort(compareCodeUnits)

  /** @type {Buffer[]} */
  const chunks = []

  // Read one file at a time, in path order: an era has thousands of files, and the entries
  // must follow that order anyway.
  for (const path of paths) {
    assertSafePath(path)

    const contents = readFileSync(resolve(directory, path))

    chunks.push(fileHeader(path, contents.length), contents, Buffer.alloc((block - (contents.length % block)) % block))
  }

  chunks.push(Buffer.alloc(block * 2))

  const archive = zstdCompressSync(Buffer.concat(chunks), {
    params: {
      [constants.ZSTD_c_compressionLevel]: 19,
      [constants.ZSTD_c_enableLongDistanceMatching]: 1,
      [constants.ZSTD_c_windowLog]: 27
    }
  })

  return { archive, files: paths.length }
}

/**
 * Lists the files of a `.tar.zst` buffer without writing them.
 * @param {Buffer} archive
 * @returns {{ path: string, contents: Buffer }[]}
 */
export const readArchive = archive => {
  const tar = zstdDecompressSync(archive, { params: { [constants.ZSTD_d_windowLogMax]: 27 } })
  /** @type {{ path: string, contents: Buffer }[]} */
  const entries = []

  for (let offset = 0; offset + block <= tar.length; ) {
    const header = tar.subarray(offset, offset + block)

    if (header.every(byte => byte === 0)) break

    const field = (/** @type {number} */ at, /** @type {number} */ width) =>
      decoder.decode(header.subarray(at, at + width)).replace(/\0.*$/su, '')
    const name = field(0, 100)
    const prefix = field(345, 155)
    const path = prefix ? `${prefix}/${name}` : name
    const size = Number.parseInt(field(124, 12).trim() || '0', 8)
    const type = field(156, 1)
    const stored = Number.parseInt(field(148, 8).trim(), 8)
    const actual = header.reduce((sum, byte, index) => sum + (index >= 148 && index < 156 ? 0x20 : byte), 0)

    if (stored !== actual) throw new Error(`Archive header checksum mismatch: ${path}`)

    if (type !== '0' && type !== '') throw new Error(`Unsupported archive entry type "${type}": ${path}`)

    assertSafePath(path)

    const start = offset + block

    entries.push({ path, contents: tar.subarray(start, start + size) })

    offset = start + Math.ceil(size / block) * block
  }

  return entries
}

/**
 * Writes the files of a `.tar.zst` buffer into a directory.
 * @param {Buffer} archive
 * @param {string} destination
 * @returns {number} The number of files written.
 */
export const unpackArchive = (archive, destination) => {
  const entries = readArchive(archive)

  for (const { path, contents } of entries) {
    const target = resolve(destination, ...path.split('/'))
    const inside = relative(destination, target)

    if (inside === '' || inside === '..' || inside.startsWith(`..${sep}`) || isAbsolute(inside))
      throw new Error(`Archive entry escapes its destination: ${path}`)

    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, contents)
  }

  return entries.length
}

/** @param {Buffer} archive */
export const archiveDigest = archive => createHash('sha256').update(archive).digest('hex')

export const frozenArchiveDirectory = join(import.meta.dirname, 'archives')

/** @param {string} id */
export const frozenArchivePath = id => join(frozenArchiveDirectory, `${id}.tar.zst`)
