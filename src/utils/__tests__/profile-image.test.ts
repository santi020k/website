import { afterEach, describe, expect, test, vi } from 'vitest'

import { getProfileImageUrl } from '@/utils/profile-image'

const { getImage, portrait } = vi.hoisted(() => ({
  getImage: vi.fn<() => Promise<{ src: string }>>(),
  portrait: { format: 'webp', height: 2000, src: '/_astro/portrait.source.webp', width: 1600 }
}))

vi.mock('astro:assets', () => ({ getImage }))
vi.mock('@/assets/photos/home/santiago-with-son-smiling.webp', () => ({ default: portrait }))

afterEach(() => {
  getImage.mockReset()
})

describe('getProfileImageUrl', () => {
  test('optimizes the portrait as WebP at its full width', async () => {
    getImage.mockResolvedValue({ src: '/_astro/portrait.hash.webp' })

    await getProfileImageUrl(new URL('https://santi020k.com/'))

    expect(getImage).toHaveBeenCalledOnce()
    expect(getImage).toHaveBeenCalledWith({ format: 'webp', src: portrait, width: 1600 })
  })

  test('resolves the optimized path against the configured site', async () => {
    getImage.mockResolvedValue({ src: '/_astro/portrait.hash.webp' })

    await expect(getProfileImageUrl(new URL('https://preview.example/base/'))).resolves.toBe(
      'https://preview.example/_astro/portrait.hash.webp'
    )
  })

  test('falls back to the production origin without a site', async () => {
    getImage.mockResolvedValue({ src: '/_astro/portrait.hash.webp' })

    await expect(getProfileImageUrl(undefined)).resolves.toBe('https://santi020k.com/_astro/portrait.hash.webp')
  })

  test('keeps an absolute image URL from a remote image service', async () => {
    getImage.mockResolvedValue({ src: 'https://cdn.example/portrait.webp' })

    await expect(getProfileImageUrl(new URL('https://santi020k.com/'))).resolves.toBe(
      'https://cdn.example/portrait.webp'
    )
  })

  test('propagates an image service failure', async () => {
    getImage.mockRejectedValue(new Error('sharp missing'))

    await expect(getProfileImageUrl(undefined)).rejects.toThrow('sharp missing')
  })
})
