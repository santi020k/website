import type { CollectionEntry } from 'astro:content'
import type { ImageMetadata } from 'astro'

import Aaronmgz from '@/assets/screens/aaronmgz-home.webp'
import AaronmgzPhone from '@/assets/screens/aaronmgz-phone.webp'
import AstroDoctor from '@/assets/screens/astro-doctor-home.webp'
import Auth from '@/assets/screens/auth-home.webp'
import BetweenContractions from '@/assets/screens/between-contractions-home.webp'
import BetweenContractionsPhone from '@/assets/screens/between-contractions-phone.webp'
import Coolstead from '@/assets/screens/coolstead-home.webp'
import DepBeacon from '@/assets/screens/dep-beacon-home.webp'
import Doppel from '@/assets/screens/doppel-home.webp'
import Edge from '@/assets/screens/edge-home.webp'
import EdgePhone from '@/assets/screens/edge-phone.webp'
import ElCulto from '@/assets/screens/el-culto-home.webp'
import ElCultoPhone from '@/assets/screens/el-culto-phone.webp'
import LumenDashboard from '@/assets/screens/lumen-ui-dashboard.webp'
import Og from '@/assets/screens/og-home.webp'
import OgPhone from '@/assets/screens/og-phone.webp'
import Pads from '@/assets/screens/pads-home.webp'
import Pawl from '@/assets/screens/pawl-home.webp'
import Quality from '@/assets/screens/quality-home.webp'
import QualityPhone from '@/assets/screens/quality-phone.webp'
import RoadScore from '@/assets/screens/roadscore-home.webp'
import RoadScorePhone from '@/assets/screens/roadscore-phone.webp'
import Theme from '@/assets/screens/santi020k-theme-home.webp'
import Site from '@/assets/screens/site-home.webp'
import SitePhone from '@/assets/screens/site-phone.webp'
import EslintBasic from '@/content/project/eslint-config-basic/npm.webp'
import EslintConfig from '@/content/project/eslint-config-santi020k/npm.webp'
import VoidHome from '@/content/project/void/home.webp'
import XGames from '@/content/project/xgames/body.webp'
import { projectIllustrations } from '@/data/project-illustrations'

interface ProjectImage {
  src: ImageMetadata
  alt: string
}

export type ProjectDetailCover =
  | { layout: 'illustration' | 'desktop'; primary: ProjectImage; companion?: never }
  | { layout: 'mobile'; primary: ProjectImage; companion?: ProjectImage }
  | { layout: 'responsive'; primary: ProjectImage; companion: ProjectImage }

const isPhoneScreen = ({ src }: ProjectImage) => src.height > src.width * 2

const screenCover = (primary: ProjectImage, second?: ProjectImage): ProjectDetailCover => {
  const mobile = isPhoneScreen(primary)
  if (second && isPhoneScreen(second)) {
    return { layout: mobile ? 'mobile' : 'responsive', primary, companion: second }
  }
  return { layout: mobile ? 'mobile' : 'desktop', primary }
}

