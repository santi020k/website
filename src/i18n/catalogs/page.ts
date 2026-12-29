import type { MessageCatalog } from '../messages.ts'

import { sharedMessages } from './shared.ts'

/** Stable IDs; edit English wording without changing its key. */
export const pageMessages = {
  'search.page.about': {
    en: 'Santiago Molina’s path from building websites to leading product teams across web and mobile.',
    es: 'La trayectoria de Santiago Molina, desde sus primeras páginas web hasta liderar equipos de producto web y móvil.'
  },
  'search.page.work': {
    en: 'Full-stack product work and technical leadership in commerce, gaming, and sports media since 2014.',
    es: 'Desarrollo full-stack y liderazgo técnico en productos de comercio, videojuegos y medios deportivos desde 2014.'
  },
  'search.page.projects': {
    en: 'Selected engineering case studies, open-source packages, and community initiatives.',
    es: 'Una selección de casos de estudio de ingeniería, paquetes de código abierto e iniciativas comunitarias.'
  },
  'search.page.speaking': {
    en: 'Conference talks, workshops, community organizing, and open-source mentorship.',
    es: 'Charlas en conferencias, talleres, organización de comunidades y mentoría en proyectos de código abierto.'
  },
  'search.page.travel': {
    en: 'Interactive atlas and field notes from countries and cities visited around the world.',
    es: 'Atlas interactivo y notas de viaje sobre los países y ciudades que he visitado.'
  },
  'search.page.resume': {
    en: 'Printable curriculum vitae, career highlights, and downloadable PDF resume.',
    es: 'Hoja de vida para imprimir, logros profesionales y descarga en PDF.'
  },
  'search.page.workWithMe': {
    en: 'Get in touch about product engineering roles, full-stack projects, or speaking invitations.',
    es: 'Hablemos de roles de ingeniería de producto, proyectos full-stack o invitaciones a dar charlas.'
  },
  'search.page.history': {
    en: 'Interactive archive of every major version of santi020k.com from v1 to v5.',
    es: 'Archivo interactivo de todas las versiones principales de santi020k.com, de la v1 a la v5.'
  },
  'search.page.uses': {
    en: 'The hardware, editor, terminal, and self-built tools behind my daily work, and the stack that runs this site.',
    es: 'El hardware, el editor, la terminal y las herramientas propias detrás de mi trabajo diario, y el stack que hace funcionar este sitio.'
  },
  'search.page.now': {
    en: 'What I am focused on now: current projects, recent writing, and the work I am open to.',
    es: 'En qué me enfoco ahora: proyectos actuales, publicaciones recientes y el trabajo al que estoy abierto.'
  },
  'uses.meta.title': { en: 'Uses', es: 'Herramientas' },
  'uses.meta.seoTitle': {
    en: 'What I Use: Hardware, Editor, and Tools',
    es: 'Qué uso: hardware, editor y herramientas'
  },
  'uses.meta.description': {
    en: 'The hardware, editor, terminal, and self-built tools Santiago Molina uses every day, and the stack behind santi020k.com.',
    es: 'El hardware, el editor, la terminal y las herramientas propias que Santiago Molina usa cada día, y el stack detrás de santi020k.com.'
  },
  'uses.hero.eyebrow': { en: 'Uses', es: 'Herramientas' },
  'uses.hero.title': { en: 'The tools behind', es: 'Las herramientas detrás de' },
  'uses.hero.emphasis': { en: 'my everyday work', es: 'mi trabajo diario' },
  'uses.hero.description': {
    en: 'The machine, editor, terminal, and self-built tools I rely on every day, plus the stack that runs this site.',
    es: 'La máquina, el editor, la terminal y las herramientas propias en las que confío cada día, además del stack que hace funcionar este sitio.'
  },
  'uses.updated': { en: 'Updated {date}', es: 'Actualizado el {date}' },
  'uses.hardware.eyebrow': { en: 'Hardware', es: 'Hardware' },
  'uses.hardware.title': { en: 'What I work and read on', es: 'En qué trabajo y leo' },
  'uses.hardware.description': {
    en: 'The machine I build on and the reader I use away from the screen.',
    es: 'La máquina en la que construyo y el lector que uso lejos de la pantalla.'
  },
  'uses.mac.category': { en: 'Main machine', es: 'Equipo principal' },
  'uses.mac.body': {
    en: 'An Apple M5 Pro MacBook Pro runs my editor, terminals, builds, and design reviews, plus the occasional game through Silo and DXMT.',
    es: 'Una MacBook Pro con Apple M5 Pro corre mi editor, las terminales, las compilaciones y las revisiones de diseño, y de vez en cuando algún juego con Silo y DXMT.'
  },
  'uses.mac.link': { en: 'Read the Mac gaming setup', es: 'Leer la configuración para jugar en Mac' },
  'uses.reader.category': { en: 'Reading', es: 'Lectura' },
  'uses.reader.body': {
    en: 'A pocket e-paper reader for books and long articles, running international firmware I flashed myself.',
    es: 'Un lector de tinta electrónica de bolsillo para libros y artículos largos, con un firmware internacional que instalé yo mismo.'
  },
  'uses.reader.link': { en: 'Read how I flashed it', es: 'Leer cómo lo instalé' },
  'uses.workspace.eyebrow': { en: 'Daily workspace', es: 'Espacio de trabajo' },
  'uses.workspace.title': { en: 'Editor, theme, and terminal', es: 'Editor, tema y terminal' },
  'uses.workspace.description': {
    en: 'Where most of my day happens, set up to look and behave the same everywhere.',
    es: 'Donde pasa la mayor parte de mi día, configurado para verse y comportarse igual en todas partes.'
  },
  'uses.zed.category': { en: 'Editor', es: 'Editor' },
  'uses.zed.body': {
    en: 'My editor for working across several repositories at once, with AI agents connected through the Agent Client Protocol.',
    es: 'Mi editor para trabajar en varios repositorios a la vez, con agentes de IA conectados mediante el Agent Client Protocol.'
  },
  'uses.zed.link': { en: 'Why I moved to Zed', es: 'Por qué me pasé a Zed' },
  'uses.theme.category': { en: 'Theme', es: 'Tema' },
  'uses.theme.body': {
    en: 'One calm violet palette across Zed, VS Code, terminals, Chrome, Raycast, Slack, JetBrains IDEs, and Xcode.',
    es: 'Una misma paleta violeta y tranquila en Zed, VS Code, terminales, Chrome, Raycast, Slack, los IDE de JetBrains y Xcode.'
  },
  'uses.theme.link': { en: 'Explore the theme', es: 'Explorar el tema' },
  'uses.terminal.category': { en: 'Shell', es: 'Shell' },
  'uses.terminal.body': {
    en: 'Zsh with Starship prompts that follow the macOS appearance, installed and kept healthy by one Homebrew formula.',
    es: 'Zsh con prompts de Starship que siguen la apariencia de macOS, instalados y mantenidos con una sola fórmula de Homebrew.'
  },
  'uses.terminal.link': { en: 'Read the terminal story', es: 'Leer la historia de la terminal' },
  'uses.depBeacon.category': { en: 'Dependencies', es: 'Dependencias' },
  'uses.depBeacon.body': {
    en: 'Version status, update targets, and security signals right next to each dependency in the manifest.',
    es: 'Estado de versiones, actualizaciones disponibles y señales de seguridad junto a cada dependencia del manifiesto.'
  },
  'uses.depBeacon.link': { en: 'Explore Dep Beacon', es: 'Explorar Dep Beacon' },
  'uses.built.eyebrow': { en: 'Built for myself', es: 'Hecho para mí' },
  'uses.built.title': { en: 'Tools I made because I needed them', es: 'Herramientas que creé porque las necesitaba' },
  'uses.built.description': {
    en: 'Each one started as a fix for my own workflow and became a project I maintain.',
    es: 'Cada una empezó como una solución para mi propio flujo de trabajo y se convirtió en un proyecto que mantengo.'
  },
  'uses.coolstead.category': { en: 'Menu bar', es: 'Barra de menús' },
  'uses.coolstead.body': {
    en: 'Watches thermal conditions and applies a gradual, safety-bounded fan curve without replacing macOS thermal protection.',
    es: 'Supervisa las condiciones térmicas y aplica una curva de ventilación gradual y limitada sin sustituir la protección térmica de macOS.'
  },
  'uses.coolstead.link': { en: 'Explore Coolstead', es: 'Explorar Coolstead' },
  'uses.quality.category': { en: 'Code quality', es: 'Calidad de código' },
  'uses.quality.body': {
    en: 'One command and GitHub Action that coordinates native analyzers across Rust, Swift, Kotlin, JavaScript, and Astro repositories.',
    es: 'Un comando y una GitHub Action que coordinan analizadores nativos en repositorios Rust, Swift, Kotlin, JavaScript y Astro.'
  },
  'uses.quality.link': { en: 'Explore Quality', es: 'Explorar Quality' },
  'uses.pawl.body': {
    en: 'Shared lint and formatting standards for my JavaScript and TypeScript repositories, including this site.',
    es: 'Estándares compartidos de lint y formato para mis repositorios de JavaScript y TypeScript, incluido este sitio.'
  },
  'uses.og.category': { en: 'Social images', es: 'Imágenes sociales' },
  'uses.og.body': {
    en: 'Deterministic Open Graph cards for every page of this site, cached by content and verified in CI.',
    es: 'Tarjetas Open Graph deterministas para cada página de este sitio, con caché según el contenido y verificadas en CI.'
  },
  'uses.og.link': { en: 'Explore OG', es: 'Explorar OG' },
  'uses.tap.category': { en: 'Distribution', es: 'Distribución' },
  'uses.tap.body': {
    en: 'A personal Homebrew tap, so my macOS command-line tools install and upgrade with familiar brew commands.',
    es: 'Un tap personal de Homebrew para que mis herramientas de línea de comandos para macOS se instalen y actualicen con los comandos habituales de brew.'
  },
  'uses.tap.link': { en: 'Read about the tap', es: 'Leer sobre el tap' },
  'uses.site.eyebrow': { en: 'This site', es: 'Este sitio' },
  'uses.site.title': { en: 'What runs santi020k.com', es: 'Qué hace funcionar santi020k.com' },
  'uses.site.description': {
    en: 'A static Astro site with its own design system and a release process that checks every change.',
    es: 'Un sitio estático en Astro con su propio sistema de diseño y un proceso de publicación que revisa cada cambio.'
  },
  'uses.astro.category': { en: 'Framework', es: 'Framework' },
  'uses.astro.body': {
    en: 'Astro 7 for static pages, content collections, and view transitions, styled with Tailwind CSS v4 tokens.',
    es: 'Astro 7 para páginas estáticas, colecciones de contenido y transiciones de vista, con estilos basados en tokens de Tailwind CSS v4.'
  },
  'uses.astro.link': { en: 'See five generations of the site', es: 'Ver cinco generaciones del sitio' },
  'uses.lumen.category': { en: 'Components', es: 'Componentes' },
  'uses.lumen.body': {
    en: 'My own design system supplies the primitives, tokens, and accessible interactions on every page.',
    es: 'Mi propio sistema de diseño aporta los componentes base, los tokens y las interacciones accesibles de cada página.'
  },
  'uses.checks.category': { en: 'Quality gates', es: 'Controles de calidad' },
  'uses.checks.body': {
    en: 'Unit tests, a sharded browser suite, and Lighthouse budgets run before anything reaches production.',
    es: 'Pruebas unitarias, una suite de navegador dividida en partes y presupuestos de Lighthouse se ejecutan antes de que algo llegue a producción.'
  },
  'uses.checks.link': { en: 'Read my approach to quality', es: 'Leer mi enfoque de calidad' },
  'uses.action.now': { en: 'See what I am focused on now', es: 'Ver en qué me enfoco ahora' },
  'now.meta.title': { en: 'Now', es: 'Ahora' },
  'now.meta.seoTitle': { en: 'Now: What I Am Focused On', es: 'Ahora: en qué me enfoco' },
  'now.meta.description': {
    en: 'What Santiago Molina is focused on now: current projects, recent writing, and the kinds of work he is open to.',
    es: 'En qué se enfoca Santiago Molina ahora: proyectos actuales, publicaciones recientes y el tipo de trabajo al que está abierto.'
  },
  'now.hero.eyebrow': { en: 'Now', es: 'Ahora' },
  'now.hero.title': { en: 'What I am focused on', es: 'En qué me enfoco' },
  'now.hero.emphasis': { en: 'right now', es: 'ahora mismo' },
  'now.hero.description': {
    en: 'A snapshot of where I am, what I am building, and what I am writing. It changes when my focus does.',
    es: 'Una foto de dónde estoy, qué estoy construyendo y qué estoy escribiendo. Cambia cuando cambia mi enfoque.'
  },
  'now.location': { en: 'Medellín, Colombia · Remote worldwide', es: 'Medellín, Colombia · Remoto en todo el mundo' },
  'now.building.eyebrow': { en: 'Building', es: 'Construyendo' },
  'now.building.title': { en: 'Where my time goes', es: 'En qué invierto mi tiempo' },
  'now.building.description': {
    en: 'The projects getting most of my attention this season.',
    es: 'Los proyectos que se llevan la mayor parte de mi atención en esta temporada.'
  },
  'now.site.category': { en: 'This site', es: 'Este sitio' },
  'now.site.title': { en: 'santi020k.com 6', es: 'santi020k.com 6' },
  'now.site.body': {
    en: 'The monochrome redesign is live in English and Spanish. Now I’m refreshing the project pages and publishing more about how each one was built.',
    es: 'El rediseño monocromo ya está en línea en inglés y español. Ahora estoy renovando las páginas de proyectos y publicando más sobre cómo hice cada uno.'
  },
  'now.site.link': { en: 'See how the site evolved', es: 'Ver cómo evolucionó el sitio' },
  'now.lumen.category': { en: 'Design system', es: 'Sistema de diseño' },
  'now.lumen.body': {
    en: 'Shared foundations for Astro, React, Web Components, and native interfaces, and the components this site is built from.',
    es: 'Bases compartidas para Astro, React, Web Components e interfaces nativas, y los componentes con los que está hecho este sitio.'
  },
  'now.postlens.category': { en: 'iPhone and iPad', es: 'iPhone y iPad' },
  'now.postlens.body': {
    en: 'A private photo studio for choosing, enhancing, and preparing images on device. Version 2 shipped in October.',
    es: 'Un estudio fotográfico privado para elegir, mejorar y preparar imágenes en el dispositivo. La versión 2 salió en octubre.'
  },
  'now.postlens.link': { en: 'Read the launch post', es: 'Leer el anuncio' },
  'now.writing.eyebrow': { en: 'Writing', es: 'Escribiendo' },
  'now.writing.title': { en: 'Latest from the blog', es: 'Lo último del blog' },
  'now.writing.description': {
    en: 'The three most recent posts, updated with every publish.',
    es: 'Las tres publicaciones más recientes, actualizadas con cada nueva entrada.'
  },
  'now.writing.link': { en: 'Browse every post', es: 'Ver todas las publicaciones' },
  'now.open.eyebrow': { en: 'Open to', es: 'Abierto a' },
  'now.open.title': { en: 'Ways we can work together', es: 'Formas de trabajar juntos' },
  'now.open.description': {
    en: 'Remote work from Medellín, with clients and teams anywhere.',
    es: 'Trabajo remoto desde Medellín, con clientes y equipos en cualquier lugar.'
  },
  'now.speaking.category': { en: 'Speaking', es: 'Charlas' },
  'now.speaking.title': { en: 'Talks and workshops', es: 'Charlas y talleres' },
  'now.speaking.body': {
    en: 'Conference talks, workshops, and community sessions on engineering quality and developer experience.',
    es: 'Charlas en conferencias, talleres y sesiones comunitarias sobre calidad de ingeniería y experiencia de desarrollo.'
  },
  'now.speaking.link': { en: 'See past talks', es: 'Ver charlas anteriores' },
  'now.consulting.category': { en: 'Roles and consulting', es: 'Roles y consultoría' },
  'now.consulting.title': { en: 'Product engineering', es: 'Ingeniería de producto' },
  'now.consulting.body': {
    en: 'I join teams as a hands-on lead or staff engineer to build web and mobile products and the APIs they rely on.',
    es: 'Me sumo a equipos como líder técnico o ingeniero staff para desarrollar productos web y móviles y las API que los conectan.'
  },
  'now.footnote': {
    en: 'This is a now page, an idea started by Derek Sivers.',
    es: 'Esta es una página «now», una idea que empezó Derek Sivers.'
  },
  'now.footnote.link': { en: 'Read about now pages', es: 'Leer sobre las páginas now' },
  'now.action.uses': { en: 'See the tools I use', es: 'Ver las herramientas que uso' },
  'about.hero.craft': { en: 'Engineer. Maker.', es: 'Desarrollador. Creador.' },
  'about.hero.curiosity': { en: 'Always curious.', es: 'Siempre curioso.' },
  'about.hero.introduction': {
    en: 'I’m Santiago Molina, a lead product engineer based in Medellín. I work with designers and engineers to decide what to build, then write the code that makes it work on the web and on mobile.',
    es: 'Soy Santiago Molina y lidero equipos de ingeniería de producto desde Medellín. Junto con diseño e ingeniería decido qué construir y escribo el código que le da vida en la web y en el celular.'
  },
  'about.hero.portraitAlt': {
    en: 'Santiago Molina smiling and holding his baby son.',
    es: 'Santiago Molina sonriendo con su hijo bebé en brazos.'
  },
  'about.story.title': { en: 'How I started. How I work.', es: 'Cómo empecé. Cómo trabajo.' },
  'about.story.origin': {
    en: 'I started programming at 13, building websites at school, and I never really stopped.',
    es: 'Empecé a programar a los 13 años, haciendo páginas web en el colegio, y nunca paré.'
  },
  'about.story.university': {
    en: 'In 2012 I started Systems Engineering at university, the formal side of something I had already been doing on my own.',
    es: 'En 2012 empecé a estudiar Ingeniería de Sistemas en la universidad, el lado formal de algo que ya venía haciendo por mi cuenta.'
  },
  'about.story.career': {
    en: 'In 2014 I joined Nebular as a full-stack developer, my first professional job. In 2017 I co-founded Justbit, my own studio. It didn’t make it, but it taught me what it takes to put a product in front of real people. Since then I’ve built products for commerce, SaaS, gaming, real estate, and media, and led teams of up to 16 people.',
    es: 'En 2014 empecé mi primer trabajo profesional como desarrollador full-stack en Nebular. En 2017 cofundé Justbit, mi propio estudio. No sobrevivió, pero me enseñó lo que cuesta poner un producto frente a personas reales. Desde entonces he creado productos de comercio, SaaS, videojuegos, bienes raíces y medios, y he liderado equipos de hasta 16 personas.'
  },
  'about.life.eyebrow': { en: 'Outside work', es: 'Fuera del trabajo' },
  'about.life.title': { en: 'Life beyond the screen.', es: 'La vida fuera de la pantalla.' },
  'home.life.description': {
    en: 'New cities, long walks with my dogs, and a camera roll full of small discoveries. A few things that keep me curious.',
    es: 'Ciudades nuevas, paseos largos con mis perros y una galería llena de pequeños descubrimientos. Algunas cosas que alimentan mi curiosidad.'
  },
  'home.life.travel': { en: 'Explore my travels', es: 'Explora mis viajes' },
  'home.photo.throughMyLens': { en: 'Through my lens', es: 'A través de mi lente' },
  'home.photo.family': { en: 'Family', es: 'Familia' },
  'home.photo.familyAlt': {
    en: 'Santiago and his partner smiling at each other while he holds their baby son, in a corridor lined with backlit wine bottles.',
    es: 'Santiago y su pareja sonriéndose mientras él sostiene a su hijo bebé, en un pasillo con botellas de vino iluminadas.'
  },
  'home.photo.newborn': { en: 'Aarón', es: 'Aarón' },
  'home.photo.newbornAlt': {
    en: 'Close-up of Aarón’s newborn feet peeking out of a green knitted wrap.',
    es: 'Primer plano de los pies de Aarón recién nacido, asomando de una manta verde tejida.'
  },
  'home.photo.night': { en: 'Cities after dark', es: 'Ciudades de noche' },
  'home.photo.nightAlt': {
    en: 'City lights reflected across still water at night.',
    es: 'Luces de la ciudad reflejadas en el agua tranquila de noche.'
  },
  'home.photo.sunset': { en: 'Chasing the last light', es: 'Buscando la última luz' },
  'home.photo.sunsetAlt': {
    en: 'Orange sunset over the water beside a sunlit building.',
    es: 'Atardecer naranja sobre el agua junto a un edificio iluminado por el sol.'
  },
  'home.hero.connective': { en: 'And the', es: 'Y las' },
  'home.hero.emphasis': { en: 'tools', es: 'herramientas' },
  'home.hero.ending': { en: 'behind them.', es: 'que hay detrás.' },
  'home.hero.greeting': { en: 'Hey, I’m Santiago', es: 'Hola, soy Santiago' },
  'home.hero.title': { en: 'I build products.', es: 'Construyo productos.' },
  'home.hero.description': {
    en: 'Lead Product Engineer. I help teams decide what to build and write the APIs and interfaces for web and mobile apps.',
    es: 'Lidero equipos de ingeniería de producto. Defino con ellos qué construir y desarrollo apps web y móviles, desde las API hasta las interfaces.'
  },
  'home.film.watch': { en: 'Watch the film', es: 'Ver el video' },
  'home.film.duration': { en: '30 seconds', es: '30 segundos' },
  'home.film.title': {
    en: 'Products and the tools behind them',
    es: 'Productos y las herramientas que los hacen posibles'
  },
  'home.film.close': { en: 'Close film', es: 'Cerrar video' },
  'home.film.transcriptLabel': { en: 'Read the visual transcript', es: 'Leer la descripción del video' },
  'home.film.transcript': {
    en: 'A violet key with Santiago’s terminal mark lights up. In Lumen UI, someone types “Ship thoughtful products” into a task field. The view widens to show the Atlas dashboard, then an iPhone release checklist. In PostLens, the Vibrant filter deepens the blue of a mountain lake. The edit alternates with the original. Shutter clicks reveal the lake, a sunset and a coastal village. Eight keys show Quality, Astro Doctor, Dep Beacon, OG, ESLint Config Basic, Auth, Commitprompt and Theme. The violet key rises above the words “Santiago Molina” and “santi020k.com”. The demos use sample data and generated photos. Instrumental music and keyboard sounds play without speech.',
    es: 'Se ilumina una tecla violeta con el símbolo de terminal de Santiago. En Lumen UI, alguien escribe «Ship thoughtful products» en el campo de una tarea. La vista se amplía para mostrar el panel de Atlas y luego aparece una lista de revisión en un iPhone. En PostLens, el filtro Vibrant intensifica el azul de un lago de montaña. La edición se alterna con la foto original. Con los clics de una cámara aparecen el lago, un atardecer y un pueblo costero. Ocho teclas muestran Quality, Astro Doctor, Dep Beacon, OG, ESLint Config Basic, Auth, Commitprompt y Theme. La tecla violeta se eleva sobre «Santiago Molina» y «santi020k.com». Las demostraciones usan datos de ejemplo y fotos generadas. Se oye música instrumental y tecleo, sin voz.'
  },
  'home.film.openFile': { en: 'Open the video file', es: 'Abrir el archivo de video' },
  'home.film.chapters': { en: 'Film chapters', es: 'Partes del video' },
  'home.film.tools': { en: 'The tools', es: 'Las herramientas' },
  'home.film.pausePreview': { en: 'Pause the silent preview', es: 'Pausar la vista previa sin sonido' },
  'home.film.playPreview': { en: 'Play the silent preview', es: 'Reproducir la vista previa sin sonido' },
  'home.film.loading': { en: 'Loading video…', es: 'Cargando video…' },
  'home.film.retry': { en: 'Retry video', es: 'Reintentar video' },
  'home.film.error': {
    en: 'The film could not load. Retry or open the video file.',
    es: 'No se pudo cargar el video. Reintenta o abre el archivo de video.'
  },
  'home.mono.hero.disciplines': { en: 'What I do', es: 'Lo que hago' },
  'home.mono.hero.leadership': { en: 'Product engineering', es: 'Ingeniería de producto' },
  'home.mono.hero.architecture': { en: 'Full-stack development', es: 'Desarrollo full-stack' },
  'home.mono.hero.systems': { en: 'APIs and data', es: 'API y datos' },
  'home.mono.hero.native': { en: 'Native apps', es: 'Apps nativas' },
  'home.mono.hero.developerExperience': { en: 'Developer experience', es: 'Experiencia de desarrollo' },
  'home.mono.hero.base': { en: 'Based in Medellín, working worldwide', es: 'Desde Medellín, para todo el mundo' },
  'home.mono.hero.scroll': { en: 'Scroll down', es: 'Desliza hacia abajo' },
  'home.mono.hero.codingSince': { en: 'Coding since {year}', es: 'Programando desde {year}' },
  'home.mono.hero.professionalSince': { en: 'Professionally since {year}', es: 'Profesionalmente desde {year}' },
  'home.mono.partners.label': { en: 'Trusted by', es: 'Con la confianza de' },
  'home.mono.work.label': { en: 'Client work', es: 'Trabajo con clientes' },
  'home.mono.work.title': { en: 'Work', es: 'Experiencia' },
  'home.mono.work.description': {
    en: 'I’ve helped shoppers find parts, fans watch live events, and players compete in tournaments. Here’s how those products came together.',
    es: 'He ayudado a compradores a encontrar repuestos, a aficionados a ver eventos en vivo y a jugadores a competir en torneos. Así construimos esos productos.'
  },
  'home.mono.work.action': { en: 'View all work', es: 'Ver todo el trabajo' },
  'home.mono.work.cursor': { en: 'View case study', es: 'Ver caso de estudio' },
  'home.mono.work.glance': { en: 'Work at a glance', es: 'Experiencia de un vistazo' },
  'home.mono.work.skip': { en: 'Skip past the work', es: 'Saltar la experiencia' },
  'home.mono.work.crowd.figure': { en: 'Millions', es: 'Millones' },
  'home.mono.work.crowd.result': {
    en: 'Live stream access by region, on a platform for millions of fans',
    es: 'Transmisiones en vivo según la región, en una plataforma para millones de fans'
  },
  'home.mono.about.label': { en: 'Who I am', es: 'Quién soy' },
  'home.mono.about.statement': {
    en: 'At X Games, I gave editors control over which stream fans could watch in each region. With PostLens, I built a photo editor that keeps your pictures on your device.',
    es: 'En X Games, les di a los editores el control de las transmisiones por región. Con PostLens, creé un editor de fotos que mantiene tus imágenes en tu dispositivo.'
  },
  'home.mono.about.action': { en: 'More about me', es: 'Más sobre mí' },
  'home.mono.builds.label': { en: 'Independent builds', es: 'Proyectos propios' },
  'home.mono.builds.title': { en: 'Curiosity, made useful.', es: 'Curiosidad que se vuelve útil.' },
  'home.mono.builds.description': {
    en: 'Small ideas that turned into real products: tools, experiments, and open-source work I keep coming back to.',
    es: 'Ideas pequeñas que se convirtieron en productos reales: herramientas, experimentos y código abierto al que siempre vuelvo.'
  },
  'home.mono.builds.cursor': { en: 'Explore the project', es: 'Explorar el proyecto' },
  'home.mono.showreel.label': { en: 'Showreel', es: 'Video' },
  'home.mono.showreel.caption': {
    en: 'Lumen UI, PostLens, and the tools behind them, in thirty seconds.',
    es: 'Lumen UI, PostLens y las herramientas detrás de ellos, en treinta segundos.'
  },
  'home.mono.services.label': { en: 'How I help', es: 'Cómo ayudo' },
  'home.mono.services.title': { en: 'Ways we can work together.', es: 'Formas de trabajar juntos.' },
  'home.mono.services.intro': {
    en: 'I work alongside product, design, and engineering teams from the first prototype through launch.',
    es: 'Trabajo con equipos de producto, diseño e ingeniería desde el primer prototipo hasta el lanzamiento.'
  },
  'home.mono.services.action': { en: 'Work with me', es: 'Trabajemos juntos' },
  'home.mono.services.leadership': { en: 'Technical leadership', es: 'Liderazgo técnico' },
  'home.mono.services.leadershipDescription': {
    en: 'I help teams agree on a first release, review code, and work through the tradeoffs that affect customers.',
    es: 'Ayudo al equipo a definir la primera versión, reviso código y analizo cómo afecta cada decisión a los clientes.'
  },
  'home.mono.services.architecture': { en: 'Full-stack development', es: 'Desarrollo full-stack' },
  'home.mono.services.architectureDescription': {
    en: 'I build web and mobile features with React, TypeScript, and Node.js, from the data model to the first tap.',
    es: 'Desarrollo funciones web y móviles con React, TypeScript y Node.js, desde el modelo de datos hasta la primera interacción.'
  },
  'home.mono.services.systems': { en: 'Design systems', es: 'Sistemas de diseño' },
  'home.mono.services.systemsDescription': {
    en: 'Shared components and tokens across web and native, like Lumen UI, so teams build faster without losing consistency.',
    es: 'Componentes y tokens compartidos entre web y nativo, como Lumen UI, para que los equipos construyan más rápido sin perder consistencia.'
  },
  'home.mono.services.developerExperience': { en: 'Developer experience', es: 'Experiencia de desarrollo' },
  'home.mono.services.developerExperienceDescription': {
    en: 'CI/CD, quality gates, and tooling that shorten release cycles and make good practices the default.',
    es: 'CI/CD, controles de calidad y herramientas que acortan los ciclos de entrega y vuelven las buenas prácticas el camino por defecto.'
  },
  'home.mono.services.community': { en: 'Talks and community', es: 'Charlas y comunidad' },
  'home.mono.services.communityDescription': {
    en: 'Workshops, conference talks, and ReactJS Colombia meetups about architecture, automation, and engineering teams.',
    es: 'Talleres, charlas en conferencias y encuentros de ReactJS Colombia sobre arquitectura, automatización y equipos de ingeniería.'
  },
  'home.mono.writing.label': { en: 'Notebook', es: 'Cuaderno' },
  'home.mono.writing.title': { en: 'Notes from the work.', es: 'Notas desde el trabajo.' },
  'home.mono.writing.action': { en: 'See all writing', es: 'Ver todos los artículos' },
  'home.mono.voices.label': { en: 'In their words', es: 'En sus palabras' },
  'home.mono.faq.label': { en: 'Questions', es: 'Preguntas' },
  'home.mono.marquee.build': { en: 'Build products', es: 'Construir productos' },
  'home.mono.marquee.lead': { en: 'Lead teams', es: 'Liderar equipos' },
  'home.mono.marquee.ship': { en: 'Ship tools', es: 'Lanzar herramientas' },
  'home.mono.marquee.teach': { en: 'Share what works', es: 'Compartir lo que funciona' },
  'home.mono.marquee.pause': { en: 'Pause animation', es: 'Pausar animación' },
  'home.mono.contact.label': { en: 'Contact', es: 'Contacto' },
  'home.mono.contact.ripple': { en: 'Send a ripple through the dots', es: 'Crear una onda en los puntos' },
  'home.mono.contact.title': { en: 'Let’s talk.', es: 'Conversemos.' },
  'home.mono.contact.description': {
    en: 'Roles, consulting, talks, or a product that needs a second pair of eyes. Tell me what you’re building.',
    es: 'Roles, consultoría, charlas o un producto que necesita otra mirada. Cuéntame qué estás construyendo.'
  },
  'home.mono.contact.start': { en: 'Start a conversation', es: 'Iniciar una conversación' },
  'home.mono.contact.route': {
    en: 'Leads to a short brief that you send on WhatsApp. Prefer email or a call? Both are below.',
    es: 'Lleva a un breve resumen que envías por WhatsApp. ¿Prefieres correo o una llamada? Ambos están abajo.'
  },
  'home.mono.contact.banner': {
    en: 'Building products. Shaping teams. Let’s make something useful together.',
    es: 'Construyendo productos. Formando equipos. Hagamos algo útil juntos.'
  },
  'about.mono.approach': { en: 'Approach', es: 'Enfoque' },
  'about.mono.numbers': { en: 'In numbers', es: 'En cifras' },
  'about.photo.meetZero': { en: 'Meet Zero', es: 'Conoce a Zero' },
  'about.photo.backToSanti': { en: 'Back to Santi', es: 'Volver a Santi' },
  'about.photo.zeroAlt': {
    en: 'Zero, a felt ferret wearing black headphones and holding a violet underscore.',
    es: 'Zero, un hurón de fieltro con audífonos negros y un guion bajo violeta entre las patas.'
  },
  'about.photo.cloudsAlt': {
    en: 'A tower rising above a sea of morning fog under a clear sky.',
    es: 'Una torre que se eleva sobre un mar de niebla matutina bajo un cielo despejado.'
  },
  'about.talks.title': { en: 'Talks', es: 'Charlas' },
  'about.talks.talk': { en: 'Talk', es: 'Charla' },
  'about.talks.event': { en: 'Event', es: 'Evento' },
  'about.talks.year': { en: 'Year', es: 'Año' },
  'work.mono.label': { en: 'Career', es: 'Carrera profesional' },
  'work.mono.title': { en: 'Selected work', es: 'Trabajo destacado' },
  'work.mono.paths': { en: 'Browse the work page', es: 'Explorar la página de trabajo' },
  'nav.about': sharedMessages['nav.about'],
  'nav.home': sharedMessages['nav.home'],
  'nav.resume': sharedMessages['nav.resume'],
  'nav.speaking': sharedMessages['nav.speaking'],
  'nav.speakingCommunity': sharedMessages['nav.speakingCommunity'],
  'nav.travel': sharedMessages['nav.travel'],
  'nav.work': sharedMessages['nav.work'],
  'work.chapterExperience': { en: 'Experience', es: 'Experiencia' },
  'work.chapterToolkit': { en: 'Toolkit', es: 'Herramientas' },
  'work.playback.label': { en: 'Replay', es: 'Recorrido' },
  'work.playback.caption': {
    en: 'A replay of {count} roles from {start} to today, drawn as bars on one time axis. The list before it has every role with its dates and case study.',
    es: 'Un recorrido por {count} roles desde {start} hasta hoy, dibujados como barras sobre una misma línea de tiempo. La lista anterior tiene cada rol con sus fechas y su caso de estudio.'
  },
  'work.playback.hint': { en: 'Scroll to replay', es: 'Desplázate para reproducir' },
  'work.playback.skip': { en: 'Skip to the toolkit', es: 'Ir a las herramientas' },
  'work.playback.replay': { en: 'Replay the timeline', es: 'Repetir el recorrido' },
  'work.playback.today': { en: 'Today', es: 'Hoy' },
  'metrics.marconeAccessibility': {
    en: "100% accessibility score on Marcone's rebuilt storefront",
    es: '100% de accesibilidad en la tienda reconstruida de Marcone'
  },
  'metrics.peakParticipants': {
    en: '100+ participants at peak sessions',
    es: 'Más de 100 participantes en las sesiones más concurridas'
  },
  'metrics.clientLaunches': {
    en: '10+ client launches in the first year',
    es: 'Más de 10 lanzamientos para clientes en el primer año'
  },
  'speaking.attendeesLarge': { en: '~110 attendees', es: '~110 asistentes' },
  'history.currentPeriod': { en: '2026 — now', es: '2026 — hoy' },
  'resume.products': { en: 'Products I built', es: 'Productos que creé' },
  'resume.products.roadscore': {
    en: 'Built a bilingual game with React Native and a Cloudflare Workers API. Passengers can keep playing offline when cell service drops.',
    es: 'Creé un juego bilingüe con React Native y una API en Cloudflare Workers. Los pasajeros pueden seguir jugando sin señal.'
  },
  'resume.products.postlens': {
    en: 'Built a SwiftUI photo editor for iPhone and iPad. Photo analysis runs on the device, so pictures stay private.',
    es: 'Desarrollé un editor de fotos para iPhone y iPad con SwiftUI. Las fotos se analizan en el dispositivo para proteger su privacidad.'
  },
  'resume.products.lumen': {
    en: 'Created a design system that shares tokens and accessible components across web and native apps.',
    es: 'Creé un sistema de diseño que comparte tokens y componentes accesibles entre la web y las apps nativas.'
  },
  'resume.conciseDownload': { en: '2-page resume', es: 'Currículum de 2 páginas' },
  'metrics.fewerBugs': {
    en: '30% fewer bugs after the front-end migration',
    es: '30% menos errores después de migrar el frontend'
  },
  'metrics.systemPerformance': { en: '35% better system performance', es: '35% más de rendimiento del sistema' },
  'error.pageNotFound': { en: '404 · Page not found', es: '404 · Página no encontrada' },
  'metrics.apiPerformance': { en: '40% better API performance', es: '40% más de rendimiento de las APIs' },
  'metrics.activeUserGrowth': {
    en: '50% growth in monthly active users',
    es: '50% de crecimiento en usuarios activos mensuales'
  },
  'metrics.pullRequests': {
    en: '56+ pull requests merged across two codebases',
    es: 'Más de 56 pull requests integrados en dos bases de código'
  },
  'metrics.deploymentSpeed': { en: '60% faster deployments', es: 'Despliegues un 60% más rápidos' },
  'speaking.attendeesSmall': { en: '~90 attendees', es: '~90 asistentes' },
  'metrics.sprintVelocity': { en: '95%+ sprint velocity', es: 'Más del 95% de velocidad del sprint' },
  'page.aBoutiqueSoftwareStudioBehind10': {
    en: 'A boutique software studio behind 10+ client launches and measurable organic growth.',
    es: 'Un estudio de software boutique con más de 10 lanzamientos para clientes y crecimiento orgánico medible.'
  },
  'page.aSixPersonITTeamAt': {
    en: 'A six-person IT team at its peak serving hundreds of brokers',
    es: 'Un equipo de TI de hasta seis personas al servicio de cientos de agentes'
  },
  'page.aboutSantiagoMolinaEngineeringLeader': {
    en: 'About Santiago Molina — Lead Product Engineer',
    es: 'Sobre Santiago Molina — Ingeniería de producto'
  },
  'page.aBroaderEditorialSiteWithA': {
    en: 'A broader editorial site with a bold purple identity, writing, and dedicated spaces for work and personal projects.',
    es: 'Un sitio editorial más amplio, con una identidad morada, artículos y espacios dedicados al trabajo y los proyectos personales.'
  },
  'page.accessibilityCommitmentForSanti020kComWcag': {
    en: 'Accessibility commitment for santi020k.com: WCAG 2.2 AA as the target, practical limits of a solo-maintained site, and how to report barriers.',
    es: 'Compromiso de accesibilidad de santi020k.com: objetivo WCAG 2.2 AA, límites prácticos de un sitio mantenido por una sola persona y cómo informar barreras.'
  },
  'page.accessibilityStatement': { en: 'Accessibility statement', es: 'Declaración de accesibilidad' },
  'page.aChronologicalRecordOfPublicPrivate': {
    en: 'A chronological record of public, private, and reconstructed speaking sessions',
    es: 'Registro cronológico de charlas públicas, privadas y reconstruidas'
  },
  'page.aCompactPortfolioBuiltAroundA': {
    en: 'A compact portfolio built around a personal introduction, selected work, and a technology collection.',
    es: 'Un portafolio compacto con presentación personal, trabajo destacado y una colección de tecnologías.'
  },
  'page.aConsistentCodebaseWithSomeImperfections': {
    en: 'A consistent codebase with some imperfections beats an inconsistent one with pockets of brilliance. Conventions compound. Exceptions cost.',
    es: 'Un código consistente con algunas imperfecciones supera a uno inconsistente con destellos brillantes. Las convenciones aportan valor; las excepciones cuestan.'
  },
  'page.acrossCommerceGamingAgenciesAndSaas': {
    en: 'Across commerce, gaming, agencies, and SaaS.',
    es: 'En comercio, videojuegos, agencias y SaaS.'
  },
  'page.acrossWebMobileAndTheSystems': {
    en: 'Across web, mobile, and the systems behind them.',
    es: 'En la web, móvil y los sistemas que los hacen posibles.'
  },
  'page.actualPagesRealEvolution': { en: 'Actual pages. Real evolution.', es: 'Páginas reales. Evolución real.' },
  'page.builtForUSClientsAndDistributed': {
    en: 'Built for US clients and distributed teams across gaming, SaaS, and martech, improving API performance by 40% and shipping work for Team Liquid, NurtureBoss, and Stardust.gg.',
    es: 'Trabajé con clientes de EE. UU. y equipos distribuidos en videojuegos, SaaS y marketing, mejorando el rendimiento de las API un 40% y entregando trabajo para Team Liquid, NurtureBoss y Stardust.gg.'
  },
  'page.coFoundedAThreePersonStudio': {
    en: 'Co-founded a three-person studio that shipped 10+ client launches in its first year with WordPress and React, and helped selected clients grow organic traffic by up to 70%.',
    es: 'Cofundé un estudio de tres personas que realizó más de 10 lanzamientos para clientes en su primer año con WordPress y React, y ayudó a algunos de ellos a aumentar el tráfico orgánico hasta un 70%.'
  },
  'page.guided23MidAndJunior': {
    en: 'Guided 2–3 mid and junior developers in parallel',
    es: 'Guié a 2–3 desarrolladores semi-senior y junior en paralelo'
  },
  'page.helpedLaunchAStalledEsportsPlatform': {
    en: 'Helped launch a stalled esports platform within six months, then grew into leading its engineering team of nearly 16 across web, mobile, and backend.',
    es: 'Ayudé a lanzar en seis meses una plataforma de esports estancada y luego pasé a liderar su equipo de ingeniería de casi 16 personas en web, móvil y backend.'
  },
  'page.launchedWithin6Months': {
    en: 'Launched within 6 months',
    es: 'Lanzamiento en 6 meses'
  },
  'page.ledAFivePersonFrontEnd': {
    en: 'Led five front-end developers in a 20-developer company',
    es: 'Lideré a cinco desarrolladores frontend en una empresa de 20 desarrolladores'
  },
  'page.ledAThreePersonTeamFor': {
    en: 'Led a three-person team for about 20 months',
    es: 'Lideré un equipo de tres personas durante unos 20 meses'
  },
  'page.ledTheFrontEndOfA': {
    en: 'Led the front end of a Y Combinator-backed AI martech platform, cutting bugs by 30% while moving the product from jQuery to React and TypeScript.',
    es: 'Lideré el frontend de una plataforma de tecnología de marketing con IA respaldada por Y Combinator, reduciendo los errores un 30% al pasar el producto de jQuery a React y TypeScript.'
  },
  'page.myFirstJobOnATeam': {
    en: 'My first job, on a team of four: I built the Cosmovisión Noticias site from scratch, an ultralight vanilla JS screen system for El Dorado airport, and hybrid and native mobile apps.',
    es: 'Mi primer trabajo, en un equipo de cuatro: construí desde cero el sitio de Cosmovisión Noticias, un sistema ultraligero en JavaScript puro para pantallas del aeropuerto El Dorado y apps móviles híbridas y nativas.'
  },
  'page.partOfAFourPersonTeam': {
    en: 'Part of a four-person team alongside strong senior engineers',
    es: 'Formé parte de un equipo de cuatro personas junto a ingenieros sénior muy sólidos'
  },
  'page.rebuiltAndLaunchedTheWebBack': {
    en: 'Rebuilt and launched the web, back-office, and mobile platform for a luxury real estate business, growing monthly active users by 50% and improving broker workflows.',
    es: 'Reconstruí y lancé la plataforma web, administrativa y móvil de un negocio inmobiliario de lujo, aumentando los usuarios activos mensuales un 50% y mejorando los flujos de los agentes.'
  },
  'page.shippingSinceYearAcross': {
    en: 'Shipping since {year} across product engineering, architecture, and leadership roles.',
    es: 'Entregando productos desde {year} en roles de ingeniería, arquitectura y liderazgo.'
  },
  'page.aDigitalTimeCapsuleEst2026': {
    en: 'A digital time capsule · Est. 2026',
    es: 'Una cápsula del tiempo digital · Desde 2026'
  },
  'page.aFasterMoreAccessibleHeadlessCommerce': {
    en: 'A faster, more accessible headless commerce experience for Marcone and its product teams.',
    es: 'Una experiencia de comercio headless más rápida y accesible para Marcone y sus equipos de producto.'
  },
  'page.aFewResultsFromClientWork': {
    en: 'A few results from client work. Each case study explains the problem, the decisions, and how the result was measured.',
    es: 'Algunos resultados del trabajo con clientes. Cada caso de estudio explica el problema, las decisiones y cómo se midió el resultado.'
  },
  'page.agentReadyRepositoriesAndDocs': {
    en: 'Agent-ready repositories and docs',
    es: 'Repositorios y documentación preparados para agentes'
  },
  'page.aGoodTechLeadReducesAmbiguity': {
    en: "A good tech lead reduces ambiguity before it becomes risk. Clear standards, good tooling, and systems that fail loudly are how you protect a team's velocity at scale.",
    es: 'Un buen líder técnico reduce la ambigüedad antes de que se convierta en riesgo. Estándares claros, buenas herramientas y sistemas que muestran los fallos protegen la velocidad del equipo al crecer.'
  },
  'page.agreeOnNextSteps': { en: 'Agree on next steps', es: 'Acordar los siguientes pasos' },
  'page.aGrowingCollectionOfPlacesAnd': {
    en: 'A growing collection of places and stories.',
    es: 'Una colección de lugares e historias que sigue creciendo.'
  },
  'page.aHealthySystemCoversAccessibilityRelease': {
    en: 'A healthy system covers accessibility, release confidence, documentation, ownership, and recovery—not merely formatting or a passing build.',
    es: 'Un sistema sano cubre accesibilidad, confianza en las entregas, documentación, responsabilidades y recuperación, además del formato y la compilación.'
  },
  'page.aiAssistedWorkflowsWithGuardrails': {
    en: 'AI-assisted workflows with guardrails',
    es: 'Flujos con ayuda de IA y controles claros'
  },
  'page.aiInEverydayEngineering': { en: 'AI in everyday engineering', es: 'IA en el trabajo diario de ingeniería' },
  'page.aiMartechDashboardsAndCampaignWorkflows': {
    en: 'AI martech dashboards and campaign workflows supporting brands including Rappi and Subway.',
    es: 'Paneles martech con IA y flujos de campaña para marcas como Rappi y Subway.'
  },
  'page.aiProductAndEngineeringLeader': {
    en: 'AI Product & Engineering Leader',
    es: 'Líder de producto e ingeniería de IA'
  },
  'page.aLifeIn': { en: 'A life in', es: 'Una vida en' },
  'page.aLineOfContext': { en: 'A line of context', es: 'Una línea de contexto' },
  'page.aLittleContext': { en: 'A little context', es: 'Un poco de contexto' },
  'page.aLivingHistoryOfSanti020kCom': {
    en: 'A living history of santi020k.com. Explore every design era, see real desktop and mobile screenshots, and browse preserved versions of the website.',
    es: 'Una historia viva de santi020k.com. Explora cada etapa de diseño, capturas reales de escritorio y móvil, y versiones conservadas del sitio.'
  },
  'page.allProjects': { en: 'All projects', es: 'Todos los proyectos' },
  'page.alongTheWay': { en: 'along the way.', es: 'en el camino.' },
  'page.aMonochromeStudio': { en: 'A monochrome studio.', es: 'Un estudio monocromo.' },
  'page.aMorePersonalCanvas': { en: 'A more personal canvas.', es: 'Un lienzo más personal.' },
  'page.analytics': { en: 'Analytics', es: 'Analítica' },
  'page.andCommunityTalks': { en: 'and community talks', es: 'y charlas comunitarias' },
  'page.andFirstTimeSpeakers': { en: 'and first-time speakers', es: 'y ponentes primerizos' },
  'page.andLeadershipConversations': { en: 'and leadership conversations', es: 'y conversaciones de liderazgo' },
  'page.andLiveBuildSessions': { en: 'and live build sessions', es: 'y sesiones de construcción en vivo' },
  'page.andThePlacesBetween': { en: 'and the places between.', es: 'y los lugares del camino.' },
  'page.anEarlyCareerCommunityTalkAbout': {
    en: 'An early-career community talk about structuring CSS and using Sass and other preprocessors in AngularJS-era frontend projects.',
    es: 'Una charla comunitaria de mis primeros años sobre estructura de CSS y uso de Sass y otros preprocesadores en proyectos frontend de la época de AngularJS.'
  },
  'page.anEditorialStudio': { en: 'An editorial studio.', es: 'Un estudio editorial.' },
  'page.anEngineeringRole': { en: 'An engineering role', es: 'Un rol de ingeniería' },
  'page.anIntroductionToComposingReusingAnd': {
    en: 'An introduction to composing, reusing, and sharing stateful logic with React Hooks.',
    es: 'Una introducción a componer, reutilizar y compartir lógica con estado mediante los hooks de React.'
  },
  'page.anIntroductionToUnitTestingReact': {
    en: 'An introduction to unit testing React applications and using automated tests to build confidence in frontend delivery.',
    es: 'Una introducción a las pruebas unitarias de React y al uso de pruebas automatizadas para ganar confianza en las entregas de frontend.'
  },
  'page.aNoteOnPreservation': { en: 'A note on preservation', es: 'Una nota sobre la conservación' },
  'page.aPlaceInMyStory': { en: 'A place in my story', es: 'Un lugar en mi historia' },
  'page.aPracticalGuideToDeveloperExperience': {
    en: 'A practical guide to developer experience: measure delivery friction, encode useful standards, automate verification, and help teams ship confidently.',
    es: 'Una guía práctica de experiencia de desarrollo: medir la fricción, definir estándares útiles, automatizar la verificación y ayudar a entregar con confianza.'
  },
  'page.aPracticalIntroductionToDevelopingIsolated': {
    en: 'A practical introduction to developing isolated, documented UI components with Storybook for faster and more reliable interface delivery.',
    es: 'Una introducción práctica al desarrollo de componentes aislados y documentados con Storybook para entregar interfaces más rápido y con mayor confianza.'
  },
  'page.aPracticalSessionOnHandlingStyles': {
    en: 'A practical session on handling styles in server-side rendered Next.js applications with styled-components and Ant Design.',
    es: 'Una sesión práctica sobre estilos en aplicaciones de Next.js renderizadas en el servidor con styled-components y Ant Design.'
  },
  'page.aQuickIntroduction': { en: 'A quick introduction', es: 'Una breve presentación' },
  'page.aQuickOverviewOfExperienceLeadership': {
    en: 'A quick overview of experience, leadership style, and community work.',
    es: 'Un resumen de la experiencia, el estilo de liderazgo y el trabajo comunitario.'
  },
  'page.architecture': { en: 'Architecture', es: 'Arquitectura' },
  'page.architectureAndModernizationForProductsThat': {
    en: 'Architecture and modernization for products that need to keep shipping.',
    es: 'Arquitectura y modernización para productos que necesitan seguir entregando.'
  },
  'page.architectureAutomationAndDeveloperExperienceWriting': {
    en: 'Architecture, automation, and developer experience writing.',
    es: 'Artículos sobre arquitectura, automatización y experiencia de desarrollo.'
  },
  'page.architectureDxAndDeliveryTalksTailored': {
    en: 'Architecture, DX, and delivery talks tailored for product teams, onboarding programs, or internal engineering initiatives.',
    es: 'Charlas de arquitectura, experiencia de desarrollo y entregas para equipos de producto, incorporación de personal e iniciativas internas de ingeniería.'
  },
  'page.aSeriesOfPrivateSessionsFor': {
    en: 'A series of private sessions for companies while building Justbit, connecting technology, digital products, and practical business delivery.',
    es: 'Sesiones privadas para empresas durante la creación de Justbit, conectando tecnología, productos digitales y entregas prácticas de negocio.'
  },
  'page.aSharedFoundation': { en: 'A shared foundation', es: 'Una base compartida' },
  'page.aSiteWideEditorialRedesignWith': {
    en: 'A site-wide editorial redesign, with layered covers, case-study evidence, clearer reading paths, and a living archive of every earlier chapter.',
    es: 'Un rediseño editorial de todo el sitio, con portadas en capas, evidencia de proyectos, rutas de lectura claras y un archivo vivo de cada capítulo anterior.'
  },
  'page.askBeforeReusingSubstantialMaterial': {
    en: 'Ask before reusing substantial material.',
    es: 'Pregunta antes de reutilizar una parte importante del contenido.'
  },
  'page.aStudioStyleMonochromeRedesignInter': {
    en: 'A studio-style monochrome redesign: Inter typography, a poster-scale home index, a Selected work stage, and page changes that move as one connected map.',
    es: 'Un rediseño monocromo con aire de estudio: tipografía Inter, un índice de inicio a escala de póster, un escenario de trabajo seleccionado y cambios de página que se mueven como un solo mapa conectado.'
  },
  'page.aTalkOrWorkshop': { en: 'A talk or workshop', es: 'Una charla o taller' },
  'page.atOurBusiestCommunitySessions': {
    en: 'At our busiest community sessions.',
    es: 'En nuestras sesiones de comunidad más concurridas.'
  },
  'page.audienceSizeFormatDateRangeAnd': {
    en: 'Audience size, format, date range, and the outcome you want the session to create.',
    es: 'Tamaño del público, formato, fechas y resultado esperado de la sesión.'
  },
  'page.august252026': { en: 'August 25, 2026', es: '25 de agosto de 2026' },
  'page.automateTheFrictionNotTheThinking': {
    en: 'Automate the friction, not the thinking',
    es: 'Automatiza la fricción, conserva el criterio'
  },
  'page.automatingQualityChecks': { en: 'Automating quality checks', es: 'Automatizar los controles de calidad' },
  'page.automation': { en: 'Automation', es: 'Automatización' },
  'page.automationSystems': { en: 'Automation Systems', es: 'Sistemas de automatización' },
  'page.availabilityAndAccuracy': { en: 'Availability and accuracy', es: 'Disponibilidad y exactitud' },
  'page.availableFormats': { en: 'Available formats.', es: 'Formatos disponibles.' },
  'page.availableForTechLeadStaffLevel': {
    en: 'Open to lead and staff product engineering roles across web and mobile',
    es: 'Disponible para roles de liderazgo técnico e ingeniería de producto a nivel staff en web y móvil'
  },
  'page.aWebsite': { en: 'A website,', es: 'Un sitio web,' },
  'page.aWorkingModelOfWhatI': {
    en: 'A working model of what I care about, where I can help, and why the details matter.',
    es: 'Una mirada a lo que me importa, dónde puedo ayudar y por qué los detalles cuentan.'
  },
  'page.backEnd': { en: 'Back-End', es: 'Backend' },
  'page.backendAndEdge': { en: 'Backend & edge', es: 'Backend y edge' },
  'page.backHome': { en: 'Back home', es: 'Volver al inicio' },
  'page.basedIn': { en: 'Based in', es: 'Desde' },
  'page.beforeChoosingTools': { en: 'before choosing tools', es: 'antes de elegir herramientas' },
  'page.beforeYouWrite': { en: 'Before you write.', es: 'Antes de escribir.' },
  'page.bestFit': { en: 'Best fit', es: 'Ideal para' },
  'page.bestFitWhenATeamIs': {
    en: 'Best fit when a team is shipping, but needs clearer standards, calmer releases, and stronger technical decision-making across the stack.',
    es: 'Ideal cuando un equipo entrega productos, pero necesita estándares más claros, lanzamientos más tranquilos y mejores decisiones técnicas en todo el stack.'
  },
  'page.bestWhenTheTeamAlreadyFeels': {
    en: 'Best when the team already feels the friction every week and wants a calmer default.',
    es: 'Ideal cuando el equipo ya siente la fricción cada semana y busca un proceso más tranquilo.'
  },
  'page.betterApiPerformance': { en: 'Better API performance', es: 'Mejor rendimiento de las API' },
  'page.betterSystemPerformance': { en: 'Better system performance', es: 'Mejor rendimiento del sistema' },
  'page.blogPostsMayShowPublicReactions': {
    en: 'Blog posts may show public reactions retrieved through Webmention.io. These are interactions already published on the open web; removal requests can be sent to the contact address below. Reaction profile pictures load directly from Webmention.io or the author’s site, so that host receives your IP address when your browser fetches the image. These requests send no referrer.',
    es: 'Los artículos pueden mostrar reacciones públicas de Webmention.io, ya publicadas en la web abierta. Puedes pedir que se retiren escribiendo a la dirección indicada abajo. Las fotos de perfil se cargan desde Webmention.io o el sitio de su autor, por lo que ese servidor recibe tu dirección IP al solicitar la imagen. Estas solicitudes no envían referente.'
  },
  'page.bookACall': { en: 'Book a call', es: 'Reservar una llamada' },
  'page.booking': { en: 'Booking', es: 'Reservas' },
  'page.boringTechIsOftenTheRight': {
    en: 'Boring tech is often the right call',
    es: 'La tecnología conocida suele ser la decisión correcta'
  },
  'page.bringTheAudienceILlShape': {
    en: 'Bring the audience. I’ll shape the session.',
    es: 'Tú reúnes al público. Yo preparo la sesión.'
  },
  'page.browseableWithTheContentOfIts': {
    en: 'Browseable, with the content of its time.',
    es: 'Disponible para explorar, con el contenido de su época.'
  },
  'page.browseProjects': { en: 'Browse projects', es: 'Explorar proyectos' },
  'page.browserStorage': { en: 'Browser storage', es: 'Almacenamiento del navegador' },
  'page.browseTheToolsUsedAcrossAll': {
    en: 'Browse the tools used across all projects.',
    es: 'Explora las herramientas utilizadas en todos los proyectos.'
  },
  'page.browseTheWork': { en: 'Browse the work', es: 'Explorar el trabajo' },
  'page.buildASharedApproachToAn': {
    en: 'Build a shared approach to an engineering challenge.',
    es: 'Construir un enfoque compartido para un reto de ingeniería.'
  },
  'page.buildASystemThat': { en: 'Build a system that', es: 'Construye un sistema que' },
  'page.builderSpeaker': { en: 'Builder. Speaker.', es: 'Creador. Ponente.' },
  'page.buildingACommunityWhereEngineersCan': {
    en: 'Building a community where engineers can learn and share.',
    es: 'Construyendo una comunidad donde aprender y compartir.'
  },
  'page.buildingAFamilyPlatform': { en: 'Building a family platform', es: 'Construir una plataforma familiar' },
  'page.buildingProductsDeliverySystemsAndDeveloper': {
    en: 'building web and mobile products for commerce, gaming, and media.',
    es: 'desarrollando productos web y móviles para comercio, videojuegos y medios.'
  },
  'page.buildingSoftwareProductsDeliverySystemsAnd': {
    en: 'Building software products, delivery systems, and engineering practices across teams and platforms.',
    es: 'Construyendo productos, sistemas de entrega y prácticas de ingeniería entre equipos y plataformas.'
  },
  'page.buildingWebMobileBackendAutomationAnd': {
    en: 'Building web, mobile, backend, automation, and developer experience systems.',
    es: 'Construyendo sistemas web, móviles, de backend, automatización y experiencia de desarrollo.'
  },
  'page.builtCommerceExperiencesForTwoSmith': {
    en: "Built commerce experiences for two Smith clients: Marcone's headless storefront and F.W. Webb's purchasing, account, and product discovery workflows.",
    es: 'Construí experiencias de comercio para dos clientes de Smith: la tienda headless de Marcone y los flujos de compras, cuenta y búsqueda de productos de F.W. Webb.'
  },
  'page.builtTheFoundationForLaterTech': {
    en: 'Built the foundation for later tech lead and full-stack roles',
    es: 'Bases para los roles posteriores de líder técnico y full-stack'
  },
  'page.byAccessingSanti020kComYouAgree': {
    en: 'By accessing santi020k.com, you agree to use it lawfully and in a way that does not damage, disrupt, overload, or interfere with the site or anyone else’s use of it. If you do not agree with these terms, please do not use the site.',
    es: 'Al acceder a santi020k.com, aceptas usarlo de forma legal y sin dañar, interrumpir, sobrecargar ni interferir con el sitio o el uso de otras personas. Si no aceptas estos términos, no uses el sitio.'
  },
  'page.cachedPages': { en: 'Cached pages', es: 'Páginas guardadas' },
  'page.calmSystems': { en: 'Calm systems.', es: 'Sistemas serenos.' },
  'page.calmSystemsClearDelivery': { en: 'Calm systems. Clear delivery.', es: 'Sistemas serenos. Entregas claras.' },
  'page.canYouHelpUsAdoptAi': {
    en: 'Can you help us adopt AI tools without hurting code quality?',
    es: '¿Puedes ayudarnos a adoptar IA sin perjudicar la calidad del código?'
  },
  'page.career': { en: 'Career', es: 'Carrera profesional' },
  'page.careerAtAGlance': { en: 'Career at a glance', es: 'Trayectoria de un vistazo' },
  'page.careerTimeline': { en: 'Career timeline', es: 'Trayectoria profesional' },
  'page.carousel': { en: 'carousel', es: 'carrusel' },
  'page.caseStudy': { en: 'case study', es: 'caso de estudio' },
  'page.changesAndGoverningLaw': { en: 'Changes and governing law', es: 'Cambios y ley aplicable' },
  'page.choosingTheRightLevelOfAbstraction': {
    en: 'Choosing the right level of abstraction across frontend, backend, and platform work when products need to move fast.',
    es: 'Elegir el nivel de abstracción adecuado en frontend, backend y plataforma cuando el producto necesita avanzar rápido.'
  },
  'page.choosingToolsForTheJob': { en: 'Choosing tools for the job', es: 'Elegir herramientas para el trabajo' },
  'page.ciCdAndReleaseAutomation': { en: 'CI/CD and release automation', es: 'CI/CD y automatización de entregas' },
  'page.clearDelivery': { en: 'Clear delivery.', es: 'Entregas claras.' },
  'page.clearExpectationsForUsingThisPortfolio': {
    en: 'Clear expectations for using this portfolio, blog, and the resources shared here.',
    es: 'Expectativas claras para usar este portafolio, blog y los recursos compartidos aquí.'
  },
  'page.clearExplanationsAndGenerousKnowledgeSharing': {
    en: 'Clear explanations and generous knowledge sharing, in the words of people I’ve worked with.',
    es: 'Explicaciones claras y conocimiento compartido con generosidad, en palabras de quienes han trabajado conmigo.'
  },
  'page.client': { en: 'Client', es: 'Cliente' },
  'page.clients': { en: 'Clients', es: 'Clientes' },
  'page.clientAndProductWorkWhereArchitecture': {
    en: 'The product decisions, code, and teamwork behind online stores, live broadcasts, and esports tournaments.',
    es: 'Las decisiones de producto, el código y el trabajo en equipo detrás de tiendas en línea, transmisiones en vivo y torneos de esports.'
  },
  'page.clientWebAndroidAndCommerceWork': {
    en: 'Client web, Android, and commerce work across Rails, AngularJS, Java, and WordPress.',
    es: 'Trabajo web, Android y de comercio para clientes con Rails, AngularJS, Java y WordPress.'
  },
  'page.closeCountryDetails': { en: 'Close country details', es: 'Cerrar detalles del país' },
  'page.cloudflareHostsTheSiteAndProvides': {
    en: 'Cloudflare hosts the site and provides aggregate traffic metrics. When enabled, Cloudflare Web Analytics counts visits and page performance without cookies, local storage, or fingerprinting, and does not track you across sites.',
    es: 'Cloudflare aloja el sitio y ofrece métricas agregadas de tráfico. Cuando está habilitado, Cloudflare Web Analytics cuenta visitas y mide el rendimiento sin cookies, almacenamiento local ni huellas digitales, y no te rastrea entre sitios.'
  },
  'page.codeQualityAndDeveloperExperience': {
    en: 'Code quality and developer experience',
    es: 'Calidad del código y experiencia de desarrollo'
  },
  'page.codeQualityAndDx': { en: 'Code quality and DX', es: 'Calidad de código y DX' },
  'page.codeStandardsTeamsActuallyAdopt': {
    en: 'Code standards teams actually adopt',
    es: 'Estándares de código que los equipos adoptan'
  },
  'page.collaboration': { en: 'Collaboration', es: 'Colaboración' },
  'page.colleagueSameTeam': { en: 'Colleague, same team', es: 'Colega del mismo equipo' },
  'page.colombiaIsWhereIMFrom': {
    en: 'Colombia is where I’m from. Paraguay is part of my story as both a destination and my country of residence: I have been there seven times, with visits to Asunción, Encarnación, and Ciudad del Este.',
    es: 'Soy de Colombia. Paraguay es parte de mi historia como destino y país de residencia: he estado allí siete veces, con visitas a Asunción, Encarnación y Ciudad del Este.'
  },
  'page.colombianRootsAResidentOfParaguay': {
    en: 'Colombian roots. A resident of Paraguay.',
    es: 'Raíces colombianas. Residente en Paraguay.'
  },
  'page.colombiaParaguay': { en: 'Colombia, Paraguay,', es: 'Colombia, Paraguay,' },
  'page.commerceSaasGamingRealEstateAnd': {
    en: 'Commerce, SaaS, gaming, real estate, and community. Each brought a different problem to solve.',
    es: 'Comercio, SaaS, videojuegos, bienes raíces y comunidad. Cada ámbito trajo un problema distinto por resolver.'
  },
  'page.commonQuestions': { en: 'Common questions', es: 'Preguntas frecuentes' },
  'page.commonReactInterviewQuestionsDecodedWhat': {
    en: 'Common React interview questions decoded: what they really test, how to structure your thinking out loud, and the patterns worth knowing cold before any technical screen.',
    es: 'Las preguntas habituales de entrevistas de React: qué evalúan, cómo explicar tu razonamiento y qué patrones conviene dominar antes de una entrevista técnica.'
  },
  'page.communicationReliabilityAndHelpingPeopleDo': {
    en: 'Communication, reliability, and helping people do better work together—in their own words.',
    es: 'Comunicación, confianza y ayuda para trabajar mejor en equipo, en sus propias palabras.'
  },
  'page.communityBuilding': { en: 'Community building', es: 'Construcción de comunidad' },
  'page.communityImpact': { en: 'Community impact', es: 'Impacto en la comunidad' },
  'page.communityTalksWorkshopsAndMentorshipAcross': {
    en: 'Community talks, workshops, and mentorship across experience levels',
    es: 'Charlas, talleres y mentoría para distintos niveles de experiencia'
  },
  'page.communityTalksWorkshopsAndMentorshipThrough': {
    en: 'Community talks, workshops, and mentorship through one of Medellin’s most active React groups.',
    es: 'Charlas, talleres y mentoría en uno de los grupos de React más activos de Medellín.'
  },
  'page.companyOrEvent': { en: 'Company or event', es: 'Empresa o evento' },
  'page.companyTalksAndClientWorkshops': {
    en: 'Company Talks and Client Workshops',
    es: 'Charlas empresariales y talleres para clientes'
  },
  'page.complexIdeasExplainedClearly': {
    en: 'Complex ideas, explained clearly.',
    es: 'Ideas complejas, explicadas con claridad.'
  },
  'page.conferenceAndMeetupTalks': { en: 'Conference and meetup talks', es: 'Charlas en conferencias y encuentros' },
  'page.connectedWebBrokerAndMobileWorkflows': {
    en: 'Connected web, broker, and mobile workflows',
    es: 'Flujos conectados entre web, agentes y móvil'
  },
  'page.connectWithSantiago': { en: 'Connect with Santiago', es: 'Contactar con Santiago' },
  'page.consistencyBeatsPerfection': { en: 'Consistency beats perfection', es: 'La constancia supera a la perfección' },
  'page.contactForm': { en: 'Contact form', es: 'Formulario de contacto' },
  'page.context': { en: 'Context', es: 'Contexto' },
  'page.continueExploring': { en: 'Continue exploring', es: 'Seguir explorando' },
  'page.coOrganizeOneOfMedellinS': {
    en: "Co-organize one of Medellín's most active React communities, sustaining free meetups and workshops that drew 100+ participants at peak sessions.",
    es: 'Coorganizo una de las comunidades de React más activas de Medellín, con encuentros y talleres gratuitos que han reunido a más de 100 participantes.'
  },
  'page.coOrganizer': { en: 'Co-Organizer', es: 'Coorganizador' },
  'page.countries': { en: 'countries', es: 'países' },
  'page.countriesAbroad': { en: 'countries abroad', es: 'países en el extranjero' },
  'page.cssSassAndPreprocessors': { en: 'CSS, Sass, and Preprocessors', es: 'CSS, Sass y preprocesadores' },
  'page.ctoAndCoFounder': { en: 'CTO & Co-Founder', es: 'CTO y cofundador' },
  'page.currentChapter': { en: 'Current chapter', es: 'Capítulo actual' },
  'page.dataAndState': { en: 'Data & state', es: 'Datos y estado' },
  'page.datesTeamSizeTheProblemYou': {
    en: 'Dates, team size, the problem you want to solve…',
    es: 'Fechas, tamaño del equipo, el problema que quieres resolver…'
  },
  'page.deliveryAutomation': { en: 'Delivery automation', es: 'Automatización de entregas' },
  'page.deliveryOutcome': { en: 'Delivery outcome', es: 'Resultado esperado' },
  'page.deliveryRhythmForGrowingTeams': {
    en: 'Delivery rhythm for growing teams',
    es: 'Ritmo de entregas para equipos en crecimiento'
  },
  'page.deliverySystems': { en: 'Delivery systems', es: 'Sistemas de entrega' },
  'page.desktop': { en: 'Desktop', es: 'Escritorio' },
  'page.developerExperience': { en: 'Developer Experience', es: 'Experiencia de desarrollo' },
  'page.developerExperience7': { en: 'Developer experience', es: 'Experiencia de desarrollo' },
  'page.developerExperienceAndEngineeringQuality': {
    en: 'Developer Experience & Engineering Quality',
    es: 'Experiencia de desarrollo y calidad de ingeniería'
  },
  'page.developerExperienceAndQualitySystemsThat': {
    en: 'Developer experience and quality systems that compound',
    es: 'Experiencia de desarrollo y sistemas de calidad que se potencian'
  },
  'page.developerExperienceAutomationTestingLintingAnd': {
    en: 'Developer experience, automation, testing, linting, and CI/CD systems that reduce review noise.',
    es: 'Experiencia de desarrollo, automatización, pruebas, linting y sistemas de CI/CD que reducen el ruido en las revisiones.'
  },
  'page.developerExperienceFieldGuides': {
    en: 'Developer experience field guides',
    es: 'Guías prácticas de experiencia de desarrollo'
  },
  'page.developerExperienceGuide': { en: 'Developer experience guide', es: 'Guía de experiencia de desarrollo' },
  'page.developerExperienceIsAnOperatingSystem': {
    en: 'Developer experience is an operating system for delivery.',
    es: 'La experiencia de desarrollo es un sistema operativo para las entregas.'
  },
  'page.developerExperienceIsTheQualityOf': {
    en: 'Developer experience is the quality of the system around software delivery: how clearly people can understand, change, verify, release, and recover the product. The goal is not more tooling. It is less avoidable friction and more trustworthy feedback.',
    es: 'La experiencia de desarrollo es la calidad del sistema que rodea la entrega de software: la claridad para comprender, cambiar, verificar, publicar y recuperar el producto. El objetivo es menos fricción evitable y retroalimentación más fiable.'
  },
  'page.devopsAndArchitecture': { en: 'DevOps & Architecture', es: 'DevOps y arquitectura' },
  'page.diagnostics': { en: 'Diagnostics', es: 'Diagnósticos' },
  'page.differentFormatsFitDifferentGoalsPick': {
    en: 'Different formats fit different goals. Pick the one that matches your audience and the outcome you want from the session.',
    es: 'Cada formato sirve para un objetivo distinto. Elige el que encaje con tu público y el resultado que buscas.'
  },
  'page.documentTheDecisionOnceEncodeThe': {
    en: 'Document the decision once, encode the deterministic part in linting or tests, and leave the genuinely contextual part visible for human review.',
    es: 'Documenta la decisión una vez, convierte la parte determinista en reglas o pruebas y deja visible lo que requiere criterio humano.'
  },
  'page.download2PageResumePdf': {
    en: 'Download 2-page resume PDF',
    es: 'Descargar currículum de 2 páginas en PDF (en inglés)'
  },
  'page.downloadFullCvPdf': { en: 'Download full CV PDF', es: 'Descargar currículum completo en PDF (en inglés)' },
  'page.dozensOfEventsSince2017': { en: 'Dozens of events since 2017', es: 'Decenas de eventos desde 2017' },
  'page.dxIsUxForYourTeam': {
    en: 'DX is UX for your team',
    es: 'La experiencia de desarrollo es la experiencia de usuario de tu equipo'
  },
  'page.eachTopicDrawsOnRealProject': {
    en: 'Each topic draws on real project experience — architecture choices made under constraint, delivery problems solved in production, and team dynamics at different scales.',
    es: 'Cada tema nace de proyectos reales: decisiones de arquitectura con restricciones, problemas de entrega resueltos en producción y dinámicas de equipos de distintos tamaños.'
  },
  'page.earlierExperience7': { en: 'Earlier experience', es: 'Experiencia anterior' },
  'page.educationalContent': { en: 'Educational content', es: 'Contenido educativo' },
  'page.effective': { en: 'Effective', es: 'En vigor desde' },
  'page.email': { en: 'Email', es: 'Correo' },
  'page.enablement': { en: 'enablement', es: 'capacitación' },
  'page.engineeringLead': { en: 'Lead Product Engineer.', es: 'Líder de ingeniería de producto.' },
  'page.engineeringLeader': { en: 'Lead Product Engineer', es: 'Líder de ingeniería de producto' },
  'page.engineeringLeaderAndFullStackArchitect': {
    en: 'Lead Product Engineer',
    es: 'Líder de ingeniería de producto'
  },
  'page.engineeringLeaderAndFullStackArchitect7': {
    en: 'Lead product engineer',
    es: 'Líder de ingeniería de producto'
  },
  'page.engineeringLeaderFullStackArchitect': {
    en: 'Lead Product Engineer · Full-stack web and mobile',
    es: 'Líder de ingeniería de producto · Web y móvil'
  },
  'page.engineeringLeaderFullStackArchitectAnd': {
    en: 'Lead Product Engineer and co-organizer of ReactJS Colombia.',
    es: 'Líder de ingeniería de producto y coorganizador de ReactJS Colombia.'
  },
  'page.engineeringLeadership': { en: 'Engineering leadership', es: 'Liderazgo de ingeniería' },
  'page.engineeringManagerAndHeadOfEngineering': {
    en: 'Full-stack web and mobile development',
    es: 'Desarrollo full-stack para web y móvil'
  },
  'page.engineeringQuality': { en: 'Engineering quality', es: 'Calidad de ingeniería' },
  'page.engineeringRoles': { en: 'Engineering roles', es: 'Roles de ingeniería' },
  'page.englishAndSpanish': { en: 'English & Spanish', es: 'Inglés y español' },
  'page.entrepreneurship': { en: 'Entrepreneurship', es: 'Emprendimiento' },
  'page.event': { en: 'Event', es: 'Evento' },
  'page.everySessionICanRecoverSo': {
    en: 'Every session I can recover so far, combining public event records with clearly labeled private and reconstructed talks from earlier in my career.',
    es: 'Las sesiones que he podido recuperar, combinando registros públicos con charlas privadas y reconstruidas claramente identificadas de etapas anteriores.'
  },
  'page.everySessionIsShapedAroundThe': {
    en: 'Every session is shaped around the audience, constraints, and outcome—not pulled from a generic deck.',
    es: 'Cada sesión se adapta al público, las limitaciones y el resultado esperado, en lugar de partir de una presentación genérica.'
  },
  'page.evidenceDecisionsAndImplementationDetails': {
    en: 'Evidence, decisions, and implementation details.',
    es: 'Evidencia, decisiones y detalles de implementación.'
  },
  'page.experienceAndImpact': { en: 'Experience and impact', es: 'Experiencia e impacto' },
  'page.exploreACountry': { en: 'Explore a country', es: 'Explora un país' },
  'page.exploreAllCountriesAndPlacesIn': {
    en: 'Explore all countries and places in the travel notebook below. The interactive map needs JavaScript.',
    es: 'Explora los países y lugares en el cuaderno de viajes de abajo. El mapa interactivo necesita JavaScript.'
  },
  'page.exploreAstroDoctor': { en: 'Explore Astro Doctor', es: 'Explorar Astro Doctor' },
  'page.exploreLumenUi': { en: 'Explore Lumen UI', es: 'Explorar Lumen UI' },
  'page.exploreMyHomeCountryAndThe': {
    en: 'Explore my home country and the countries I have visited',
    es: 'Explora mi país de origen y los países que he visitado'
  },
  'page.explorePerspectivesAndQuestionsWithYour': {
    en: 'Explore perspectives and questions with your audience.',
    es: 'Explorar perspectivas y preguntas con tu público.'
  },
  'page.exploreSantiagoMolinaSEngineeringWork': {
    en: 'Explore Santiago Molina’s engineering work across commerce, SaaS, gaming, and platforms, including architecture, delivery systems, and technical leadership.',
    es: 'Explora el trabajo de ingeniería de Santiago Molina en comercio, SaaS, videojuegos y plataformas: arquitectura, sistemas de entrega y liderazgo técnico.'
  },
  'page.explorePawl': { en: 'Explore Pawl', es: 'Explorar Pawl' },
  'page.exploreSpeaking': { en: 'Explore speaking', es: 'Explorar charlas' },
  'page.exploreTheCurrentWebsite': { en: 'Explore the current website', es: 'Explorar el sitio actual' },
  'page.exploreTheFullToolkit': { en: 'Explore the full toolkit', es: 'Explorar herramientas' },
  'page.exploreThePlacesIHaveVisited': {
    en: 'Explore the places I have visited across the Americas, Europe, and Asia, from my roots in Colombia to life abroad as a resident of Paraguay.',
    es: 'Explora los lugares que he visitado en América, Europa y Asia, desde mis raíces en Colombia hasta mi vida en el extranjero como residente de Paraguay.'
  },
  'page.exploreTheProject': { en: 'Explore the project', es: 'Explorar el proyecto' },
  'page.exploreTheTimeline': { en: 'Explore the timeline', es: 'Explorar la cronología' },
  'page.exploreTheToolkit': { en: 'Explore the toolkit', es: 'Explorar las herramientas' },
  'page.exploreTheVersions': { en: 'Explore the versions', es: 'Explorar las versiones' },
  'page.exploreThisProfile': { en: 'Explore this profile', es: 'Explorar este perfil' },
  'page.fastContentHeavySites': { en: 'Fast content-heavy sites', es: 'Sitios rápidos con mucho contenido' },
  'page.fasterCheaperAutomation': { en: 'Faster, cheaper automation', es: 'Automatización más rápida y económica' },
  'page.fasterDeployments': { en: 'Faster deployments', es: 'Despliegues más rápidos' },
  'page.fastLocalChecksFocusedEditorGuidance': {
    en: 'Fast local checks, focused editor guidance, and one dependable quality command shorten the distance between a mistake and a useful explanation.',
    es: 'Los controles locales rápidos, la guía precisa en el editor y un comando de calidad fiable acortan la distancia entre un error y una explicación útil.'
  },
  'page.fieldGuides': { en: 'Field guides', es: 'Guías prácticas' },
  'page.fieldNotes': { en: 'Field notes', es: 'Notas de campo' },
  'page.fiveKindsOfWorkAllBuilt': {
    en: 'Five kinds of work, all built on the same things: shipping real products, leading teams, and making engineering easier.',
    es: 'Cinco tipos de trabajo con una base común: entregar productos reales, liderar equipos y facilitar la ingeniería.'
  },
  'page.forAnythingPrivacyRelated': { en: 'for anything privacy-related.', es: 'para cualquier tema de privacidad.' },
  'page.forAQuickIntroduction': { en: 'For a quick introduction', es: 'Para una presentación breve' },
  'page.formalComplaints': { en: 'Formal complaints', es: 'Reclamaciones formales' },
  'page.formats': { en: 'Formats', es: 'Formatos' },
  'page.formatsAvailableForSpeakingEngagements': {
    en: 'Formats available for speaking engagements',
    es: 'Formatos disponibles para charlas y eventos'
  },
  'page.forQuestionsAboutTheseTermsOr': {
    en: 'For questions about these terms or permission to reuse site material, email',
    es: 'Para preguntas sobre estos términos o permisos de reutilización, escribe a'
  },
  'page.forRealTeams': { en: 'for real teams', es: 'para equipos reales' },
  'page.forRecruitersAndFullerBriefs': {
    en: 'For recruiters and fuller briefs',
    es: 'Para selección de personal y propuestas más completas'
  },
  'page.forTeamsThatStillShip': { en: 'for teams that still ship', es: 'para equipos que siguen entregando' },
  'page.fourPracticesKeepDeveloperExperienceWork': {
    en: 'Four practices keep developer-experience work tied to product delivery instead of turning it into a collection of disconnected tools.',
    es: 'Cuatro prácticas conectan la experiencia de desarrollo con la entrega del producto y evitan una colección de herramientas desconectadas.'
  },
  'page.fromPeopleIVeManagedWorked': {
    en: 'From people I’ve managed, worked beside, and built for.',
    es: 'De personas a quienes he liderado, con quienes he trabajado y para quienes he construido.'
  },
  'page.fromTheArchive': { en: 'From the archive', es: 'Del archivo' },
  'page.frontEnd': { en: 'Front-End', es: 'Frontend' },
  'page.frontendArchitecture': { en: 'Frontend architecture', es: 'Arquitectura frontend' },
  'page.frontEndLead': { en: 'Front-End Lead', es: 'Líder de frontend' },
  'page.fullCv': { en: 'Full CV', es: 'Currículum completo' },
  'page.fullCycleDeliveryFromSalesConversations': {
    en: 'Full-cycle delivery from sales conversations to launch',
    es: 'Entregas de ciclo completo, desde las conversaciones comerciales hasta el lanzamiento'
  },
  'page.fullGoogleAdManagerProgrammaticInfrastructure': {
    en: 'Full Google Ad Manager programmatic infrastructure shipped from scratch',
    es: 'Infraestructura programática completa de Google Ad Manager construida desde cero'
  },
  'page.fullStackDelivery': { en: 'Full-stack delivery', es: 'Entregas full-stack' },
  'page.fullStackDeveloper': { en: 'Full Stack Developer', es: 'Desarrollador full-stack' },
  'page.fullStackEngineering': { en: 'Full-Stack Engineering', es: 'Ingeniería full-stack' },
  'page.goHome': { en: 'Go home', es: 'Ir al inicio' },
  'page.goodDeveloperExperienceMakesTheCorrect': {
    en: 'Good developer experience makes the correct path easier to discover, the risky path easier to detect, and failures easier to recover from. It combines architecture, documentation, tooling, tests, release processes, and team agreements into one coherent feedback system.',
    es: 'Una buena experiencia de desarrollo facilita descubrir el camino correcto, detectar el riesgo y recuperarse de los fallos. Integra arquitectura, documentación, herramientas, pruebas, entregas y acuerdos de equipo en un sistema coherente de retroalimentación.'
  },
  'page.goodFit': { en: 'Good fit', es: 'Ideal para' },
  'page.goodFitForPanelsAmasAnd': {
    en: 'Good fit for panels, AMAs, and conversations about technical leadership, full-stack execution, and developer culture.',
    es: 'Ideal para paneles, preguntas abiertas y conversaciones sobre liderazgo técnico, ejecución full-stack y cultura de desarrollo.'
  },
  'page.goodSoftwareTakesMoreThanCode': {
    en: 'Good software takes more than code.',
    es: 'El buen software necesita más que código.'
  },
  'page.growingOurTeam': { en: 'Growing our team', es: 'Hacer crecer nuestro equipo' },
  'speaking.communityGrowth': { en: 'Growing ReactJS Colombia', es: 'Hacer crecer ReactJS Colombia' },
  'page.growingTeamsAndCompanies': { en: 'Growing teams and companies', es: 'Equipos y empresas en crecimiento' },
  'page.handsOnLeadershipForCompaniesThat': {
    en: 'Hands-on leadership for companies that are growing: clearer standards, calmer releases, and stronger technical decisions.',
    es: 'Liderazgo práctico para empresas en crecimiento: estándares más claros, entregas más tranquilas y mejores decisiones técnicas.'
  },
  'page.handsOnSessionsAroundReactTypescript': {
    en: 'Hands-on sessions around React, TypeScript, testing, tooling, and workflow design for teams that want to level up together.',
    es: 'Sesiones prácticas de React, TypeScript, pruebas, herramientas y diseño de flujos para equipos que quieren mejorar juntos.'
  },
  'page.haveAShortCall': { en: 'Have a short call', es: 'Tener una llamada breve' },
  'page.haveSomethingInMind': { en: 'Have something in mind?', es: '¿Tienes algo en mente?' },
  'page.helpfulDetails': { en: 'Helpful details', es: 'Detalles útiles' },
  'page.helpingCoOrganizeMeetupsWorkshopsAnd': {
    en: 'Helping co-organize meetups, workshops, and speaker-friendly community events.',
    es: 'Ayudando a coorganizar encuentros, talleres y eventos comunitarios que apoyan a los ponentes.'
  },
  'page.highTrafficSportsMediaPlatformAnd': {
    en: 'High-traffic sports media platform and programmatic ad infrastructure for one of the world’s most recognized extreme sports brands.',
    es: 'Plataforma de medios deportivos de alto tráfico e infraestructura publicitaria programática para una reconocida marca de deportes extremos.'
  },
  'page.hiringOnboardingAndMentoring': {
    en: 'Hiring, onboarding, and mentoring',
    es: 'Contratación, incorporación y mentoría'
  },
  'page.history': { en: 'History', es: 'Historia' },
  'page.homepageAtDesktopSize': { en: 'homepage at desktop size', es: 'página de inicio en escritorio' },
  'page.homepageAtMobileSize': { en: 'homepage at mobile size', es: 'página de inicio en móvil' },
  'page.howDoWeGetStarted': { en: 'How do we get started?', es: '¿Cómo empezamos?' },
  'page.howIsTheWorkScoped': { en: 'How is the work scoped?', es: '¿Cómo se define el alcance del trabajo?' },
  'page.howSanti020kComStoresPreferencesRecent': {
    en: 'How santi020k.com stores preferences, recent searches, offline pages, and data sent to third-party services.',
    es: 'Cómo santi020k.com guarda preferencias, búsquedas recientes, páginas sin conexión y datos enviados a servicios de terceros.'
  },
  'page.howStandardsAutomationAndDeliverySystems': {
    en: 'How standards, automation, and delivery systems reduce pressure and help teams make better decisions sooner.',
    es: 'Cómo los estándares, la automatización y los sistemas de entrega reducen la presión y permiten tomar mejores decisiones antes.'
  },
  'page.howToAutomateFrontEndProcesses': {
    en: 'How to Automate Front End Processes (and Not Die Trying)',
    es: 'Cómo automatizar procesos frontend sin morir en el intento'
  },
  'page.howWeWorkTowardIt': { en: 'How we work toward it', es: 'Cómo trabajamos para lograrlo' },
  'page.iAimToAcknowledgePrivacyAnd': {
    en: '. I aim to acknowledge privacy and deletion requests within five business days.',
    es: '. Intento responder las solicitudes de privacidad y eliminación en un máximo de cinco días hábiles.'
  },
  'page.iAimToAcknowledgeReportsWithin': {
    en: '. I aim to acknowledge reports within five business days and share a resolution timeline once the barrier is reproduced.',
    es: '. Intento responder los informes en un máximo de cinco días hábiles y compartir un plazo de solución tras reproducir la barrera.'
  },
  'page.iDLikeHelpGrowingOur': {
    en: 'I’d like help growing our engineering team.',
    es: 'Me gustaría recibir ayuda para hacer crecer nuestro equipo de ingeniería.'
  },
  'page.iDLikeHelpImprovingOur': {
    en: 'I’d like help improving our code quality and developer experience.',
    es: 'Me gustaría recibir ayuda para mejorar la calidad de nuestro código y la experiencia de desarrollo.'
  },
  'page.iDLikeHelpUsingAi': {
    en: 'I’d like help using AI in our engineering work.',
    es: 'Me gustaría recibir ayuda para usar IA en nuestro trabajo de ingeniería.'
  },
  'page.iDLikeToInviteYou': {
    en: 'I’d like to invite you to give a talk or workshop.',
    es: 'Me gustaría invitarte a dar una charla o taller.'
  },
  'page.iDLikeToTalkAbout': { en: 'I’d like to talk about a project.', es: 'Me gustaría conversar sobre un proyecto.' },
  'page.ifSomethingBlocksYouSendThe': {
    en: 'If something blocks you, send the exact page and task.',
    es: 'Si algo te impide continuar, indica la página y la tarea exactas.'
  },
  'contact.retryHelp': {
    en: 'If WhatsApp didn’t open, try again. You can edit your details above before retrying.',
    es: 'Si WhatsApp no se abrió, inténtalo de nuevo. Puedes editar tus datos arriba antes de reintentar.'
  },
  'page.iGiveTechTalksLeadEngineering': {
    en: 'I give tech talks, lead engineering teams, and help companies grow with better code quality and practical AI. Tell me what you’re working on and we’ll find the right shape.',
    es: 'Doy charlas técnicas, lidero equipos de ingeniería y ayudo a las empresas a crecer con mejor código e IA práctica. Cuéntame en qué trabajas y encontraremos el formato adecuado.'
  },
  'page.iHelpTeamsTurnComplexProblems': {
    en: 'I help teams turn complex problems into products that hold up. Architecture decisions, delivery systems, and hands-on technical leadership, from startup pressure to scale-up complexity.',
    es: 'Ayudo a los equipos a convertir problemas complejos en productos sólidos. Decisiones de arquitectura, sistemas de entrega y liderazgo técnico práctico, desde la presión inicial hasta los retos de crecer.'
  },
  'page.iImproveLintingTestingCiCd': {
    en: 'I improve linting, testing, CI/CD, and documentation so teams spend less time on repeated fixes and release friction.',
    es: 'Mejoro linting, pruebas, CI/CD y documentación para que los equipos dediquen menos tiempo a correcciones repetidas y dificultades de entrega.'
  },
  'page.iLikeBeingCloseToThe': {
    en: 'I like being close to the product and close to the code. The best technical leadership I have seen is practical, calm, and specific enough that teams can move faster without guessing what “good” means.',
    es: 'Me gusta estar cerca del producto y del código. El mejor liderazgo técnico que he visto es práctico, sereno y lo bastante concreto para que el equipo avance sin adivinar qué significa hacer un buen trabajo.'
  },
  'contact.locationAnswer': {
    en: 'I live in Medellín, Colombia (UTC−5), and work remotely with teams worldwide. My hours overlap fully with North and South American time zones.',
    es: 'Vivo en Medellín, Colombia (UTC−5), y trabajo en remoto con equipos de todo el mundo. Mi horario coincide plenamente con los husos horarios de América del Norte y del Sur.'
  },
  'page.iMCollectingTheStoriesBehind': {
    en: 'I’m collecting the stories behind these journeys. Start with the residency guide. Travel posts will join my blog as I finish writing them.',
    es: 'Estoy reuniendo las historias de estos viajes. Empieza por la guía de residencia. Los artículos se sumarán al blog a medida que los termine.'
  },
  'page.iMFromColombiaThisIs': {
    en: 'I’m from Colombia. This is where my story begins.',
    es: 'Soy de Colombia. Aquí empieza mi historia.'
  },
  'page.iMHiringForAnEngineering': {
    en: 'I’m hiring for an engineering role and think you could be a fit.',
    es: 'Estoy contratando para un rol de ingeniería y creo que podrías encajar.'
  },
  'page.improvesDelivery': { en: 'improves delivery.', es: 'mejore las entregas.' },
  'page.iMStartingThisJournalWith': {
    en: 'I’m starting this journal with the places. Over time, I’ll add the stories behind them: everyday life while traveling, working from different places, and the memories I want to keep.',
    es: 'Empiezo este diario por los lugares. Con el tiempo sumaré las historias: la vida cotidiana al viajar, trabajar desde distintos sitios y los recuerdos que quiero conservar.'
  },
  'page.includeTheEventAudienceDateRange': {
    en: 'Include the event, audience, date range, preferred format, and the outcome you want attendees to leave with.',
    es: 'Incluye el evento, el público, las fechas, el formato preferido y lo que esperas que se lleven los asistentes.'
  },
  'page.inclusion': { en: 'Inclusion', es: 'Inclusión' },
  'page.independentProduct': { en: 'Independent product', es: 'Producto independiente' },
  'page.intellectualProperty': { en: 'Intellectual property', es: 'Propiedad intelectual' },
  'page.interfaces': { en: 'Interfaces', es: 'Interfaces' },
  'page.internalEngineering': { en: 'Internal engineering', es: 'Ingeniería interna' },
  'page.interviews': { en: 'Interviews', es: 'Entrevistas' },
  'page.inTheirWords': { en: 'In their words', es: 'En sus palabras' },
  'page.intoClearDefaults': { en: 'into clear defaults', es: 'en criterios claros' },
  'page.introduceAnIdeaAndOpenA': {
    en: 'Introduce an idea and open a conversation.',
    es: 'Presentar una idea y abrir la conversación.'
  },
  'page.inviteSantiagoMolinaToSpeakTalk': {
    en: 'Talk to Santiago Molina about a lead or staff product engineering role, a web or mobile project, a workshop, or a speaking invitation.',
    es: 'Habla con Santiago Molina sobre un rol de ingeniería de producto, un proyecto web o móvil, un taller o una invitación a dar una charla.'
  },
  'page.iReplyOnWhatsappWithQuestions': {
    en: 'I reply on WhatsApp with questions or a time to talk. You can also book a call directly.',
    es: 'Respondo por WhatsApp con preguntas o un horario para conversar. También puedes reservar una llamada directamente.'
  },
  'page.itDependsOnTheGoalA': {
    en: 'It depends on the goal: a single talk, a workshop, a focused improvement project, or a longer engagement. We agree on scope and timing after the first conversation.',
    es: 'Depende del objetivo: una charla, un taller, una mejora concreta o una colaboración más larga. Acordamos el alcance y los plazos después de la primera conversación.'
  },
  'page.iWorkToKeepTheSite': {
    en: 'I work to keep the site useful and accurate, but content may become outdated and the site may occasionally be unavailable. The site and its content are provided as available, without guarantees that every page will always be complete, current, uninterrupted, or error-free.',
    es: 'Trabajo para mantener el sitio útil y preciso, pero el contenido puede quedar desactualizado y el sitio puede no estar disponible ocasionalmente. El sitio y su contenido se ofrecen según su disponibilidad, sin garantizar que todas las páginas estén siempre completas, actualizadas, ininterrumpidas o libres de errores.'
  },
  'page.july262026': { en: 'July 26, 2026', es: '26 de julio de 2026' },
  'page.jumpToADesignEra': { en: 'Jump to a design era', es: 'Ir a una etapa de diseño' },
  'page.keepExploring': { en: 'Keep exploring', es: 'Sigue explorando' },
  'page.keepFeedbackClose': { en: 'Keep feedback close', es: 'Acerca la retroalimentación' },
  'page.keyboardFirst': { en: 'Keyboard first', es: 'Prioridad al teclado' },
  'page.keyImpact': { en: 'Key Impact', es: 'Impacto principal' },
  'page.knownLimits': { en: 'Known limits', es: 'Límites conocidos' },
  'page.languages': { en: 'Languages', es: 'Idiomas' },
  'page.largestCrossFunctionalTeamLedAcross': {
    en: 'Largest cross-functional team led across product, design, frontend, and backend.',
    es: 'Mayor equipo multidisciplinario liderado, con producto, diseño, frontend y backend.'
  },
  'page.largestTeamLed': { en: 'Largest team led', es: 'Mayor equipo liderado' },
  'page.lastReviewed': { en: 'Last reviewed', es: 'Última revisión:' },
  'page.lastReviewed7': { en: '. Last reviewed', es: '. Última revisión:' },
  'page.latestWriting': { en: 'Latest writing', es: 'Artículos recientes' },
  'page.leadershipMeansFewerDecisionsUnderPressure': {
    en: 'Leadership means fewer decisions under pressure',
    es: 'Liderar es reducir las decisiones bajo presión'
  },
  'page.leadingATeamOfNearly16At': {
    en: 'Leading a team of nearly 16 at Void',
    es: 'Liderazgo de un equipo de casi 16 personas en Void'
  },
  'page.leadProductDesigner': { en: 'Lead Product Designer', es: 'Diseñadora principal de producto' },
  'page.learnedTestingReviewsAndReleaseDiscipline': {
    en: 'Learned testing, reviews, and release discipline under real deadlines',
    es: 'Pruebas, revisiones y disciplina de entregas con plazos reales'
  },
  'page.legal': { en: 'Legal', es: 'Legal' },
  'page.letSTalk': { en: 'Let’s talk.', es: 'Conversemos.' },
  'page.limitationOfLiability': { en: 'Limitation of liability', es: 'Limitación de responsabilidad' },
  'page.lintingTestingCiCdAndShared': {
    en: 'Linting, testing, CI/CD, and shared components that keep a codebase easy to change as it grows.',
    es: 'Linting, pruebas, CI/CD y componentes compartidos para mantener el código fácil de cambiar a medida que crece.'
  },
  'page.lumenUiTechnicalHighlights': {
    en: 'Lumen UI · Technical highlights',
    es: 'Lumen UI · Aspectos técnicos destacados'
  },
  'page.luxuryRealEstateWebBackOffice': {
    en: 'Luxury real estate web, back-office, and mobile experiences that improved broker workflows.',
    es: 'Experiencias web, administrativas y móviles de bienes raíces de lujo que mejoraron el trabajo de los agentes.'
  },
  'page.makeTheFeedbackSystemExplicit': {
    en: 'Make the feedback system explicit.',
    es: 'Haz explícito el sistema de retroalimentación.'
  },
  'page.makeThePathClear': { en: 'Make the path clear.', es: 'Aclara el camino.' },
  'page.managedSantiagoAtOpticPower': {
    en: 'Managed Santiago at Optic Power',
    es: 'Fue responsable de Santiago en Optic Power'
  },
  'page.marconeFirstContentfulPaintImprovedBy': {
    en: 'Marcone: First Contentful Paint improved by 60%',
    es: 'Marcone: primera presentación de contenido mejorada en un 60%'
  },
  'page.marconeLighthouseScore': { en: 'Marcone: Lighthouse score', es: 'Marcone: puntuación de Lighthouse' },
  'page.marconeLighthouseScoreImprovedFrom35': {
    en: 'Marcone: Lighthouse score improved from 35 to 98',
    es: 'Marcone: puntuación de Lighthouse de 35 a 98'
  },
  'page.marconeTimeToInteractiveDroppedBy': {
    en: 'Marcone: Time to Interactive dropped by 75%',
    es: 'Marcone: tiempo hasta la interacción reducido en un 75%'
  },
  'page.measureFriction': { en: 'Measure friction', es: 'Mide la fricción' },
  'page.measureWhatChanges': { en: 'Measure what changes.', es: 'Mide lo que cambia.' },
  'page.measuringDeveloperExperience': {
    en: 'Measuring developer experience',
    es: 'Medir la experiencia de desarrollo'
  },
  'page.meetups': { en: 'Meetups', es: 'Encuentros' },
  'page.meetupsInternalEngineeringTalksWorkshopsAnd': {
    en: 'Meetups, internal engineering talks, workshops, and leadership roundtables.',
    es: 'Encuentros, charlas técnicas internas, talleres y mesas de liderazgo.'
  },
  'page.messageMeOnWhatsapp': { en: 'Message me on WhatsApp', es: 'Escríbeme por WhatsApp' },
  'page.messageOnWhatsapp': { en: 'Message on WhatsApp', es: 'Escribir por WhatsApp' },
  'page.minRead': { en: 'min read', es: 'min de lectura' },
  'page.mobile': { en: 'Mobile', es: 'Móvil' },
  'page.modernizationWorkThatStillRespectsDelivery': {
    en: 'Modernization work that still respects delivery pressure',
    es: 'Modernización que respeta la presión de las entregas'
  },
  'page.modernizingFrontendSystemsAndHelpingTeams': {
    en: 'I build APIs and interfaces with Node.js, TypeScript, and React.',
    es: 'Desarrollo API e interfaces con Node.js, TypeScript y React.'
  },
  'page.moreThanOnePlace': { en: 'more than one place.', es: 'más de un lugar.' },
  'page.moreThanPlaces': { en: 'More than places', es: 'Más que lugares' },
  'page.multipleClientLaunchesInParallel': {
    en: 'Multiple client launches in parallel',
    es: 'Varios lanzamientos de clientes en paralelo'
  },
  'page.newsletterSubscriptionsAreProcessedByButtondown': {
    en: 'Newsletter subscriptions are processed by Buttondown. Comments are provided by Giscus through GitHub Discussions. When comments load, Giscus receives the page URL, which can include an open site-search query. These services also receive the information you submit and apply their own privacy terms.',
    es: 'Buttondown procesa las suscripciones al boletín. Giscus ofrece los comentarios mediante GitHub Discussions. Al cargar los comentarios, Giscus recibe la URL de la página, que puede incluir una búsqueda abierta del sitio. Estos servicios también reciben la información que envías y aplican sus propios términos de privacidad.'
  },
  'page.nextCountry': { en: 'Next country', es: 'País siguiente' },
  'page.noAdPixels': { en: 'No ad pixels', es: 'Sin píxeles publicitarios' },
  'page.noAdTrackersOrVisitorProfiles': {
    en: 'No ad trackers or visitor profiles. This page explains the browser storage and third-party services the site does use.',
    es: 'Sin rastreadores publicitarios ni perfiles de visitantes. Esta página explica el almacenamiento del navegador y los servicios de terceros que usa el sitio.'
  },
  'page.noProfiling': { en: 'No profiling', es: 'Sin perfiles' },
  'page.notesFromTheWorkAndThe': {
    en: 'Notes from the work, and the life around it. Software, books, games, and things worth figuring out.',
    es: 'Notas del trabajo y de la vida alrededor. Software, libros, videojuegos y cosas que vale la pena entender.'
  },
  'page.nothingLostEveryOldDoorStill': {
    en: 'Nothing lost. Every old door still opens.',
    es: 'Nada se pierde. Cada puerta sigue abierta.'
  },
  'page.notJustTheCode': { en: 'not just the code', es: 'además del código' },
  'page.nativeAndMobile': { en: 'Native & mobile', es: 'Nativo y móvil' },
  'page.numbersIndicateTheProjectsUsing': {
    en: 'Numbers count every project that lists each technology, from client work to my own products.',
    es: 'Los números cuentan todos los proyectos que usan cada tecnología, desde trabajo para clientes hasta productos propios.'
  },
  'page.october282026': { en: 'October 28, 2026', es: '28 de octubre de 2026' },
  'page.offline': { en: 'Offline', es: 'Sin conexión' },
  'page.offlineFallbackPageForTheSanti020k': {
    en: 'Offline fallback page for the santi020k portfolio and blog.',
    es: 'Página sin conexión del portafolio y blog de santi020k.'
  },
  'page.oldIdeasOpenDoors': { en: 'Old ideas. Open doors.', es: 'Ideas antiguas. Puertas abiertas.' },
  'page.onAMap': { en: 'on a map.', es: 'en un mapa.' },
  'page.oneMessageIsEnough': { en: 'One message is enough.', es: 'Un mensaje basta.' },
  'page.oneRuleSystemExpressedThroughA': {
    en: 'One rule system expressed through a CLI, ESLint, editor diagnostics, CI feedback, and agent guidance.',
    es: 'Un sistema de reglas expresado mediante CLI, ESLint, diagnósticos del editor, retroalimentación de CI y guía para agentes.'
  },
  'page.online': { en: 'Online', es: 'En línea' },
  'page.onContractMaintainedAndExtendedThe': {
    en: 'On contract, maintained and extended the official X Games platform for millions of fans while the new site launched, shipping geo-based live stream access and a Google Ad Manager integration.',
    es: 'Por contrato, mantuve y amplié la plataforma oficial de X Games para millones de fans mientras se lanzaba el sitio nuevo, con acceso a transmisiones por ubicación e integración con Google Ad Manager.'
  },
  'page.onThisPage': { en: 'On this page', es: 'En esta página' },
  'page.openDeck': { en: 'Open deck', es: 'Abrir presentación' },
  'page.openResume': { en: 'Open resume', es: 'Abrir currículum' },
  'page.opensWhatsappInANewTab': {
    en: 'Opens WhatsApp in a new tab. Nothing is stored on this site.',
    es: 'Abre WhatsApp en otra pestaña. No se guarda nada en este sitio.'
  },
  'page.opensWhatsappWebOrTheApp': { en: 'Opens WhatsApp Web or the app', es: 'Abre WhatsApp Web o la aplicación' },
  'page.openWhatsapp': { en: 'Open WhatsApp', es: 'Abrir WhatsApp' },
  'page.openWhatsappDirectly': { en: 'Open WhatsApp directly', es: 'Abrir WhatsApp directamente' },
  'page.openWhatsappDirectlyBookACall': {
    en: 'Open WhatsApp directly, book a call, or send an email.',
    es: 'Abre WhatsApp directamente, reserva una llamada o envía un correo.'
  },
  'page.operatingModel': { en: 'Operating model', es: 'Modelo de trabajo' },
  'page.optional': { en: 'optional', es: 'opcional' },
  'page.orChooseAnotherContactOptionBelow': {
    en: 'or choose another contact option below.',
    es: 'o elige otra opción de contacto abajo.'
  },
  'page.otherWaysToReachMe': { en: 'Other ways to reach me', es: 'Otras formas de contactarme' },
  'page.overTime': { en: 'over time.', es: 'a través del tiempo.' },
  'page.pageNotFound': { en: 'Page not found', es: 'Página no encontrada' },
  'page.panelsQAndA': { en: 'Panels, Q&A,', es: 'Paneles, preguntas y respuestas,' },
  'page.panelsQAndAAndFireside': {
    en: 'Panels, Q&A, and fireside chats',
    es: 'Paneles, preguntas y respuestas y conversaciones abiertas'
  },
  'page.patternsForGrowingReactAndTypescript': {
    en: 'Patterns for growing React and TypeScript codebases without turning them into a maze of exceptions and accidental complexity.',
    es: 'Patrones para hacer crecer proyectos de React y TypeScript sin convertirlos en un laberinto de excepciones y complejidad accidental.'
  },
  'page.people': { en: 'people', es: 'personas' },
  'page.peopleLearningTogether': { en: 'People learning together', es: 'Personas aprendiendo juntas' },
  'page.peopleOneTeam': { en: 'People, one team', es: 'Personas, un equipo' },
  'page.performanceIsAProductDecision': {
    en: 'Performance is a product decision',
    es: 'El rendimiento es una decisión de producto'
  },
  'page.personalPortfolio': { en: 'Personal portfolio', es: 'Portafolio personal' },
  'page.personalSiteMaintainedAlongsideOtherWork': {
    en: 'Personal site maintained alongside other work. Third-party embeds may lag behind first-party pages. Older articles are refreshed on a rolling basis.',
    es: 'Sitio personal mantenido junto con otros trabajos. Los elementos de terceros pueden quedar por detrás de las páginas propias. Los artículos antiguos se actualizan gradualmente.'
  },
  'page.pickAHighlightedCountry': { en: 'Pick a highlighted country.', es: 'Elige un país destacado.' },
  'page.pickATimeOnMyCalendar': { en: 'Pick a time on my calendar', es: 'Elige un horario en mi calendario' },
  'page.pickATopicAndAddA': {
    en: 'Pick a topic and add a line of context. I’ll write the message for you; you review it before sending.',
    es: 'Elige un tema y añade una línea de contexto. Prepararé el mensaje; tú lo revisas antes de enviarlo.'
  },
  'page.pickATopicAndAddALine': {
    en: 'Pick a topic and add a line of context. The form writes the WhatsApp message for you.',
    es: 'Elige un tema y añade una línea de contexto. El formulario prepara el mensaje de WhatsApp.'
  },
  'page.pickWhatFitsOrMixThem': { en: 'Pick what fits. Or mix them.', es: 'Elige lo que encaje. O combina opciones.' },
  'page.placesInMyNotebook': { en: 'Places in my notebook', es: 'Lugares en mi cuaderno' },
  'page.placesIVeKept': { en: 'Places I’ve kept', es: 'Lugares que he guardado' },
  'page.plainLanguage': { en: 'in plain language.', es: 'en palabras claras.' },
  'page.planAMeetup': { en: 'Plan a meetup', es: 'Planear un encuentro' },
  'page.planAPanel': { en: 'Plan a panel', es: 'Planear un panel' },
  'page.planASession': { en: 'Plan a session', es: 'Planear una sesión' },
  'page.planATeamSession': { en: 'Plan a team session', es: 'Planear una sesión de equipo' },
  'page.planAWorkshop': { en: 'Plan a workshop', es: 'Planear un taller' },
  'page.portfolio': { en: 'Portfolio', es: 'Portafolio' },
  'page.portraitOfSantiagoMolinaHoldingHisBabySon': {
    en: 'Santiago Molina holding his baby son.',
    es: 'Santiago Molina con su hijo bebé en brazos.'
  },
  'page.portraitOfSantiagoMolinaSmiling': {
    en: 'Portrait of Santiago Molina, smiling',
    es: 'Retrato de Santiago Molina, sonriendo'
  },
  'page.posts': { en: 'posts', es: 'artículos' },
  'page.practicalAutomationPatternsForFrontendWorkflows': {
    en: 'Practical automation patterns for frontend workflows — linting, testing pipelines, commit conventions, and the small systems changes that let teams ship with less daily friction.',
    es: 'Patrones prácticos de automatización del frontend: linting, pipelines de pruebas, convenciones de commits y pequeños cambios que reducen la fricción cotidiana de las entregas.'
  },
  'page.practicalSessionsForLocalCommunitiesAnd': {
    en: 'Practical sessions for local communities and engineering groups that want useful takeaways, not slideware.',
    es: 'Sesiones prácticas para comunidades y grupos de ingeniería que buscan aprendizajes útiles y aplicables.'
  },
  'page.practicalTakeaways': { en: 'Practical takeaways.', es: 'Aprendizajes prácticos.' },
  'page.practicalWaysToImproveToolingFeedback': {
    en: 'Practical ways to improve tooling, feedback loops, and everyday developer ergonomics without overengineering the process.',
    es: 'Formas prácticas de mejorar herramientas, ciclos de retroalimentación y trabajo cotidiano sin complicar de más el proceso.'
  },
  'page.practiceATechniqueWithYourTeam': {
    en: 'Practice a technique with your team.',
    es: 'Practicar una técnica con tu equipo.'
  },
  'page.preferAnotherChannel': { en: 'Prefer another channel?', es: '¿Prefieres otro canal?' },
  'page.present': { en: 'Present', es: 'Actualidad' },
  'page.preservedChapter': { en: 'Preserved chapter', es: 'Capítulo conservado' },
  'page.previous': { en: 'Previous', es: 'Anterior' },
  'page.previousCountry': { en: 'Previous country', es: 'País anterior' },
  'page.previouslyVisitedPagesMayStillBe': {
    en: 'Previously visited pages may still be available offline. The freshest posts, projects, and profile updates will appear once the site responds again.',
    es: 'Las páginas visitadas pueden seguir disponibles sin conexión. Los artículos, proyectos y cambios de perfil más recientes aparecerán cuando el sitio vuelva a responder.'
  },
  'page.principles': { en: 'Principles', es: 'Principios' },
  'page.privacyAndAnalytics': { en: 'Privacy & analytics', es: 'Privacidad y analítica' },
  'page.privacyQuestionsShouldBeEasyTo': {
    en: 'Privacy questions should be easy to ask.',
    es: 'Preguntar sobre privacidad debería ser sencillo.'
  },
  'page.privacyStatement': { en: 'Privacy statement', es: 'Declaración de privacidad' },
  'page.privatePhotoEditingForIphone': {
    en: 'Private photo editing for iPhone',
    es: 'Edición privada de fotos para iPhone'
  },
  'page.privateSessions': { en: 'Private sessions', es: 'Sesiones privadas' },
  'page.product': { en: 'Product', es: 'Producto' },
  'page.productDesignFrontendAndBackend': {
    en: 'Product, design, frontend, and backend.',
    es: 'Producto, diseño, frontend y backend.'
  },
  'page.productEngineeringShippedAcrossTeamLiquid': {
    en: 'Product engineering shipped across Team Liquid, NurtureBoss, and Stardust.gg client work.',
    es: 'Ingeniería de producto entregada para Team Liquid, NurtureBoss y Stardust.gg.'
  },
  'page.productionTechnologies': { en: 'Production technologies', es: 'Tecnologías en producción' },
  'page.productWorkSupportingBrandsSuchAs': {
    en: 'Product work supporting brands such as Rappi, Subway, and Telefónica',
    es: 'Trabajo de producto para marcas como Rappi, Subway y Telefónica'
  },
  'page.professionalRoles': { en: 'Professional roles', es: 'Roles profesionales' },
  'page.profile': { en: 'Profile', es: 'Perfil' },
  'page.projectEvidence': { en: 'Project evidence', es: 'Evidencia de proyectos' },
  'page.proof': { en: 'Proof', es: 'Resultados' },
  'page.protectTheFlow': { en: 'Protect the flow,', es: 'Protege el flujo,' },
  'page.publicArticlesOnDxToolingArchitecture': {
    en: 'Public articles on DX, tooling, architecture, and workflow topics that overlap with my talks.',
    es: 'Artículos públicos sobre experiencia de desarrollo, herramientas, arquitectura y flujos de trabajo relacionados con mis charlas.'
  },
  'page.publicRecord': { en: 'Public record', es: 'Registro público' },
  'page.publishedArticlesConnectedToDeveloperExperience': {
    en: 'Published articles connected to developer experience, engineering quality, testing, and automation.',
    es: 'Artículos publicados sobre experiencia de desarrollo, calidad de ingeniería, pruebas y automatización.'
  },
  'page.publishedWriting': { en: 'Published writing', es: 'Artículos publicados' },
  'page.purposeOfTheContent': { en: 'Purpose of the content', es: 'Propósito del contenido' },
  'page.putAiCodingToolsToWork': {
    en: 'Put AI coding tools to work without losing control of quality, review, and delivery.',
    es: 'Aprovecha las herramientas de programación con IA sin perder el control de la calidad, las revisiones y las entregas.'
  },
  'page.qualityAndDelivery': { en: 'Quality & delivery', es: 'Calidad y entrega' },
  'page.qualitySystems': { en: 'Quality systems', es: 'Sistemas de calidad' },
  'page.questions': { en: 'Questions', es: 'Preguntas' },
  'page.questionsOrPermissions': { en: 'Questions or permissions', es: 'Preguntas o permisos' },
  'page.rangeWithAClearPurpose': { en: 'Range, with a clear purpose.', es: 'Versatilidad con un propósito claro.' },
  'page.ratherTalkItThrough': { en: 'Rather talk it through?', es: '¿Prefieres conversarlo?' },
  'page.reachOutAt': { en: 'Reach out at', es: 'Escríbeme a' },
  'page.reactAndTypescriptArchitectureReplacingLegacy': {
    en: 'React and TypeScript architecture replacing legacy jQuery surfaces',
    es: 'Arquitectura de React y TypeScript en lugar de las interfaces heredadas de jQuery'
  },
  'page.reactAndTypescriptAtTheCenter': {
    en: 'React and TypeScript at the center, with native apps, edge services, and the tools that test and ship them.',
    es: 'React y TypeScript como base, junto con apps nativas, servicios en el edge y las herramientas para probarlos y publicarlos.'
  },
  'page.reactHooks': { en: 'React Hooks', es: 'Hooks de React' },
  'speaking.communityDescription': {
    en: 'ReactJS Colombia brings developers together through meetups, workshops, mentorship, and speaker support. My work spans event planning, talk curation, logistics, and helping first-time speakers feel ready to contribute.',
    es: 'ReactJS Colombia reúne a desarrolladores con encuentros, talleres, mentoría y apoyo a ponentes. Mi trabajo incluye planear eventos, seleccionar charlas, coordinar la logística y acompañar a quienes hablan por primera vez.'
  },
  'page.readBlog': { en: 'Read blog', es: 'Leer el blog' },
  'page.readMoreRecommendations': { en: 'Read more recommendations', es: 'Leer más recomendaciones' },
  'page.readTheApproach': { en: 'Read the approach', es: 'Leer el enfoque' },
  'page.readTheArticles': { en: 'Read the articles', es: 'Leer los artículos' },
  'page.paraguayResidencyGuide': { en: 'Residency in Paraguay', es: 'Residencia en Paraguay' },
  'page.readTheBlog': { en: 'Read the blog', es: 'Leer el blog' },
  'page.readTheCaseStudies': { en: 'Read the case studies', es: 'Leer los casos de estudio' },
  'page.readTheCommunityStory': { en: 'Read the community story', es: 'Leer la historia de la comunidad' },
  'page.readTheFieldGuides': { en: 'Read the field guides', es: 'Leer las guías prácticas' },
  'page.readTheMeasurementFramework': { en: 'Read the measurement framework', es: 'Leer el marco de medición' },
  'page.realTimeGeoBasedLiveStream': {
    en: 'Real-time geo-based live stream access across global audiences',
    es: 'Acceso geográfico a transmisiones en vivo para audiencias globales'
  },
  'page.recentCaseStudiesShippedSystemsAnd': {
    en: 'Recent case studies, shipped systems, and product work.',
    es: 'Casos de estudio recientes, sistemas entregados y trabajo de producto.'
  },
  'page.recommendations': { en: 'Recommendations', es: 'Recomendaciones' },
  'page.reconstructed': { en: 'Reconstructed', es: 'Reconstruida' },
  'page.recording': { en: 'Recording', es: 'Grabación' },
  'page.reducedMotion': { en: 'Reduced motion', es: 'Movimiento reducido' },
  'page.release': { en: 'Release', es: 'Versión' },
  'page.releaseLeadTimeReductionAchievedBy': {
    en: 'Release lead-time reduction achieved by improving CI/CD pipelines and automating quality gates.',
    es: 'Reducción del tiempo de entrega al mejorar los pipelines de CI/CD y automatizar los controles de calidad.'
  },
  'page.remote': { en: 'Remote', es: 'Remoto' },
  'page.remoteTeamsInTheAmericas': { en: 'Remote teams in the Americas', es: 'Equipos remotos en América' },
  'page.reportABarrier': { en: 'Report a barrier', es: 'Informar una barrera' },
  'page.reportedToSantiago': { en: 'Reported to Santiago', es: 'Reportaba a Santiago' },
  'page.reset': { en: 'Reset', es: 'Restablecer' },
  'page.resultsTeamsCanFeel': { en: 'Results teams can feel.', es: 'Resultados que los equipos notan.' },
  'page.resumeAndCareerTimeline': { en: 'Resume and career timeline', es: 'Currículum y trayectoria profesional' },
  'page.resumeAndCurriculumVitae': { en: 'Resume & Curriculum Vitae', es: 'Currículum y trayectoria profesional' },
  'page.returnToTheFormToWrite': {
    en: 'Return to the form to write or edit your message, or choose another contact option below. Nothing is sent until you press send in WhatsApp.',
    es: 'Vuelve al formulario para escribir o editar tu mensaje, o elige otra opción de contacto. No se envía nada hasta que pulses enviar en WhatsApp.'
  },
  'page.reviewed': { en: 'Reviewed', es: 'Revisado el' },
  'page.rolesProjectsAndSkillsInOne': {
    en: 'Roles, projects, and skills in one readable view.',
    es: 'Roles, proyectos y habilidades en una vista clara.'
  },
  'page.rootsAndReturns': { en: 'Roots & returns', es: 'Raíces y regresos' },
  'page.sameMakerDifferentChaptersACollection': {
    en: 'Same maker. Different chapters. A collection of changing ideas, growing craft, and the websites that made this one possible.',
    es: 'El mismo creador. Distintos capítulos. Una colección de ideas que cambian, oficio que crece y los sitios que hicieron posible este.'
  },
  'page.santiagoMolinaEngineeringLeader': {
    en: 'About Santiago Molina — Lead Product Engineer',
    es: 'Sobre Santiago Molina — Ingeniería de producto'
  },
  'page.santiagoMolinaEngineeringLeaderAndArchitect': {
    en: 'Santiago Molina — Lead Product Engineer',
    es: 'Santiago Molina — Líder de ingeniería de producto'
  },
  'page.santiagoMolinaEngineeringLeadershipWork': {
    en: 'Santiago Molina — Product Engineering Work',
    es: 'Santiago Molina — Experiencia en producto'
  },
  'page.santiagoMolinaKnownOnlineAsSanti020k': {
    en: 'Santiago Molina, known online as santi020k, is a lead product engineer in Medellín building full-stack web and mobile apps, APIs, and developer tools.',
    es: 'Santiago Molina, conocido como santi020k, lidera la ingeniería de producto en equipos que crean apps web y móviles, API y herramientas de desarrollo.'
  },
  'page.santiagoMolinaResumeAndCv': {
    en: 'Santiago Molina — Resume & CV',
    es: 'Santiago Molina — Currículum y trayectoria'
  },
  'page.santiagoMolinaTechnicalTalksAndWorkshops': {
    en: 'Santiago Molina — Technical Talks & Workshops',
    es: 'Santiago Molina — Charlas y talleres técnicos'
  },
  'page.searchAndMapExperiencesThatImproved': {
    en: 'Search and map experiences that improved buyer discovery',
    es: 'Búsqueda y mapas que mejoraron el descubrimiento para compradores'
  },
  'page.seeAllLinkedinRecommendations': {
    en: 'See all LinkedIn recommendations',
    es: 'Ver todas las recomendaciones en LinkedIn'
  },
  'page.seeItInPractice': { en: 'See it in practice', es: 'Verlo en la práctica' },
  'page.seeSelectedWork': { en: 'See selected work', es: 'Ver trabajo destacado' },
  'page.seeTheSystemInPractice': { en: 'See the system in practice', es: 'Ver el sistema en la práctica' },
  'page.semanticHtmlLandmarksAndLabeledInteractive': {
    en: 'Semantic HTML, landmarks, and labeled interactive components. Automated CI checks alongside manual review. Resilient layouts across zoom levels and viewports.',
    es: 'HTML semántico, regiones y componentes interactivos etiquetados. Controles automáticos de CI junto con revisión manual. Diseños resistentes al zoom y a distintos tamaños de pantalla.'
  },
  'page.sendAFullerBriefOnLinkedin': {
    en: 'Send a fuller brief on LinkedIn',
    es: 'Enviar una propuesta más completa por LinkedIn'
  },
  'page.sendAMessage': { en: 'Send a message', es: 'Enviar un mensaje' },
  'page.sendAnEmail': { en: 'Send an email', es: 'Enviar un correo' },
  'page.sendAWhatsappMessageWithA': {
    en: 'Send a [WhatsApp message](whatsapp) with a line of context, or [book a short call on my calendar](calendar). I’ll reply with questions or a proposed next step.',
    es: 'Envía un [mensaje por WhatsApp](whatsapp) con una línea de contexto o [reserva una llamada breve en mi calendario](calendar). Responderé con preguntas o una propuesta del siguiente paso.'
  },
  'page.seniorCloudAndDevopsEngineer': {
    en: 'Senior Cloud & DevOps Engineer',
    es: 'Ingeniero sénior de cloud y DevOps'
  },
  'page.seniorFrontEndDeveloper': { en: 'Senior Front End Developer', es: 'Desarrollador frontend sénior' },
  'page.seniorFullStackEngineer': { en: 'Senior Full Stack Engineer', es: 'Desarrollador full-stack sénior' },
  'page.shareALittleContextAndICan': {
    en: 'Share a little context and I can suggest the right shape for the session. WhatsApp is fastest for a short introduction; a call works when there’s more to discuss.',
    es: 'Comparte un poco de contexto y te propondré el formato adecuado. WhatsApp es lo más rápido para presentarte; una llamada funciona cuando hay más que conversar.'
  },
  'page.shared': { en: 'shared.', es: 'comparte.' },
  'page.sharedAccessibilityInteractionAndTokenContracts': {
    en: 'Shared accessibility, interaction, and token contracts across Astro, React, and Web Components without runtime lock-in.',
    es: 'Contratos compartidos de accesibilidad, interacción y tokens entre Astro, React y Web Components, sin atarse a un runtime.'
  },
  'page.sharedResponsiveStandards': { en: 'Shared responsive standards', es: 'Estándares responsive compartidos' },
  'page.shippedAcrossBackendFrontendMobileAnd': {
    en: 'Shipped across backend, frontend, mobile, and CMS work in one studio',
    es: 'Trabajo entregado en backend, frontend, móvil y CMS dentro de un mismo estudio'
  },
  'page.shippedProductWorkForTeamLiquid': {
    en: 'Shipped product work for Team Liquid, NurtureBoss, and Stardust.gg',
    es: 'Productos entregados para Team Liquid, NurtureBoss y Stardust.gg'
  },
  'page.shippedSystems': { en: 'Shipped systems', es: 'Sistemas entregados' },
  'page.sideProjects': { en: 'Side projects', es: 'Proyectos personales' },
  'page.since': { en: 'Since', es: 'Desde' },
  'page.since2017': { en: 'Since 2017', es: 'Desde 2017' },
  'page.since2017IVeHelpedCreate': {
    en: 'Since 2017, I’ve helped create free events, practical learning opportunities, and a more connected local React ecosystem.',
    es: 'Desde 2017 ayudo a crear eventos gratuitos, oportunidades de aprendizaje práctico y un ecosistema local de React más conectado.'
  },
  'page.skills': { en: 'skills', es: 'habilidades' },
  'page.skillsAndExpertise7': { en: 'Skills & expertise', es: 'Habilidades y especialidades' },
  'page.slides': { en: 'Slides', es: 'Diapositivas' },
  'page.smithCommerceMarconeRebuild': {
    en: 'Smith Commerce · Marcone rebuild',
    es: 'Smith Commerce · Reconstrucción de Marcone'
  },
  'page.softwareArchitecture': { en: 'Software Architecture', es: 'Arquitectura de software' },
  'page.softwareDeliveryAutomation': {
    en: 'Software delivery automation',
    es: 'Automatización de entregas de software'
  },
  'page.softwareEngineer': { en: 'Software Engineer', es: 'Ingeniero de software' },
  'page.someCountriesAppearOnceOnThis': {
    en: 'Some countries appear once on this map; others are places I have returned to. I have visited Mexico seven times, and the United States, Brazil, and Argentina twice each.',
    es: 'Algunos países aparecen una sola vez en este mapa; a otros he regresado. He visitado México siete veces, y Estados Unidos, Brasil y Argentina dos veces cada uno.'
  },
  'page.somethingElse': { en: 'Something else', es: 'Otro tema' },
  'page.spanishNativeAndEnglishC1Talks': {
    en: 'Spanish (native) and English (C1). Talks, workshops, and day-to-day work can happen in either.',
    es: 'Español (nativo) e inglés (C1). Las charlas, los talleres y el trabajo cotidiano pueden ser en cualquiera de los dos idiomas.'
  },
  'page.spanishNativeEnglishC1': { en: 'Spanish (native), English (C1).', es: 'Español (nativo), inglés (C1).' },
  'page.speakerProfile': { en: 'Speaker profile', es: 'Perfil del ponente' },
  'page.speakingAndCommunity': { en: 'Speaking & Community', es: 'Charlas y comunidad' },
  'page.speakingFormats': { en: 'Speaking formats', es: 'Formatos de charlas' },
  'page.speakingHistory': { en: 'Speaking history', es: 'Historial de charlas' },
  'page.speakingTimeline': { en: 'Speaking timeline', es: 'Cronología de charlas' },
  'page.speedIsnTATechConcern': {
    en: "Speed isn't a tech concern, it's a user concern. Every kilobyte and every render-blocking resource is a choice that affects real people on real connections.",
    es: 'La velocidad importa a las personas que usan el producto. Cada kilobyte y cada recurso que bloquea la página afectan a personas reales con conexiones reales.'
  },
  'page.standards': { en: 'Standards', es: 'Estándares' },
  'page.sharedLintPolicy': {
    en: 'A shared lint policy that works across engines and tracks existing findings with a baseline.',
    es: 'Una política de lint compartida que funciona con distintos motores y registra los hallazgos existentes en una línea base.'
  },
  'page.standardsThatScale': { en: 'Standards that scale', es: 'Estándares que escalan' },
  'page.startAConversation': { en: 'Start a conversation', es: 'Iniciar una conversación' },
  'page.startWithABrief': { en: 'Start with a brief.', es: 'Empieza con el contexto.' },
  'page.startWithCycleTimeFailedChecks': {
    en: 'Start with cycle time, failed checks, review delays, repeated questions, and recovery work. A tool is useful only when one of those outcomes improves.',
    es: 'Empieza por el tiempo de ciclo, los controles fallidos, las revisiones demoradas, las preguntas repetidas y la recuperación. Una herramienta es útil solo si mejora alguno de esos resultados.'
  },
  'page.startWithMeasurementAndStandardsThen': {
    en: 'Start with measurement and standards, then follow the implementation paths through linting, testing, automation, and AI-assisted delivery.',
    es: 'Empieza por medir y definir estándares; después sigue los caminos de linting, pruebas, automatización y entregas con ayuda de IA.'
  },
  'page.startWithTheBriefThenMessage': {
    en: 'Start with the brief, then message me on WhatsApp or book a call.',
    es: 'Comparte el contexto y escríbeme por WhatsApp o reserva una llamada.'
  },
  'page.statement': { en: 'statement.', es: 'declaración.' },
  'page.staticFirst': { en: 'Static-first', es: 'Contenido estático' },
  'page.staticHtmlBuiltWithAstroDelivered': {
    en: 'Static HTML built with Astro, delivered via CDN. No third-party ad pixels, no visitor profiling.',
    es: 'HTML estático construido con Astro y servido por una CDN. Sin píxeles publicitarios de terceros ni perfiles de visitantes.'
  },
  'page.stillBeingWritten': { en: 'Still being written.', es: 'Aún por escribir.' },
  'page.stillEvolving': { en: 'Still evolving.', es: 'En evolución.' },
  'page.stillUnsureTheseAreTheQuestions': {
    en: 'Still unsure? These are the questions people usually ask first.',
    es: '¿Aún tienes dudas? Estas son las preguntas más frecuentes.'
  },
  'page.storiesToCome': { en: 'Stories to come', es: 'Historias por venir' },
  'page.storybookBuildBulletproofUiComponentsFaster': {
    en: 'Storybook—Build Bulletproof UI Components Faster',
    es: 'Storybook: crea componentes de interfaz sólidos más rápido'
  },
  'page.strongMatchForRebuildsMigrationsArchitecture': {
    en: 'Strong match for rebuilds, migrations, architecture cleanup, and performance-heavy work.',
    es: 'Ideal para reconstrucciones, migraciones, mejora de arquitectura y trabajo de rendimiento.'
  },
  'page.structuringReactProjects': { en: 'Structuring React projects', es: 'Estructurar proyectos de React' },
  'page.stylingServerSideRenderedNextJs': {
    en: 'Styling Server-Side Rendered Next.js Applications',
    es: 'Estilos en aplicaciones de Next.js renderizadas en el servidor'
  },
  'page.survivingTechnicalInterviewsInReact': {
    en: 'Surviving Technical Interviews in React',
    es: 'Cómo afrontar entrevistas técnicas de React'
  },
  'page.swipeOrZoomToExplore': { en: 'Swipe or zoom to explore.', es: 'Desliza o amplía para explorar.' },
  'page.systemDesign': { en: 'System Design', es: 'Diseño de sistemas' },
  'page.tailoring': { en: 'Tailoring', es: 'Adaptación' },
  'page.talksAndHandsOnWorkshopsFor': {
    en: 'Talks and hands-on workshops for conferences, meetups, and internal engineering teams.',
    es: 'Charlas y talleres prácticos para conferencias, encuentros y equipos internos de ingeniería.'
  },
  'page.talksRolesGrowingTeamsAiAnd': {
    en: 'Talks, roles, growing teams, AI, and code quality. Here’s what people ask before reaching out.',
    es: 'Charlas, roles, equipos en crecimiento, IA y calidad del código. Estas son las preguntas habituales antes de contactarme.'
  },
  'page.talksWorkshopsAndCommunityWorkAround': {
    en: 'Talks, workshops, and community work around developer experience, technical leadership, frontend architecture, and practical knowledge sharing.',
    es: 'Charlas, talleres y trabajo comunitario sobre experiencia de desarrollo, liderazgo técnico, arquitectura frontend y conocimiento práctico.'
  },
  'page.targetStandard': { en: 'Target standard', es: 'Estándar objetivo' },
  'page.teamLeadership': { en: 'Team leadership', es: 'Liderazgo de equipos' },
  'page.teamsWorldwideUtc5': { en: 'Teams worldwide · UTC−5', es: 'Equipos de todo el mundo · UTC−5' },
  'page.teamSystems': { en: 'Team systems', es: 'Sistemas de equipo' },
  'page.teamWorkshopsAndLiveBuilds': {
    en: 'Team workshops and live builds',
    es: 'Talleres de equipo y sesiones de construcción en vivo'
  },
  'page.techLeadAndStaffEngineerRoles': {
    en: 'Lead and staff product engineering roles',
    es: 'Liderazgo técnico e ingeniería de producto a nivel staff'
  },
  'page.techLeadStaffLevelFullStack': {
    en: 'I lead product teams and write code across the stack, from the first prototype to production. I work remotely or in a hybrid role from Medellín.',
    es: 'Lidero equipos de producto y escribo código en todas las capas, del primer prototipo a producción. Trabajo en remoto o en modalidad híbrida desde Medellín.'
  },
  'page.technicalDirectionAndArchitecture': {
    en: 'Technical direction and architecture',
    es: 'Dirección técnica y arquitectura'
  },
  'page.technicalLead': { en: 'Technical Lead', es: 'Líder técnico' },
  'page.technicalLeadership': { en: 'Technical Leadership', es: 'Liderazgo técnico' },
  'page.technicalLeadership7': { en: 'Technical leadership', es: 'Liderazgo técnico' },
  'page.technicalLeadershipAcrossEsportsWebMobile': {
    en: 'Technical leadership across esports web, mobile, backend, and real-time delivery at Void.',
    es: 'Liderazgo técnico en web, móvil, backend y entregas en tiempo real de esports en Void.'
  },
  'page.technicalLeadershipForTeamsInMotion': {
    en: 'Technical leadership for teams in motion',
    es: 'Liderazgo técnico para equipos en movimiento'
  },
  'page.technicalLeadershipForTeamsThatNeed': {
    en: 'Technical leadership for teams that need clearer standards and calmer decisions under pressure.',
    es: 'Liderazgo técnico para equipos que necesitan estándares más claros y decisiones serenas bajo presión.'
  },
  'page.technicalSessionsGroundedInRealDelivery': {
    en: 'Technical sessions grounded in real delivery constraints, plus community work that helps engineers learn, connect, and share what they know.',
    es: 'Sesiones técnicas basadas en las restricciones reales de entrega y trabajo comunitario que ayuda a aprender, conectar y compartir conocimiento.'
  },
  'page.technicalTalks': { en: 'Technical talks.', es: 'Charlas técnicas.' },
  'page.technology': { en: 'Technology', es: 'Tecnología' },
  'page.techTalks': { en: 'Tech talks', es: 'Charlas técnicas' },
  'page.techTalksAndWorkshops': { en: 'Tech talks and workshops', es: 'Charlas técnicas y talleres' },
  'page.techTalksAndWorkshopsFullTime': {
    en: 'I’m open to lead and staff product engineering roles, talks, and workshops on full-stack development, AI-assisted coding, and developer tools.',
    es: 'Me interesan los roles de liderazgo técnico e ingeniería de producto a nivel staff, las charlas y los talleres sobre desarrollo full-stack, programación con IA y herramientas de desarrollo.'
  },
  'page.termsAndConditions': { en: 'Terms & Conditions', es: 'Términos y condiciones' },
  'page.termsAndConditionsForUsingSanti020k': {
    en: 'Terms and conditions for using santi020k.com, including acceptable use, intellectual property, external links, and limitations.',
    es: 'Términos y condiciones de uso de santi020k.com, incluidos el uso aceptable, la propiedad intelectual, los enlaces externos y las limitaciones.'
  },
  'page.testing': { en: 'Testing', es: 'Pruebas' },
  'page.testingAndAccessibilityChecks': {
    en: 'Testing and accessibility checks',
    es: 'Pruebas y controles de accesibilidad'
  },
  'page.testingLintingAndCiCdSystems': {
    en: 'Testing, linting, and CI/CD systems that teams actually keep because they improve confidence instead of slowing work down.',
    es: 'Sistemas de pruebas, linting y CI/CD que los equipos conservan porque aportan confianza sin frenar el trabajo.'
  },
  'page.thatCompounds': { en: 'that compounds', es: 'que se potencia con el tiempo' },
  'page.thatFitTheWorkflow': { en: 'that fit the workflow', es: 'adaptados al flujo de trabajo' },
  'page.thatMeansMeasuringOutcomesInsteadOf': {
    en: 'That means measuring outcomes instead of counting tools. Faster feedback matters when it reduces waiting. Automation matters when it removes repeated work. Standards matter when they help people make decisions without guessing what “good” means.',
    es: 'Esto implica medir resultados en lugar de contar herramientas. La retroalimentación rápida importa cuando reduce la espera. La automatización, cuando elimina trabajo repetido. Los estándares, cuando permiten decidir sin adivinar qué significa hacerlo bien.'
  },
  'page.theArchivedDesignsAndContentStay': {
    en: 'The archived designs and content stay frozen. Their software stays maintained. Forms and comments are disabled, and every archive has a way back to today’s website.',
    es: 'El diseño y el contenido de los archivos quedan congelados. Su software se mantiene actualizado. Los formularios y comentarios están desactivados, y cada archivo ofrece un regreso al sitio actual.'
  },
  'page.theBestAutomationRemovesToilRepetitive': {
    en: 'The best automation removes toil — repetitive, low-judgment work that slows teams down. It should never replace the thinking that makes products worth building.',
    es: 'La mejor automatización elimina el trabajo repetitivo que frena a los equipos. Nunca debe sustituir el criterio que hace que un producto merezca construirse.'
  },
  'page.theCountriesCitiesAndRegionsI': {
    en: 'The countries, cities, and regions I have visited, with room for more memories as I write.',
    es: 'Los países, ciudades y regiones que he visitado, con espacio para más recuerdos a medida que escribo.'
  },
  'page.theDeveloperExperienceOfACodebase': {
    en: 'The developer experience of a codebase shapes how fast and confidently the team can move. Bad DX compounds. Good DX compounds too — invest early and measure it.',
    es: 'La experiencia de desarrollo determina la velocidad y confianza del equipo. Sus efectos, buenos y malos, se acumulan: invierte pronto y mídela.'
  },
  'page.theEvidence': { en: 'The evidence', es: 'La evidencia' },
  'page.theFinalV3110Site': {
    en: 'The final v3.11.0 site: a mature portfolio and blog built on Lumen, with a growing family of personal products.',
    es: 'El sitio final de v3.11.0: un portafolio y blog maduros construidos con Lumen y una familia creciente de productos personales.'
  },
  'page.theGoalIsToSolveThe': {
    en: 'The goal is to solve the problem, not to use the newest tool. Stable, well-understood solutions let the team focus on the actual product.',
    es: 'El objetivo es resolver el problema, no usar la herramienta más nueva. Las soluciones estables y conocidas permiten enfocarse en el producto.'
  },
  'page.theLargestCrossFunctionalTeamI': {
    en: 'The largest cross-functional team I’ve led.',
    es: 'El mayor equipo multidisciplinario que he liderado.'
  },
  'page.themePreferenceAndRecentSiteSearch': {
    en: 'Theme preference and recent site-search terms are stored in localStorage on your device. The service worker may also keep previously visited pages and assets in Cache Storage for offline access. Saved responses can retain their original URL, including search terms. Clearing this site’s browser data removes both.',
    es: 'Tu preferencia de tema y tus búsquedas recientes se guardan en el localStorage del dispositivo. El service worker también puede guardar páginas y recursos visitados en Cache Storage para usarlos sin conexión. Las respuestas guardadas pueden conservar su URL original, incluidos los términos de búsqueda. Borrar los datos del sitio en el navegador elimina ambos.'
  },
  'page.theNotebook': { en: 'The notebook', es: 'El cuaderno' },
  'page.theOriginalPortfolio': { en: 'The original portfolio', es: 'El portafolio original' },
  'page.thePageYouAreLookingFor': {
    en: 'The page you are looking for could not be found.',
    es: 'No se encontró la página que buscas.'
  },
  'page.thePeopleAndProductsBehindThe': {
    en: 'The people and products behind the work.',
    es: 'Las personas y los productos detrás del trabajo.'
  },
  'page.thePlacesWhereHandsOnEngineering': {
    en: 'The places where hands-on engineering and technical leadership can make the biggest difference.',
    es: 'Los ámbitos donde la ingeniería práctica y el liderazgo técnico pueden aportar más.'
  },
  'page.thePortfolioHasTheProjectEvidence': {
    en: 'The portfolio has the project evidence; the blog has the thinking behind the decisions.',
    es: 'El portafolio reúne la evidencia de los proyectos; el blog, el razonamiento detrás de las decisiones.'
  },
  'page.thePortfolioShowsHowTheseIdeas': {
    en: 'The portfolio shows how these ideas become products, rules, editor feedback, documentation, and reusable component systems.',
    es: 'El portafolio muestra cómo estas ideas se convierten en productos, reglas, ayuda en el editor, documentación y sistemas de componentes reutilizables.'
  },
  'page.thePracticeBehindTheWriting': {
    en: 'The practice behind the writing.',
    es: 'La práctica detrás de los artículos.'
  },
  'page.thePrinciplesIComeBackTo': {
    en: 'The principles I come back to when a product is moving fast and the team needs decisions that hold.',
    es: 'Los principios a los que vuelvo cuando un producto avanza rápido y el equipo necesita decisiones sólidas.'
  },
  'page.thePrivacyPageExplainsBrowserStorage': {
    en: 'The Privacy page explains browser storage, hosting metrics, third-party services, and how information connected with the site is handled. It forms part of these terms where relevant.',
    es: 'La página de Privacidad explica el almacenamiento del navegador, las métricas del hosting, los servicios externos y el tratamiento de la información relacionada con el sitio. Forma parte de estos términos cuando corresponde.'
  },
  'page.theReleasedV400Design': {
    en: 'The released v4.0.0 design: warmer portraits, sculpted typography, and a personal studio for products, writing, and the stories behind the work.',
    es: 'El diseño publicado de v4.0.0: retratos más cálidos, tipografía esculpida y un estudio personal de productos, artículos e historias detrás del trabajo.'
  },
  'page.theRouteMayHaveChangedOr': {
    en: 'The route may have changed, or the page may never have existed in this version of the site.',
    es: 'La ruta pudo cambiar o quizá la página nunca existió en esta versión del sitio.'
  },
  'page.theseTermsMayBeUpdatedWhen': {
    en: 'These terms may be updated when the site or applicable requirements change. Updated terms take effect when published here. These terms are governed by the laws of the Republic of Colombia, without limiting any rights that applicable law gives you.',
    es: 'Estos términos pueden actualizarse cuando cambien el sitio o los requisitos aplicables. Los cambios entran en vigor al publicarse aquí. Se rigen por las leyes de la República de Colombia, sin limitar los derechos que te conceda la ley aplicable.'
  },
  'page.theShapeOfTheWork': { en: 'The shape of the work', es: 'La forma del trabajo' },
  'page.theSiteLinksToServicesAnd': {
    en: 'The site links to services and websites operated by others, including GitHub, LinkedIn, Medium, Buttondown, Giscus, and WhatsApp. Their content, availability, security, and privacy practices are controlled by their respective operators and governed by their own terms.',
    es: 'El sitio enlaza servicios y páginas operados por terceros, incluidos GitHub, LinkedIn, Medium, Buttondown, Giscus y WhatsApp. Sus operadores controlan el contenido, la disponibilidad, la seguridad y la privacidad, según sus propios términos.'
  },
  'page.theSystem': { en: 'The system', es: 'El sistema' },
  'page.theTalksInOneTimeline': { en: 'The talks, in one timeline.', es: 'Las charlas, en una cronología.' },
  'page.theToolsBehindTheWork': { en: 'The tools behind the work.', es: 'Las herramientas detrás del trabajo.' },
  'page.theUsefulVersionOfDxConnects': {
    en: 'The useful version of DX connects a recurring team problem to a measurable delivery outcome.',
    es: 'La experiencia de desarrollo útil conecta un problema recurrente del equipo con un resultado medible de entrega.'
  },
  'page.theWorkOverTime': { en: 'The work, over time.', es: 'El trabajo, a lo largo del tiempo.' },
  'page.theWorkWithMeFormWrites': {
    en: 'The Work with me form writes a WhatsApp message in your browser and opens WhatsApp; nothing you type is sent to this site. Your draft stays in the open form so you can edit or retry it; it is not saved to browser storage or this site’s URLs. WhatsApp applies its own privacy terms to the conversation.',
    es: 'El formulario Trabajemos juntos prepara un mensaje de WhatsApp en tu navegador y abre WhatsApp; no envía a este sitio nada de lo que escribes. El borrador permanece en el formulario abierto para editarlo o reintentar; no se guarda en el almacenamiento del navegador ni en las URL del sitio. WhatsApp aplica sus propios términos de privacidad a la conversación.'
  },
  'page.thinkingBehindTheDecisions': {
    en: 'Thinking behind the decisions',
    es: 'Las razones detrás de las decisiones'
  },
  'page.thirdPartyLinksAndServices': { en: 'Third-party links and services', es: 'Enlaces y servicios de terceros' },
  'page.thirdPartyServices': { en: 'Third-party services', es: 'Servicios de terceros' },
  'page.thisPageDriftedOutOfOrbit': { en: 'This page drifted out of orbit.', es: 'Esta página se salió de órbita.' },
  'page.thisPortfolioAndBlogSharePersonal': {
    en: 'This portfolio and blog share personal work, experience, and general educational information. The content is not legal, financial, medical, or other professional advice, and it should not be treated as a substitute for advice tailored to your circumstances.',
    es: 'Este portafolio y blog comparten trabajo personal, experiencia e información educativa general. El contenido no es asesoría legal, financiera, médica ni profesional y no sustituye el asesoramiento adaptado a tus circunstancias.'
  },
  'page.thisStatementDoesNotReplaceApplicable': {
    en: 'This statement does not replace applicable law. Use the email below to request alternative formats or further information about how issues are handled.',
    es: 'Esta declaración no sustituye la ley aplicable. Escribe al correo de abajo para pedir formatos alternativos o información sobre la gestión de incidencias.'
  },
  'page.throughCiCdAndImprovedRelease': {
    en: 'Through CI/CD and improved release workflows.',
    es: 'Con CI/CD y mejores procesos de entrega.'
  },
  'page.today': { en: 'Today', es: 'Hoy' },
  'page.together': { en: 'together.', es: 'juntos.' },
  'page.toolsChosenToFitTheProduct': {
    en: 'Tools chosen to fit the product.',
    es: 'Herramientas elegidas para el producto.'
  },
  'page.topics': { en: 'Topics', es: 'Temas' },
  'page.topicsAndPastTalks': { en: 'Topics and past talks', es: 'Temas y charlas anteriores' },
  'page.toTheChange': { en: 'to the change', es: 'al cambio' },
  'page.toTheFullestExtentPermittedBy': {
    en: 'To the fullest extent permitted by applicable law, Santiago Molina is not responsible for indirect, incidental, or consequential loss arising from use of, inability to use, or reliance on this site or linked third-party services. Nothing in these terms excludes liability that cannot lawfully be excluded.',
    es: 'En la máxima medida permitida por la ley aplicable, Santiago Molina no responde por pérdidas indirectas, incidentales o consecuentes derivadas del uso, la imposibilidad de uso o la confianza en este sitio o servicios externos enlazados. Estos términos no excluyen responsabilidades que legalmente no puedan excluirse.'
  },
  'page.travelAndLifeAbroad': { en: 'Travel & Life Abroad', es: 'Viajes y vida en el extranjero' },
  'page.travelAndLifeAbroad7': { en: 'Travel & life abroad', es: 'Viajes y vida en el extranjero' },
  'page.tryAgainAnytime': { en: 'Try again anytime', es: 'Reintenta cuando quieras' },
  'page.tryAgainOrOpenAPreviously': {
    en: 'Try again, or open a previously visited page.',
    es: 'Inténtalo de nuevo o abre una página ya visitada.'
  },
  'page.tryTheseInstead': { en: 'Try these instead', es: 'Prueba estas opciones' },
  'page.tryWhatsappAgain': { en: 'Try WhatsApp again', es: 'Reintentar con WhatsApp' },
  'page.turnRepeatedJudgment': { en: 'Turn repeated judgment', es: 'Convierte las decisiones repetidas' },
  'page.twoPageResumeForApplicationsFull': {
    en: 'Two-page resume for applications · Full CV with complete work history',
    es: 'Currículum de dos páginas para postulaciones · Versión completa con toda la trayectoria'
  },
  'page.uiComponents': { en: 'UI Components', es: 'Componentes de interfaz' },
  'page.uiSystems': { en: 'UI systems', es: 'Sistemas de interfaz' },
  'page.unitTestingWithReact': { en: 'Unit Testing with React', es: 'Pruebas unitarias con React' },
  'page.unlessStatedOtherwiseTheWritingDesign': {
    en: 'Unless stated otherwise, the writing, design, code examples, images, logos, and other original material on this site belong to Santiago Molina and are protected by applicable intellectual-property laws. You may link to and quote brief portions with clear attribution, but you may not reproduce, republish, sell, or present substantial parts as your own without prior written permission.',
    es: 'Salvo indicación contraria, los textos, diseños, ejemplos de código, imágenes, logotipos y demás material original pertenecen a Santiago Molina y están protegidos por las leyes aplicables de propiedad intelectual. Puedes enlazar y citar fragmentos breves con atribución clara, pero no reproducir, publicar, vender ni presentar partes sustanciales como propias sin permiso previo por escrito.'
  },
  'page.upTo70OrganicTrafficGrowth': {
    en: 'Up to 70% organic traffic growth for selected clients',
    es: 'Hasta un 70% de crecimiento orgánico para algunos clientes'
  },
  'page.usefulForProductTeamsThatNeed': {
    en: 'Useful for product teams that need leadership without losing hands-on depth.',
    es: 'Útil para equipos de producto que necesitan liderazgo con profundidad técnica práctica.'
  },
  'page.usefulWhenAPlatformNeedsTo': {
    en: 'Useful when a platform needs to get faster, more accessible, and easier to evolve without freezing delivery for months.',
    es: 'Útil cuando una plataforma necesita más velocidad, accesibilidad y facilidad para evolucionar sin detener las entregas durante meses.'
  },
  'page.usingAiInEngineering': { en: 'Using AI in engineering', es: 'Usar IA en ingeniería' },
  'page.usingThisSite': { en: 'Using this site', es: 'Uso de este sitio' },
  'page.v1AndV2AreCuratedDesign': {
    en: 'V1 and V2 are curated design eras, chosen from stable snapshots before a larger visual change. They are labels for this collection, rather than formal release numbers. V3 preserves release 3.11.0, V4 preserves release 4.0.0, and V5 preserves release 5.3.0 before the V6 monochrome redesign.',
    es: 'V1 y V2 son etapas de diseño seleccionadas de versiones estables antes de un gran cambio visual. Son etiquetas de esta colección, no números oficiales de lanzamiento. V3 conserva la versión 3.11.0; V4, la 4.0.0, y V5, la 5.3.0 anterior al rediseño monocromo de V6.'
  },
  'page.viewCaseStudy': { en: 'View case study', es: 'Ver caso de estudio' },
  'page.viewPortfolio': { en: 'View portfolio', es: 'Ver portafolio' },
  'page.viewRecord': { en: 'View record', es: 'Ver registro' },
  'page.visits': { en: 'visits', es: 'visitas' },
  'page.visitTheCommunity': { en: 'Visit the community', es: 'Visitar la comunidad' },
  'page.voidGgKeyOutcomes': { en: 'Void.GG · Key outcomes', es: 'Void.GG · Resultados principales' },
  'page.voidGgWhatILed': { en: 'Void.GG · What I led', es: 'Void.GG · Lo que lideré' },
  'page.wantTheFullerPicture': { en: 'Want the fuller picture?', es: '¿Quieres conocer la historia completa?' },
  'page.talkSource': { en: 'Source', es: 'Código' },
  'page.viewTalkSource': { en: 'View source', es: 'Ver código' },
  'page.watchTalk': { en: 'Watch talk', es: 'Ver charla' },
  'page.waysICanHelp': { en: 'Ways I can help', es: 'Cómo puedo ayudarte' },
  'page.waysToWork': { en: 'Ways to work', es: 'Formas de trabajar' },
  'page.wcag22AaIsThe': {
    en: 'WCAG 2.2 AA is the target. This is how the site is built, checked, and improved when something falls short.',
    es: 'El objetivo es WCAG 2.2 AA. Así se construye, verifica y mejora el sitio cuando algo no cumple.'
  },
  'page.wcag22LevelAaKeyboard': {
    en: 'WCAG 2.2 Level AA — keyboard navigation, visible focus, meaningful structure, sufficient contrast, and reduced-motion respect throughout.',
    es: 'WCAG 2.2 nivel AA: navegación con teclado, foco visible, estructura significativa, contraste suficiente y respeto por la preferencia de movimiento reducido.'
  },
  'page.weAgreeOnTheFormatScope': {
    en: 'We agree on the format, scope, and timing that fit your team or event.',
    es: 'Acordamos el formato, el alcance y los plazos que encajen con tu equipo o evento.'
  },
  'page.webFoundations': { en: 'Web foundations', es: 'Fundamentos web' },
  'page.websiteDesignErasNewestFirst': {
    en: 'Website design eras, newest first',
    es: 'Etapas de diseño, de la más reciente a la más antigua'
  },
  'page.whatCollaboratorsSayAboutTheWork': {
    en: 'What collaborators say about the work.',
    es: 'Lo que dicen quienes han trabajado conmigo.'
  },
  'page.whatCommunityWorkHasTaughtMe': {
    en: 'What community work has taught me about mentoring, accessibility, and helping more people feel ready to share what they know.',
    es: 'Lo que el trabajo comunitario me ha enseñado sobre mentoría, accesibilidad y cómo ayudar a más personas a compartir lo que saben.'
  },
  'page.whatHappensNext': { en: 'What happens next', es: 'Qué pasa después' },
  'page.whatIBelieveAboutEngineering': {
    en: 'What I believe about engineering.',
    es: 'Lo que creo sobre la ingeniería.'
  },
  'page.whatISpeakAbout': { en: 'What I speak about.', es: 'Los temas de mis charlas.' },
  'page.whatKindOfWorkAreYou': {
    en: 'What kind of work are you open to?',
    es: '¿A qué tipo de trabajo estás abierto?'
  },
  'page.whatRunsHere': { en: 'What runs here', es: 'Qué se ejecuta aquí' },
  'page.whatsappIsTheFastestWayTo': {
    en: 'WhatsApp is the fastest way to reach me. If you’d rather talk first, book a call.',
    es: 'WhatsApp es la forma más rápida de contactarme. Si prefieres hablar primero, reserva una llamada.'
  },
  'page.whatSCached': { en: 'What’s cached', es: 'Qué está guardado' },
  'page.whatWorkingTogetherIsLike': { en: 'What working together is like.', es: 'Cómo es trabajar juntos.' },
  'page.whatWouldYouLikeToTalk': { en: 'What would you like to talk about?', es: '¿De qué te gustaría hablar?' },
  'page.whereAreYouBasedAndDo': {
    en: 'Where are you based, and do you work remotely?',
    es: '¿Dónde vives y trabajas en remoto?'
  },
  'page.whereIUsuallyHelp': { en: 'Where I usually help.', es: 'Dónde suelo ayudar.' },
  'page.whichLanguagesDoYouWorkIn': { en: 'Which languages do you work in?', es: '¿En qué idiomas trabajas?' },
  'page.whyAiNeedsAReliableProcess': {
    en: 'Why AI needs a reliable process',
    es: 'Por qué la IA necesita un proceso fiable'
  },
  'page.withoutTheMaze': { en: 'without the maze.', es: 'sin laberintos.' },
  'page.withTechnicalRange': { en: 'with technical range', es: 'con amplitud técnica' },
  'page.withThePageUrlYourBrowser': {
    en: 'with the page URL, your browser, assistive technology, and what you were trying to do.',
    es: 'con la URL, el navegador, la tecnología de asistencia y lo que intentabas hacer.'
  },
  'page.workExperience': { en: 'Work experience', es: 'Experiencia laboral' },
  'page.workExperienceSantiagoMolina': {
    en: 'Work Experience — Santiago Molina',
    es: 'Experiencia laboral — Santiago Molina'
  },
  'page.workingDefinition': { en: 'Working definition', es: 'Definición de trabajo' },
  'page.workshops': { en: 'Workshops', es: 'Talleres' },
  'page.workWithSantiagoMolina': { en: 'Work with Santiago Molina', es: 'Trabaja con Santiago Molina' },
  'page.workWithSantiagoMolinaTalksRoles': {
    en: 'Work with Santiago Molina — Talks, Roles, Engineering Help',
    es: 'Trabaja con Santiago Molina — Charlas, roles e ingeniería'
  },
  'page.worldwide': { en: 'worldwide', es: 'en todo el mundo' },
  'page.writeAMessage': { en: 'Write a message', es: 'Escribir un mensaje' },
  'page.writeAMessageToSantiagoMolina': {
    en: 'Write a message to Santiago Molina or choose another way to get in touch.',
    es: 'Escribe un mensaje a Santiago Molina o elige otra forma de contacto.'
  },
  'page.years': { en: 'years', es: 'años' },
  'page.yearsBuilding': { en: 'Years building', es: 'Años construyendo' },
  'page.yesITreatAiOutputAs': {
    en: 'Yes. I treat AI output as probabilistic and make the delivery process deterministic: clear standards, automated checks, focused review, and repositories that agents can understand.',
    es: 'Sí. Trato las respuestas de la IA como probabilísticas y hago determinista el proceso de entrega: estándares claros, controles automáticos, revisión enfocada y repositorios comprensibles para los agentes.'
  },
  'page.yourBrowserReportsAConnectionTry': {
    en: 'Your browser reports a connection. Try again to load the latest page.',
    es: 'Tu navegador indica que hay conexión. Inténtalo de nuevo para cargar la página actualizada.'
  },
  'page.yourBrowserReportsNoConnection': {
    en: 'Your browser reports no connection.',
    es: 'Tu navegador indica que no hay conexión.'
  },
  'page.yourConnectionOrTheSiteMay': {
    en: 'Your connection or the site may be unavailable. Try again, or open a previously visited page from the local cache.',
    es: 'La conexión o el sitio pueden no estar disponibles. Inténtalo de nuevo o abre una página visitada desde la caché local.'
  },
  'page.yourName': { en: 'Your name', es: 'Tu nombre' },
  // v6 studio pages: portfolio, case studies, and projects (keys: v6.portfolio.*)
  'v6.portfolio.year': { en: 'Year', es: 'Año' },
  'v6.portfolio.type': { en: 'Type', es: 'Tipo' },
  'v6.portfolio.status': { en: 'Status', es: 'Estado' },
  'v6.portfolio.links': { en: 'Links', es: 'Enlaces' },
  // /projects/: the kicker above each purpose chapter
  'v6.portfolio.forMyProjects': { en: 'For my own projects', es: 'Para mis proyectos' },
  'v6.portfolio.forBuilders': { en: 'For builders', es: 'Para quienes crean software' },
  'v6.portfolio.forEverydayLife': { en: 'For everyday life', es: 'Para el día a día' },
  'v6.portfolio.ideasInPublic': { en: 'Ideas in public', es: 'Ideas en público' },
  // v6 studio pages: blog index, series, tags, and technologies (keys: v6.blog.*)
  'v6.blog.label': { en: 'Blog', es: 'Blog' },
  'v6.blog.elsewhere': { en: 'Writing elsewhere', es: 'Artículos en otros sitios' },
  'v6.blog.projectBlogs': { en: 'Project blogs', es: 'Blogs de proyectos' },
  'v6.blog.newsletter': { en: 'Newsletter', es: 'Boletín' },
  'v6.blog.topic': { en: 'Topic', es: 'Tema' },
  'v6.blog.since': { en: 'Since {year}', es: 'Desde {year}' },
  'v6.blog.pagination': { en: 'Pagination', es: 'Paginación' },
  'v6.blog.tagPostsOne': { en: 'Read {count} post about {topic}', es: 'Leer {count} artículo sobre {topic}' },
  'v6.blog.tagPostsMany': { en: 'Read {count} posts about {topic}', es: 'Leer {count} artículos sobre {topic}' },
  'v6.blog.topicsNumbers': { en: 'The archive, by topic.', es: 'El archivo, por tema.' },
  'v6.blog.readMore': { en: 'Read more', es: 'Leer más' },
  // v6 studio pages: article and series reading (keys: v6.post.*)
  'v6.post.stage.breadcrumb': { en: 'Breadcrumb', es: 'Ruta de navegación' },
  'v6.post.related.label': { en: 'Keep reading', es: 'Sigue leyendo' },
  'v6.post.series.preface': { en: 'Preface', es: 'Prefacio' },
  'v6.post.series.readingOrder': { en: 'Reading order', es: 'Orden de lectura' },
  // v6 studio pages: contact, sent, 404, offline, and legal (keys: v6.contact.*, v6.utility.*)
  'v6.contact.writeToMe': { en: 'Write to me', es: 'Escríbeme' },
  'v6.contact.location': { en: 'Location', es: 'Ubicación' },
  'v6.contact.availability': { en: 'Availability', es: 'Disponibilidad' },
  'v6.contact.consent': {
    en: 'By writing to me, you accept the {terms} and the {privacy}.',
    es: 'Al escribirme, aceptas los {terms} y la {privacy}.'
  },
  'v6.contact.privacyPolicy': { en: 'Privacy policy', es: 'Política de privacidad' },
  'v6.utility.notFoundLabel': { en: 'Wrong turn', es: 'Camino equivocado' },
  'v6.utility.requestedPath': { en: 'Requested path', es: 'Ruta solicitada' },
  'v6.utility.homeDescription': { en: 'Start again from the front page.', es: 'Vuelve a empezar desde la portada.' },
  'v6.utility.searchDescription': {
    en: 'Find posts, projects, and pages by name or topic.',
    es: 'Encuentra artículos, proyectos y páginas por nombre o tema.'
  },
  'v6.utility.searchFor': { en: 'Search for “{query}”', es: 'Buscar “{query}”' },
  'v6.utility.offlineLabel': { en: 'Page unavailable', es: 'Página no disponible' },
  // v6 studio pages: now, uses, speaking, developer experience, travel, history, and résumé (keys: v6.profile.*)
  // speaking and travel (keys: v6.profile.speaking.*, v6.profile.travel.*)
  'v6.profile.speaking.talksCaption': {
    en: 'Public and private sessions on record.',
    es: 'Sesiones públicas y privadas registradas.'
  },
  'v6.profile.speaking.events': { en: 'Events', es: 'Eventos' },
  'v6.profile.speaking.eventsCaption': {
    en: 'Meetups, communities, and companies that hosted a session.',
    es: 'Meetups, comunidades y empresas que recibieron una sesión.'
  },
  'v6.profile.speaking.span': { en: 'Years on record', es: 'Años registrados' },
  'v6.profile.speaking.spanCaption': {
    en: 'From the first talk on record in {from} to the latest in {to}.',
    es: 'Desde la primera charla registrada en {from} hasta la más reciente en {to}.'
  },
  'v6.profile.speaking.place': { en: 'Place', es: 'Lugar' },
  'v6.profile.travel.places': { en: 'places', es: 'lugares' },
  'v6.profile.travel.country': { en: 'Country', es: 'País' },
  'v6.profile.travel.placesColumn': { en: 'Places', es: 'Lugares' },
  'v6.profile.travel.visitsColumn': { en: 'Visits', es: 'Visitas' },
  'v6.profile.travel.atlas': { en: 'Atlas', es: 'Atlas' },
  'v6.profile.travel.photo.clouds': { en: 'Above the clouds', es: 'Sobre las nubes' },
  'v6.profile.travel.photo.cloudsAlt': {
    en: 'Fog drifting below sunlit towers under a clear blue sky.',
    es: 'Niebla bajo torres iluminadas por el sol y un cielo azul despejado.'
  },
  'v6.profile.uses.item': { en: 'Item', es: 'Herramienta' },
  'v6.profile.uses.usedFor': { en: 'Used for', es: 'Para qué' },
  'v6.profile.uses.notes': { en: 'Notes', es: 'Notas' },
  'v6.profile.dx.browseAll': {
    en: 'Browse every developer experience post',
    es: 'Ver todo sobre experiencia de desarrollo'
  },
  'v6.profile.history.chapters': { en: '{count} chapters.', es: '{count} capítulos.' },
  'v6.profile.history.label': { en: 'Chapters', es: 'Capítulos' },
  'v6.profile.resume.company': { en: 'Company', es: 'Empresa' },
  'v6.profile.resume.role': { en: 'Role', es: 'Rol' },
  'v6.profile.resume.years': { en: 'Years', es: 'Años' },
  'shared.accessibility': sharedMessages['shared.accessibility'],
  'shared.community': sharedMessages['shared.community'],
  'shared.experience': sharedMessages['shared.experience'],
  'shared.letSTalk': sharedMessages['shared.letSTalk'],
  'shared.open': sharedMessages['shared.open'],
  'shared.privacy': sharedMessages['shared.privacy'],
  'shared.tryAgain': sharedMessages['shared.tryAgain'],
  'shared.viewResume': sharedMessages['shared.viewResume'],
  'shared.recap': sharedMessages['shared.recap'],
  'page.recapDescription': {
    en: 'A year of building developer tools, writing in two languages and making the web faster. See the numbers and my plans for 2027.',
    es: 'Un año creando herramientas, escribiendo en dos idiomas y mejorando la velocidad de la web. Estas son las cifras y mis planes para 2027.'
  },
  'shared.websiteHistory': sharedMessages['shared.websiteHistory'],
  'shared.workWithMe': sharedMessages['shared.workWithMe']
} as const satisfies MessageCatalog
