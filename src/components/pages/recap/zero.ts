import sharp from 'sharp'

// Sample the transparent brand cutout once at build time. Each cell stores
// a halftone level or the violet collar, never the source PNG.
export async function sampleZero() {
  const width = 216
  const pixels = await sharp('src/assets/brand/zero/portrait.png')
    .resize(width, width, { fit: 'contain', background: '#0000' })
    .extract({ left: 49, top: 2, width: 140, height: 116 })
    .ensureAlpha()
    .raw()
    .toBuffer()
  let cells = ''
  for (let i = 0; i < pixels.length; i += 4) {
    const red = pixels[i] ?? 0,
      green = pixels[i + 1] ?? 0,
      blue = pixels[i + 2] ?? 0,
      alpha = pixels[i + 3] ?? 0
    if (alpha < 100) cells += '.'
    else if (blue - green > 55 && blue - red > 32) cells += 'v'
    else cells += Math.round((red * 0.3 + green * 0.6 + blue * 0.1) / 17).toString(16)
  }
  return cells
}