// These projects have an existing capture outside the case study's preview gallery.
// Keep the selection separate from the artwork used for sharing and index cards.
interface Capture {
  src: ImageMetadata
  en: string
  es: string
}
const captures = new Map<string, Capture & { companion?: Capture }>([
  [
    'aaronmgz',
    {
      src: Aaronmgz,
      en: 'A little T. rex in a Santa hat holds a glowing star on Aarón’s Spanish Christmas page.',
      es: 'Un pequeño T. rex con gorro navideño sostiene una estrella en la portada de la primera Navidad de Aarón.',
      companion: {
        src: AaronmgzPhone,
        en: 'The English mobile layout puts the Christmas scene below the title.',
        es: 'La versión móvil en inglés muestra la escena navideña debajo del título.'
      }
    }
  ],
  [
    'astro-doctor',
    {
      src: AstroDoctor,
      en: 'Astro Doctor with a sample audit score and findings.',
      es: 'Astro Doctor con la puntuación y los resultados de una auditoría de ejemplo.'
    }
  ],
  [
    'auth',
    {
      src: Auth,
      en: 'The Auth home page with its connected apps.',
      es: 'Inicio de Auth con sus aplicaciones conectadas.'
    }
  ],
  [
    'between-contractions',
    {
      src: BetweenContractions,
      en: 'Between Contractions in light mode with an iPhone timer at 00:40.',
      es: 'Portada de Between Contractions en modo claro con el temporizador del iPhone en 00:40.',
      companion: {
        src: BetweenContractionsPhone,
        en: 'The Spanish web timer in dark mode, ready to start at 00:00.',
        es: 'Temporizador web en español en modo oscuro, listo para iniciar en 00:00.'
      }
    }
  ],
  [
    'coolstead',
    {
      src: Coolstead,
      en: 'Coolstead’s cooling module beside a temperature reading and a graph of recent changes.',
      es: 'Módulo de refrigeración de Coolstead junto a la temperatura y una gráfica de los cambios recientes.'
    }
  ],
  [
    'dep-beacon',
    {
      src: DepBeacon,
      en: 'A lighthouse illuminates the Dep Beacon homepage above a sample package manifest.',
      es: 'Un faro ilumina la portada de Dep Beacon sobre un ejemplo de un archivo de dependencias.'
    }
  ],
  [
    'doppel',
    {
      src: Doppel,
      en: 'Doppel shows two Chrome icons with separate badges for work and personal accounts.',
      es: 'Doppel muestra dos iconos de Chrome con distintivos para las cuentas de trabajo y personal.'
    }
  ],
  [
    'edge',
    {
      src: Edge,
      en: 'The dark Edge home page shows two white brackets around an orange diamond beside the introduction to Cloudflare Workers.',
      es: 'La portada oscura de Edge muestra dos corchetes blancos alrededor de un rombo naranja junto a la introducción a Cloudflare Workers.',
      companion: {
        src: EdgePhone,
        en: 'The light mobile page places the Edge mark below the quickstart and module links.',
        es: 'En el celular, la portada clara sitúa el logo de Edge debajo de los enlaces a la guía y a los módulos.'
      }
    }
  ],
  [
    'el-culto',
    {
      src: ElCulto,
      en: 'Fede and Lito beside “Más parches. Más parceros.” on the Spanish homepage.',
      es: 'Fede y Lito junto a «Más parches. Más parceros.» en la portada en español.',
      companion: {
        src: ElCultoPhone,
        en: 'The English mobile homepage reads “More plans. More friends.”',
        es: 'La portada en inglés para celulares con el lema «More plans. More friends.»'
      }
    }
  ],
  [
    'eslint-config-basic',
    { src: EslintBasic, en: 'The ESLint Config Basic package on npm.', es: 'El paquete ESLint Config Basic en npm.' }
  ],
  [
    'eslint-config-santi020k',
    {
      src: EslintConfig,
      en: 'The santi020k ESLint configuration on npm.',
      es: 'La configuración de ESLint de santi020k en npm.'
    }
  ],
  [
    'og',
    {
      src: Og,
      en: 'The OG redesign preview shows a generated product card beside the install command.',
      es: 'El adelanto del rediseño de OG muestra una tarjeta de producto junto al comando de instalación.',
      companion: {
        src: OgPhone,
        en: 'The mobile page stacks the example card below the installation steps.',
        es: 'La versión móvil sitúa la tarjeta de ejemplo debajo de los pasos de instalación.'
      }
    }
  ],
  [
    'pads',
    {
      src: Pads,
      en: 'PADS property search over a featured listing.',
      es: 'Buscador de inmuebles de PADS sobre una propiedad destacada.'
    }
  ],
  [
    'pawl',
    {
      src: Pawl,
      en: 'Pawl’s lime wheel above the install command and package manager tabs.',
      es: 'La rueda verde lima de Pawl sobre el comando de instalación y las pestañas de gestores de paquetes.'
    }
  ],
  [
    'quality',
    {
      src: Quality,
      en: 'Quality 3’s wordmark between lilac braces beside an example of a successful check.',
      es: 'El nombre de Quality 3 entre llaves lilas junto al ejemplo de una revisión exitosa.',
      companion: {
        src: QualityPhone,
        en: 'The mobile layout in light mode with the terminal output below the introduction.',
        es: 'Versión móvil en modo claro con el resultado de la terminal debajo de la introducción.'
      }
    }
  ],
  [
    'roadscore',
    {
      src: RoadScore,
      en: 'RoadScore’s redesign preview with a reward card and a three-player scoreboard in blue and lime.',
      es: 'Adelanto del rediseño de RoadScore con una carta de recompensa y el marcador de tres jugadores en azul y verde lima.',
      companion: {
        src: RoadScorePhone,
        en: 'A winding road leads to the New game button on the mobile start screen.',
        es: 'Una carretera sinuosa lleva al botón para iniciar una partida en la pantalla del teléfono.'
      }
    }
  ],
  [
    'santi020k-theme',
    {
      src: Theme,
      en: 'The theme home page with its dark violet artwork.',
      es: 'Inicio del tema con su ilustración en tonos violeta oscuro.'
    }
  ],
  [
    'site',
    {
      src: Site,
      en: 'The dark Site home page pairs its Astro introduction with a page icon framed by indigo outlines.',
      es: 'La portada oscura de Site muestra la introducción a Astro junto a un icono de página con contornos en tonos índigo.',
      companion: {
        src: SitePhone,
        en: 'The light mobile page places the Site mark below the quickstart and package links.',
        es: 'En el celular, la portada clara muestra el logo de Site debajo de los enlaces a la guía y a los paquetes.'
      }
    }
  ],
  [
    'void',
    {
      src: VoidHome,
      en: 'Void.GG with a selection of gameplay clips.',
      es: 'Void.GG con una selección de clips de partidas.'
    }
  ],
  [
    'xgames',
    { src: XGames, en: 'X Games home page featuring the Osaka event.', es: 'Inicio de X Games con el evento de Osaka.' }
  ]
])

export const getProjectDetailCover = ({ id, data }: CollectionEntry<'project'>): ProjectDetailCover | undefined => {
  const [first, second] = data.previews?.images ?? []
  if (first) {
    // Show the dark web workspace here. The gallery keeps the light version at full size.
    const primary = id === 'lumen-ui' ? { alt: first.alt, src: LumenDashboard } : first
    return screenCover(primary, second)
  }

  const capture = captures.get(id)
  if (capture) {
    const localize = (image: Capture) => ({ src: image.src, alt: image[data.contentLocale] })

    return screenCover(localize(capture), capture.companion && localize(capture.companion))
  }

  // Snake's landscape cover is the game itself. The other covers are identity artwork.
  if (id === 'snake' && data.coverImage?.horizontal) {
    return screenCover({ src: data.coverImage.horizontal, alt: data.coverImage.alt })
  }

  const illustration = projectIllustrations.get(id)
  if (!illustration) return undefined
  return { layout: 'illustration', primary: { src: illustration.src, alt: illustration[data.contentLocale] } }
}
