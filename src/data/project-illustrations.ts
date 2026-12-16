import type { ImageMetadata } from 'astro'

import Aaronmgz from '@/assets/project-illustrations/aaronmgz.webp'
import Coolstead from '@/assets/project-illustrations/coolstead.webp'
import Datagran from '@/assets/project-illustrations/datagran.webp'
import Doppel from '@/assets/project-illustrations/doppel.webp'
import Justbit from '@/assets/project-illustrations/justbit.webp'
import Nebular from '@/assets/project-illustrations/nebular.webp'
import OpticPower from '@/assets/project-illustrations/optic-power.webp'
import ReactColombia from '@/assets/project-illustrations/react-js-colombia.webp'
import TedxMedellin from '@/assets/project-illustrations/tedx-medellin.webp'

// Original miniature scenes for stories without a product capture. These are
// illustrations of the work, separate from logos and screenshots of shipped interfaces.
export const projectIllustrations = new Map<string, { src: ImageMetadata; en: string; es: string }>([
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
      en: 'A model web page takes shape from cut paper and colored tiles on a studio worktable.',
      es: 'Una maqueta de una página web toma forma con recortes de papel y piezas de colores sobre una mesa de trabajo.'
    }
  ],
  [
    'nebular',
    {
      src: Nebular,
      en: 'A departure board hangs above blue seats overlooking a plane at the gate in a miniature airport.',
      es: 'En un aeropuerto en miniatura, un tablero de salidas cuelga sobre asientos azules con vista a un avión en la puerta de embarque.'
    }
  ],
  [
    'optic-power',
    {
      src: OpticPower,
      en: 'A teal joystick and six arcade buttons sit above the circuitry of a game controller.',
      es: 'Una palanca turquesa y seis botones de arcade se alzan sobre los circuitos de un mando de juego.'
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
    'tedx-medellin',
    {
      src: TedxMedellin,
      en: 'A spotlight falls on a microphone and a round red carpet in a miniature theater.',
      es: 'Un reflector ilumina un micrófono y una alfombra roja circular en un teatro en miniatura.'
    }
  ]
])
