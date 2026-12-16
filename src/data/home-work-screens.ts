/**
 * The product screens behind each role on the home work shelf (components/pages/home/MonoWork.astro).
 * `front` is the work itself; `back` stands behind it: the storefront it replaced, or a second
 * page of the same product. A role without an entry shows its app tile instead.
 */
import type { ImageMetadata } from 'astro'
import Pads from '@/assets/screens/pads-home.webp'
import MarconeAfter from '@/content/project/smith-commerce/after.webp'
import MarconeBefore from '@/content/project/smith-commerce/before.webp'
import VoidGames from '@/content/project/void/body.webp'
import VoidHome from '@/content/project/void/home.webp'
import XGames from '@/content/project/xgames/body.webp'

export interface WorkScreens {
  back?: ImageMetadata
  front: ImageMetadata
}

const screens = new Map<string, WorkScreens>([
  ['pads', { front: Pads }],
  ['smith-commerce', { back: MarconeBefore, front: MarconeAfter }],
  ['void', { back: VoidHome, front: VoidGames }],
  ['xgames', { front: XGames }]
])

export const getWorkScreens = (id: string): WorkScreens | undefined => screens.get(id)
