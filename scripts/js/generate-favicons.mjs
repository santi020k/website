import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

import { encodePngIco } from './favicon-ico.mjs'

/** @param {string} name */
const output = name => fileURLToPath(new URL(`../../public/${name}`, import.meta.url))
const mark = new URL(import.meta.resolve('@santi020k/theme/assets/logos/logo-square.svg'))
const favicon = new URL(import.meta.resolve('@santi020k/theme/assets/favicons/favicon.svg'))

/**
 * Render from the vector at each target size. The small master has a wider channel
 * between the strokes and a pixel-aligned cursor at both browser sizes.
 * @param {Buffer} source
 * @param {number} size
 * @param {boolean} [small]
 */
const render = (source, size, small = false) => {
  const density = Math.ceil((72 * size * (small ? 30 : 4)) / 80)

  return sharp(source, { density }).resize(size, size, { kernel: small ? 'linear' : 'lanczos3' })
}

const main = async () => {
  await mkdir(output('icons/'), { recursive: true })

  const [square, tab] = await Promise.all([readFile(mark), readFile(favicon)])
  const [small, standard, large] = await Promise.all([
    render(tab, 16, true).png().toBuffer(),
    render(tab, 32, true).png().toBuffer(),
    render(tab, 48, true).png().toBuffer()
  ])
  const ico = encodePngIco([
    { png: small, size: 16 },
    { png: standard, size: 32 },
    { png: large, size: 48 }
  ])

  // iOS supplies its own mask. Extend the tile color all the way into the corners.
  const touch = render(Buffer.from(square.toString().replace('rx="18"', 'rx="0"')), 180)

  await Promise.all([
    writeFile(output('favicon.svg'), tab),
    writeFile(output('favicon-16x16.png'), small),
    writeFile(output('favicon-32x32.png'), standard),
    writeFile(output('favicon.ico'), ico),
    sharp(standard).webp({ lossless: true }).toFile(output('favicon.webp')),
    touch.clone().png().toFile(output('apple-touch-icon.png')),
    touch.webp({ lossless: true }).toFile(output('apple-touch-icon.webp')),
    ...[192, 512].map(size =>
      render(square, size)
        .webp({ lossless: true })
        .toFile(output(`icons/icon-${size}.webp`))
    )
  ])
}

await main()
