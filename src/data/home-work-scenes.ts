/**
 * The roles on the home work shelf and the drawing each one gets
 * (components/pages/home/MonoWorkScene.astro). A drawing counts out the role's first result,
 * so check it again whenever that result changes. The crowd has no number to count: its word and
 * its line come from `home.mono.work.crowd.*`.
 */
export type WorkScene = 'crowd' | 'dial' | 'launch' | 'skyline'

const scenes = new Map<string, WorkScene>([
  // 100 ticks: 35 before, 63 gained.
  ['smith-commerce', 'dial'],
  // Six stops on the way up, one for each month to launch.
  ['void', 'launch'],
  // A full arena: the platform served millions of fans.
  ['xgames', 'crowd'],
  // 40 lit windows become 60: 50% growth.
  ['pads', 'skyline']
])

export const getWorkScene = (id: string): WorkScene | undefined => scenes.get(id)
