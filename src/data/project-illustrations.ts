import type { ImageMetadata } from 'astro'

import Aaronmgz from '@/assets/project-illustrations/aaronmgz.webp'
import Coolstead from '@/assets/project-illustrations/coolstead.webp'
import Datagran from '@/assets/project-illustrations/datagran.webp'
import Doppel from '@/assets/project-illustrations/doppel.webp'
import Justbit from '@/assets/project-illustrations/justbit.webp'
import Nebular from '@/assets/project-illustrations/nebular.webp'
import OpticPower from '@/assets/project-illustrations/optic-power.webp'
import Pads from '@/assets/project-illustrations/pads.webp'
import ReactColombia from '@/assets/project-illustrations/react-js-colombia.webp'
import SmithCommerce from '@/assets/project-illustrations/smith-commerce.webp'
import TedxMedellin from '@/assets/project-illustrations/tedx-medellin.webp'
import Void from '@/assets/project-illustrations/void.webp'
import XGames from '@/assets/project-illustrations/xgames.webp'

interface ProjectIllustration {
  src: ImageMetadata
  en: string
  es: string
  /** Where the subject and its logo stand across the picture, from 0 (left) to 100 (right), for tall crops. */
  focus?: number
}

// Original miniature scenes: illustrations of the work, separate from logos and screenshots of
// shipped interfaces. A role in this map leads with its scene on /work/ and /about/; without one it
// keeps its cover. A case study opens with its plain scene only when it has no product capture.
export const projectIllustrations = new Map<string, ProjectIllustration>([
  [
    'aaronmgz',
    {
      src: Aaronmgz,
      en: 'A little sailboat carries letters tied with red string across moonlit waves.',
      es: 'Un pequeño velero lleva cartas atadas con un hilo rojo entre olas iluminadas por la luna.'
    }
  ],
  [
    'coolstead',
    {
      src: Coolstead,
      en: 'A ribbon of air changes from orange to lilac as it passes over a cooling fan.',
      es: 'Una corriente de aire pasa del naranja al lila al cruzar un ventilador.'
    }
  ],
  [
    'datagran',
    {
      src: Datagran,
      focus: 80,
      en: 'Marbles follow brass tracks around a rising chart of green glass bars.',
      es: 'Unas canicas recorren rieles de latón alrededor de una gráfica ascendente de barras de vidrio verde.'
    }
  ],
  [
    'doppel',
    {
      src: Doppel,
      en: 'Two purple folders with different badges keep a landscape photo and work papers separate.',
      es: 'Dos carpetas moradas con distintivos diferentes separan una foto de paisaje de los documentos de trabajo.'
    }
  ],
  [
    'justbit',
    {
      src: Justbit,
      focus: 58,
      en: 'A model web page takes shape from cut paper and colored tiles on a studio worktable.',
      es: 'Una maqueta de una página web toma forma con recortes de papel y piezas de colores sobre una mesa de trabajo.'
    }
  ],
  [
    'nebular',
    {
      src: Nebular,
      focus: 72,
      en: 'A departure board hangs above blue seats overlooking a plane at the gate in a miniature airport.',
      es: 'En un aeropuerto en miniatura, un tablero de salidas cuelga sobre asientos azules con vista a un avión en la puerta de embarque.'
    }
  ],
  [
    'optic-power',
    {
      src: OpticPower,
      focus: 24,
      en: 'A teal joystick and six arcade buttons sit above the circuitry of a game controller.',
      es: 'Una palanca turquesa y seis botones de arcade se alzan sobre los circuitos de un mando de juego.'
    }
  ],
  [
    'pads',
    {
      src: Pads,
      focus: 72,
      en: 'A model hillside villa with lit windows and a small pool stands on layers of plum and pink felt at dusk.',
      es: 'Una maqueta de una villa con ventanas iluminadas y una pequeña piscina se alza sobre capas de fieltro ciruela y rosa al atardecer.'
    }
  ],
  [
    'react-js-colombia',
    {
      src: ReactColombia,
      en: 'Yellow chairs surround a table with open laptops on a miniature terrace overlooking Medellín.',
      es: 'Sillas amarillas rodean una mesa con portátiles abiertos en una terraza en miniatura con vista a Medellín.'
    }
  ],
  [
    'smith-commerce',
    {
      src: SmithCommerce,
      focus: 88,
      en: 'An orange conveyor carries a copper fitting, a brass valve and a steel gear through a miniature parts warehouse.',
      es: 'Una banda transportadora naranja lleva un conector de cobre, una válvula de latón y un engranaje de acero por un almacén de repuestos en miniatura.'
    }
  ],
  [
    'tedx-medellin',
    {
      src: TedxMedellin,
      focus: 64,
      en: 'A spotlight falls on a microphone and a round red carpet in a miniature theater.',
      es: 'Un reflector ilumina un micrófono y una alfombra roja circular en un teatro en miniatura.'
    }
  ],
  [
    'void',
    {
      src: Void,
      focus: 48,
      en: 'A dark model rocket lifts off from its launch pad on glowing violet cotton smoke under a passing comet.',
      es: 'Un cohete oscuro en miniatura despega de su plataforma sobre humo de algodón violeta bajo un cometa.'
    }
  ],
  [
    'xgames',
    {
      src: XGames,
      focus: 76,
      en: 'A skateboard hangs in the air above a red miniature halfpipe lit by stadium floodlights.',
      es: 'Una patineta queda suspendida en el aire sobre una rampa roja en miniatura iluminada por reflectores de estadio.'
    }
  ]
])

const signs = import.meta.glob<{ default: ImageMetadata }>('../assets/project-illustrations/{signed,lights}/*.webp', {
  eager: true
})
const sign = (folder: 'lights' | 'signed', id: string) =>
  signs[`../assets/project-illustrations/${folder}/${id}.webp`]?.default

/** The scene with the role's own logo file placed on one of its objects, or the plain scene without one. */
export const getSignedScene = (id: string): ImageMetadata | undefined =>
  sign('signed', id) ?? projectIllustrations.get(id)?.src

/** Only that logo, on a transparent picture the size of the scene, so /about/ can light it over the plain one. */
export const getSceneLight = (id: string): ImageMetadata | undefined => sign('lights', id)
