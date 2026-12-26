import { getImage } from 'astro:assets'
import ProfilePortrait from '@/assets/photos/home/santiago-with-son-smiling.webp'

/** The portrait that every Person node in the structured data names, so the pages agree on one image. */
export const getProfileImageUrl = async (site: URL | undefined): Promise<string> => {
  const { src } = await getImage({ format: 'webp', src: ProfilePortrait, width: ProfilePortrait.width })

  return new URL(src, site ?? 'https://santi020k.com/').href
}
