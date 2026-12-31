import type { CollectionEntry } from 'astro:content'
import type { ImageMetadata } from 'astro'

import Aaronmgz from '@/assets/screens/aaronmgz-home.webp'
import AaronmgzPhone from '@/assets/screens/aaronmgz-phone.webp'
import AstroDoctor from '@/assets/screens/astro-doctor-home.webp'
import AstroDoctorPhone from '@/assets/screens/astro-doctor-phone.webp'
import Auth from '@/assets/screens/auth-home.webp'
import AuthPhone from '@/assets/screens/auth-phone.webp'
import BetweenContractions from '@/assets/screens/between-contractions-home.webp'
import BetweenContractionsPhone from '@/assets/screens/between-contractions-phone.webp'
import BetweenContractionsWatch from '@/assets/screens/between-contractions-watch.webp'
import Commitprompt from '@/assets/screens/commitprompt-home.webp'
import CommitpromptPhone from '@/assets/screens/commitprompt-phone.webp'
import Coolstead from '@/assets/screens/coolstead-home.webp'
import CoolsteadPhone from '@/assets/screens/coolstead-phone.webp'
import DepBeacon from '@/assets/screens/dep-beacon-home.webp'
import DepBeaconPhone from '@/assets/screens/dep-beacon-phone.webp'
import Doppel from '@/assets/screens/doppel-home.webp'
import DoppelPhone from '@/assets/screens/doppel-phone.webp'
import Edge from '@/assets/screens/edge-home.webp'
import EdgePhone from '@/assets/screens/edge-phone.webp'
import ElCulto from '@/assets/screens/el-culto-home.webp'
import ElCultoPhone from '@/assets/screens/el-culto-phone.webp'
import EslintBasic from '@/assets/screens/eslint-config-basic-home.webp'
import EslintBasicPhone from '@/assets/screens/eslint-config-basic-phone.webp'
import LumenDots from '@/assets/screens/lumen-dots-home.webp'
import LumenDotsPhone from '@/assets/screens/lumen-dots-phone.webp'
import LumenUi from '@/assets/screens/lumen-ui-home.webp'
import LumenUiPhone from '@/assets/screens/lumen-ui-phone.webp'
import Og from '@/assets/screens/og-home.webp'
import OgPhone from '@/assets/screens/og-phone.webp'
import Pads from '@/assets/screens/pads-home.webp'
import Pawl from '@/assets/screens/pawl-home.webp'
import PawlPhone from '@/assets/screens/pawl-phone.webp'
import PostLens from '@/assets/screens/postlens-home.webp'
import Quality from '@/assets/screens/quality-home.webp'
import QualityPhone from '@/assets/screens/quality-phone.webp'
import ReactColombia from '@/assets/screens/react-js-colombia-home.webp'
import ReactColombiaPhone from '@/assets/screens/react-js-colombia-phone.webp'
import RoadScore from '@/assets/screens/roadscore-home.webp'
import RoadScorePhone from '@/assets/screens/roadscore-phone.webp'
import Theme from '@/assets/screens/santi020k-theme-home.webp'
import ThemePhone from '@/assets/screens/santi020k-theme-phone.webp'
import Site from '@/assets/screens/site-home.webp'
import SitePhone from '@/assets/screens/site-phone.webp'
import Snake from '@/assets/screens/snake-home.webp'
import Tilde from '@/assets/screens/tilde-home.webp'
import TildePhone from '@/assets/screens/tilde-phone.webp'
import Vdiff from '@/assets/screens/vdiff-home.webp'
import VdiffPhone from '@/assets/screens/vdiff-phone.webp'
import Way from '@/assets/screens/way-home.webp'
import WayPhone from '@/assets/screens/way-phone.webp'
import EslintConfig from '@/content/project/eslint-config-santi020k/npm.webp'
import PostLensEditor from '@/content/project/postlens/preview-editor.webp'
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
  | { layout: 'responsive'; primary: ProjectImage; companion: ProjectImage; watch?: ImageMetadata | undefined }

