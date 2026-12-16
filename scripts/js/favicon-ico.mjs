const HEADER_BYTES = 6
const ENTRY_BYTES = 16

/**
 * Store each PNG at its native resolution so a browser can choose its tab size.
 * @param {{ png: Buffer, size: number }[]} images
 * @returns {Buffer}
 */
export const encodePngIco = images => {
  if (!images.length) throw new RangeError('An ICO needs at least one image')

  const directory = Buffer.alloc(HEADER_BYTES + ENTRY_BYTES * images.length)
  let offset = directory.length

  directory.writeUInt16LE(1, 2)
  directory.writeUInt16LE(images.length, 4)

  for (const [index, { png, size }] of images.entries()) {
    if (!Buffer.isBuffer(png)) throw new TypeError('ICO source must be a PNG buffer')

    if (!Number.isInteger(size) || size < 1 || size > 256) {
      throw new RangeError('ICO size must be an integer between 1 and 256')
    }

    const entry = HEADER_BYTES + index * ENTRY_BYTES
    const encodedSize = size === 256 ? 0 : size

    directory.writeUInt8(encodedSize, entry)
    directory.writeUInt8(encodedSize, entry + 1)
    directory.writeUInt16LE(1, entry + 4)
    directory.writeUInt16LE(32, entry + 6)
    directory.writeUInt32LE(png.length, entry + 8)
    directory.writeUInt32LE(offset, entry + 12)

    offset += png.length
  }

  return Buffer.concat([directory, ...images.map(image => image.png)])
}
