/**
 * Astro's Sharp service, plus crops around a focus point. Sharp only knows named positions
 * ("left", "top right"), so a `fit: 'cover'` image whose `position` is a pair of percentages, as in
 * CSS `object-position`, is cropped here first. Every other image goes straight to Astro's service.
 */
import type { LocalImageService } from 'astro'
import sharpService from 'astro/assets/services/sharp'
import sharp from 'sharp'

const focusPosition = /^(\d+(?:\.\d+)?)% (\d+(?:\.\d+)?)%$/u

interface Size {
  height: number
  width: number
}

/** The largest region of the target's shape inside the source, placed as `object-position` places it. */
export const getFocusCrop = (source: Size, target: Size, position: string) => {
  const match = focusPosition.exec(position)

  if (!match) return

  const scale = Math.min(source.width / target.width, source.height / target.height)
  const width = Math.min(source.width, Math.round(target.width * scale))
  const height = Math.min(source.height, Math.round(target.height * scale))
  const place = (free: number, percent: string | undefined) => Math.round((free * Math.min(100, Number(percent))) / 100)

  return { height, left: place(source.width - width, match[1]), top: place(source.height - height, match[2]), width }
}

const service: LocalImageService = {
  ...sharpService,
  async transform(input, options, config, logger) {
    const { fit, position } = options
    const height = Number(options.height)
    const width = Number(options.width)

    if (fit !== 'cover' || typeof position !== 'string' || !(height > 0) || !(width > 0)) {
      return sharpService.transform(input, options, config, logger)
    }

    const source = await sharp(input).metadata()
    const crop = getFocusCrop(source, { height, width }, position)

    if (!crop) return sharpService.transform(input, options, config, logger)

    // Lossless in between, so the picture is only compressed once.
    const cropped = await sharp(input).extract(crop).png({ compressionLevel: 0 }).toBuffer()

    return sharpService.transform(new Uint8Array(cropped), { ...options, position: undefined }, config, logger)
  }
}

export default service