const isPhoneScreen = ({ src }: ProjectImage) => src.height > src.width * 2

const screenCover = (primary: ProjectImage, second?: ProjectImage): ProjectDetailCover => {
  const mobile = isPhoneScreen(primary)
  if (second && isPhoneScreen(second)) {
    return { layout: mobile ? 'mobile' : 'responsive', primary, companion: second }
  }
  return { layout: mobile ? 'mobile' : 'desktop', primary }
}

// The scene that introduces each project: its website on a desktop beside its app, or the same
// website on a phone (src/assets/screens/README.md). It takes precedence over the case study's
// preview gallery, and stays separate from the artwork used for sharing and index cards.
interface Capture {
  src: ImageMetadata
  en: string
  es: string
}
const captures = new Map<string, Capture & { companion?: Capture; watch?: ImageMetadata }>([
  [
    'aaronmgz',
    {
      src: Aaronmgz,
      en: 'A little T. rex in a Santa hat holds a glowing star on Aarón’s Spanish Christmas page.',
      es: 'Un pequeño T. rex con gorro navideño sostiene una estrella en la portada de la primera Navidad de Aarón.',
      companion: {
        src: AaronmgzPhone,
        en: 'The Spanish mobile page puts the Christmas scene between the title and the buttons.',
        es: 'La versión móvil en español muestra la escena navideña entre el título y los botones.'
      }
    }
  ],
  [
    'astro-doctor',
    {
      src: AstroDoctor,
      en: 'Astro Doctor with a sample audit score and findings.',
      es: 'Astro Doctor con la puntuación y los resultados de una auditoría de ejemplo.',
      companion: {
        src: AstroDoctorPhone,
        en: 'The light mobile page stacks the sample audit below the scan command.',
        es: 'La versión móvil clara muestra la auditoría de ejemplo debajo del comando.'
      }
    }
  ],
  [
    'auth',
    {
      src: Auth,
      en: 'Auth’s home page shows one shared policy threaded to two apps that keep separate identities.',
      es: 'La portada de Auth muestra una política compartida conectada a dos aplicaciones con identidades separadas.',
      companion: {
        src: AuthPhone,
        en: 'The light mobile page puts the shared policy below the headline and the main link.',
        es: 'La versión móvil clara sitúa la política compartida debajo del título y el enlace principal.'
      }
    }
  ],
  [
    'between-contractions',
    {
      src: BetweenContractions,
      en: 'Between Contractions in dark mode with an iPhone timer at 00:39.',
      es: 'Portada de Between Contractions en modo oscuro con el temporizador del iPhone en 00:39.',
      companion: {
        src: BetweenContractionsPhone,
        en: 'The iPhone app in light mode, ready to start at 00:00 with no contractions recorded.',
        es: 'La aplicación para iPhone en modo claro, lista para iniciar en 00:00 y sin contracciones registradas.'
      },
      watch: BetweenContractionsWatch
    }
  ],
  [
    'commitprompt',
    {
      src: Commitprompt,
      en: 'Commitprompt’s home page reads “Write the commit. Not the syntax.” beside a yellow commit ring that opens into prompt chevrons.',
      es: 'La portada de Commitprompt con el lema «Write the commit. Not the syntax.» junto a un anillo de commit amarillo que se abre en símbolos de terminal.',
      companion: {
        src: CommitpromptPhone,
        en: 'The bright yellow mobile page puts the install command above the first choices of the sample prompt.',
        es: 'La versión móvil, en amarillo intenso, sitúa el comando de instalación sobre las primeras opciones del ejemplo.'
      }
    }
  ],
  [
    'coolstead',
    {
      src: Coolstead,
      en: 'Coolstead’s home page shows a copper blower behind the menu bar popover with an example reading of 52°C.',
      es: 'La portada de Coolstead muestra un ventilador de cobre detrás del panel de la barra de menús, con una lectura de ejemplo de 52 °C.',
      companion: {
        src: CoolsteadPhone,
        en: 'The light mobile page stacks the install options above the menu bar popover.',
        es: 'La versión móvil clara sitúa las opciones de instalación sobre el panel de la barra de menús.'
      }
    }
  ],
  [
    'dep-beacon',
    {
      src: DepBeacon,
      en: 'A lighthouse illuminates the Dep Beacon homepage above a sample package manifest.',
      es: 'Un faro ilumina la portada de Dep Beacon sobre un ejemplo de un archivo de dependencias.',
      companion: {
        src: DepBeaconPhone,
        en: 'On a phone in light mode, the lighthouse stands in daylight above the sample manifest.',
        es: 'En el celular, en modo claro, el faro aparece de día sobre el archivo de ejemplo.'
      }
    }
  ],
  [
    'doppel',
    {
      src: Doppel,
      en: 'Doppel’s home page shows two large Chrome icons with Work and Personal badges in the Dock, in front of a window for each account.',
      es: 'La portada de Doppel muestra en el Dock dos iconos grandes de Chrome con los distintivos «Work» y «Personal», delante de una ventana para cada cuenta.',
      companion: {
        src: DoppelPhone,
        en: 'On a phone, the two badged Chrome icons sit below the Homebrew command.',
        es: 'En el celular, los dos iconos de Chrome con distintivo aparecen debajo del comando de Homebrew.'
      }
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
    {
      src: EslintBasic,
      en: 'The ESLint Config Basic site reads “Less setup. Clearer feedback.” beside the two lines of configuration it needs.',
      es: 'El sitio de ESLint Config Basic con el lema «Less setup. Clearer feedback.» junto a las dos líneas de configuración que necesita.',
      companion: {
        src: EslintBasicPhone,
        en: 'The same page in light mode on a phone, with the link to Pawl above the configuration.',
        es: 'La misma página en modo claro en un celular, con el enlace a Pawl encima de la configuración.'
      }
    }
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
    'lumen-dots',
    {
      src: LumenDots,
      en: 'Orange and violet particles spell out Lumen Dots inside a swirling cloud.',
      es: 'Partículas naranjas y violetas forman el nombre Lumen Dots dentro de un remolino.',
      companion: {
        src: LumenDotsPhone,
        en: 'On a phone, the particles form the same name on two lines.',
        es: 'En el celular, las partículas forman el mismo nombre en dos líneas.'
      }
    }
  ],
  [
    'lumen-ui',
    {
      src: LumenUi,
      en: 'The Lumen UI home page reads “The UI library built for AI.” above a request to a coding agent and the dashboard it describes.',
      es: 'La portada de Lumen UI con el lema «The UI library built for AI.» sobre una petición a un agente de código y el panel que describe.',
      companion: {
        src: LumenUiPhone,
        en: 'The same page in light mode on a phone, with the request to the agent below the install command.',
        es: 'La misma página en modo claro en un celular, con la petición al agente debajo del comando de instalación.'
      }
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
      es: 'La rueda verde lima de Pawl sobre el comando de instalación y las pestañas de gestores de paquetes.',
      companion: {
        src: PawlPhone,
        en: 'The mobile page stacks the lime wheel and the install command below the introduction.',
        es: 'La versión móvil sitúa la rueda verde lima y el comando de instalación debajo de la introducción.'
      }
    }
  ],
  [
    'postlens',
    {
      src: PostLens,
      en: 'The PostLens home page reads “Find the photo worth posting.” beside an iPhone gallery of scored photos.',
      es: 'La portada de PostLens con el lema «Find the photo worth posting.» junto a una galería de fotos con puntuación en un iPhone.',
      companion: {
        src: PostLensEditor,
        en: 'The iPhone editor shows a mountain lake above the filter, crop, text and retouch tools.',
        es: 'El editor para iPhone muestra un lago de montaña sobre las herramientas de filtros, recorte, texto y retoque.'
      }
    }
  ],
  [
    'quality',
    {
      src: Quality,
      en: 'Quality’s home page reads “One command. Every tool.” beside an example run where seven tools pass.',
      es: 'La portada de Quality con el lema «One command. Every tool.» junto a una ejecución de ejemplo con siete herramientas aprobadas.',
      companion: {
        src: QualityPhone,
        en: 'The mobile layout in light mode with the terminal output below the introduction.',
        es: 'Versión móvil en modo claro con el resultado de la terminal debajo de la introducción.'
      }
    }
  ],
  [
    'react-js-colombia',
    {
      src: ReactColombia,
      en: 'Yellow, blue and red dots form 2027 above “The next community doesn’t have a name yet.”',
      es: 'Puntos amarillos, azules y rojos forman 2027 sobre el titular en inglés de la próxima comunidad.',
      companion: {
        src: ReactColombiaPhone,
        en: 'The mobile page splits 2027 into two rows in the colors of the Colombian flag.',
        es: 'La versión móvil divide 2027 en dos filas con los colores de la bandera de Colombia.'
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
      es: 'Inicio del tema con su ilustración en tonos violeta oscuro.',
      companion: {
        src: ThemePhone,
        en: 'The light mobile page with the code preview below the introduction.',
        es: 'Versión móvil clara con la vista previa del código debajo de la introducción.'
      }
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
    'snake',
    {
      src: Snake,
      en: 'The Snake arcade with a lime-green snake and a violet diamond on a dark grid.',
      es: 'El arcade de Snake con una serpiente verde lima y un diamante violeta sobre una cuadrícula oscura.'
    }
  ],
  [
    'tilde',
    {
      src: Tilde,
      en: 'tilde’s cobalt hero reads “A spell checker that reads code.” above a dark sample of src/cache.rs and live suggestions.',
      es: 'La portada azul cobalto de tilde muestra «A spell checker that reads code.» sobre un ejemplo oscuro de src/cache.rs y sus sugerencias.',
      companion: {
        src: TildePhone,
        en: 'The mobile page stacks the cobalt introduction and install command above the light code preview.',
        es: 'La versión móvil sitúa la presentación azul cobalto y el comando de instalación sobre la vista clara del código.'
      }
    }
  ],
  [
    'vdiff',
    {
      src: Vdiff,
      en: 'The dark vdiff homepage shows a slider comparing two versions of a blog.',
      es: 'La portada de vdiff en modo oscuro muestra un deslizador para comparar dos versiones de un blog.',
      companion: {
        src: VdiffPhone,
        en: 'The light mobile layout places the blog comparison below the introduction.',
        es: 'En la vista móvil clara, la comparación del blog aparece debajo de la introducción.'
      }
    }
  ],
  [
    'way',
    {
      src: Way,
      en: 'The Way handbook opens with “How we build” beside a violet sun and a mountain drawn in contour lines.',
      es: 'El manual de Way abre con «How we build» junto a un sol violeta y una montaña dibujada con curvas de nivel.',
      companion: {
        src: WayPhone,
        en: 'The light mobile page places the mountain below the links to the guide and agent setup.',
        es: 'En la vista móvil clara, la montaña aparece debajo de los enlaces a la guía y a la configuración del agente.'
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
  const capture = captures.get(id)
  if (capture) {
    const localize = (image: Capture) => ({ src: image.src, alt: image[data.contentLocale] })

    const cover = screenCover(localize(capture), capture.companion && localize(capture.companion))
    return cover.layout === 'responsive' ? { ...cover, watch: capture.watch } : cover
  }

  const [first, second] = data.previews?.images ?? []
  if (first) return screenCover(first, second)

  const illustration = projectIllustrations.get(id)
  if (!illustration) return undefined
  return { layout: 'illustration', primary: { src: illustration.src, alt: illustration[data.contentLocale] } }
}
