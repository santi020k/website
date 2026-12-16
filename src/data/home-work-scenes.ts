/**
 * The roles on the home work shelf and the drawing each one gets
 * (components/pages/home/MonoWorkScene.astro). Every drawing counts out the role's first result,
 * so check it again whenever that result changes.
 */
export type WorkScene = 'dial' | 'launch' | 'ramp' | 'skyline'

const scenes = new Map<string, WorkScene>([
  // 100 ticks: 35 before, 63 gained.
  ['smith-commerce', 'dial'],
  // Six stops on the way up, one for each month to launch.
  ['void', 'launch'],
  // 56 pull requests on two walls, one for each codebase.
  ['xgames', 'ramp'],
  // 40 lit windows become 60: 50% growth.
  ['pads', 'skyline']
])

export const getWorkScene = (id: string): WorkScene | undefined => scenes.get(id)
