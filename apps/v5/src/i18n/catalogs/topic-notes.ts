import type { MessageCatalog } from '../messages.ts'

/** Authored archive tags are stable keys; describe the published writing, not the topic in general. */
export const topicNoteMessages = {
  accessibility: {
    en: 'Accessible components, offline interfaces, and checks for keyboard navigation and page structure.',
    es: 'Componentes accesibles, interfaces sin conexión y pruebas de navegación con teclado y estructura de páginas.'
  },
  ai: {
    en: 'AI-assisted coding, editor workflows, and the checks that keep automated changes reviewable.',
    es: 'Programación asistida por IA, flujos de trabajo en el editor y pruebas para revisar los cambios automatizados.'
  },
  alpine: {
    en: 'Using Alpine.js with Astro for lightweight interactions on content-heavy sites.',
    es: 'Cómo usar Alpine.js con Astro para añadir interacciones ligeras a sitios con mucho contenido.'
  },
  android: {
    en: 'Building a private contraction timer for Android, with optional partner sync across devices.',
    es: 'Cómo crear un temporizador privado de contracciones para Android, con sincronización opcional entre dispositivos.'
  },
  'apple-silicon': {
    en: 'Getting R.E.P.O. running on Apple silicon through Silo, Wine, and DXMT.',
    es: 'Cómo ejecutar R.E.P.O. en Apple silicon con Silo, Wine y DXMT.'
  },
  architecture: {
    en: 'Monthly architecture notes for tracking decisions, spotting drift, and explaining how systems evolve.',
    es: 'Notas mensuales de arquitectura para registrar decisiones, detectar desvíos y explicar cómo evolucionan los sistemas.'
  },
  astro: {
    en: 'Content sites, shared UI, and personal products built with Astro, with attention to speed and accessibility.',
    es: 'Sitios de contenido, interfaces compartidas y productos personales con Astro, cuidando el rendimiento y la accesibilidad.'
  },
  authentication: {
    en: 'Email codes, passkeys, and session handling in Cloudflare and Next.js applications.',
    es: 'Códigos por correo, claves de acceso y manejo de sesiones en aplicaciones de Cloudflare y Next.js.'
  },
  authorization: {
    en: 'Protected routes and permission boundaries in Next.js applications with Supabase.',
    es: 'Rutas protegidas y límites de permisos en aplicaciones Next.js con Supabase.'
  },
  automation: {
    en: 'Connecting development tools and keeping AI verification runs concise and useful.',
    es: 'Cómo conectar herramientas de desarrollo y mantener las verificaciones con IA breves y útiles.'
  },
  'build-tools': {
    en: 'Building repeatable social-image generation with caching, safe cleanup, and CI checks.',
    es: 'Generación repetible de imágenes sociales con caché, limpieza segura y verificaciones en integración continua.'
  },
  'ci-cd': {
    en: 'Quality commands, focused verification, and delivery pipelines that check code before deployment.',
    es: 'Comandos de calidad, verificaciones enfocadas y procesos de entrega que revisan el código antes de desplegarlo.'
  },
  'clean-code': {
    en: 'Using positive conditionals to make code easier to scan, review, and change.',
    es: 'Cómo usar condiciones positivas para facilitar la lectura, la revisión y los cambios en el código.'
  },
  cloudflare: {
    en: 'Using Cloudflare for optional device sync and a shared family platform.',
    es: 'Cómo usar Cloudflare para sincronizar dispositivos de forma opcional y crear una plataforma familiar compartida.'
  },
  'cloudflare-workers': {
    en: 'Reusable authentication policy for Cloudflare applications without sharing user accounts.',
    es: 'Políticas de autenticación reutilizables para aplicaciones Cloudflare sin compartir cuentas de usuario.'
  },
  'code-quality': {
    en: 'Linting, explicit domain language, and maintenance signals that help teams keep code understandable.',
    es: 'Reglas de análisis, lenguaje de dominio explícito y señales de mantenimiento para conservar código comprensible.'
  },
  'code-review': {
    en: 'Conventional Comments for review feedback that is clearer, kinder, and easier to act on.',
    es: 'Conventional Comments para dar comentarios de revisión más claros, amables y fáciles de aplicar.'
  },
  collaboration: {
    en: 'Commit and pull-request habits that reduce friction when working together.',
    es: 'Hábitos para commits y solicitudes de cambio que reducen la fricción al trabajar en equipo.'
  },
  communication: {
    en: 'A shared language for code review that makes intent and suggested changes easier to understand.',
    es: 'Un lenguaje compartido para revisar código y entender mejor la intención y los cambios propuestos.'
  },
  configuration: {
    en: 'Configuring a local MongoDB replica set on macOS with Homebrew.',
    es: 'Cómo configurar un conjunto de réplicas local de MongoDB en macOS con Homebrew.'
  },
  delivery: {
    en: 'Release habits that tighten feedback loops and make production changes easier to trust.',
    es: 'Hábitos de entrega que acortan los ciclos de retroalimentación y dan más confianza a los cambios en producción.'
  },
  dependencies: {
    en: 'Reading dependency updates, pnpm catalogs, and security warnings inside VS Code with Dep Beacon.',
    es: 'Cómo consultar actualizaciones, catálogos de pnpm y alertas de seguridad dentro de VS Code con Dep Beacon.'
  },
  deployment: {
    en: 'A Next.js delivery pipeline with GitHub Actions, from a clean install to a verified build.',
    es: 'Un proceso de entrega de Next.js con GitHub Actions, desde una instalación limpia hasta una compilación verificada.'
  },
  'design-systems': {
    en: 'Shared components, responsive rules, and visual tokens across products, frameworks, editors, and terminals.',
    es: 'Componentes compartidos, reglas adaptables y tokens visuales entre productos, frameworks, editores y terminales.'
  },
  'developer-experience': {
    en: 'Tools and practices for clearer standards, faster feedback, and smoother everyday development.',
    es: 'Herramientas y prácticas para tener estándares más claros, recibir retroalimentación antes y facilitar el desarrollo diario.'
  },
  'developer-tools': {
    en: 'The tools I build and choose to support everyday development, from a shared ecosystem to the editor.',
    es: 'Las herramientas que construyo y elijo para el desarrollo diario, desde un ecosistema compartido hasta el editor.'
  },
  development: {
    en: 'Organizing growing React projects with Atomic Module Components, clear naming, and a consistent file layout.',
    es: 'Cómo organizar proyectos React con Atomic Module Components, nombres claros y una estructura de archivos consistente.'
  },
  'distributed-systems': {
    en: 'Optional partner sync that keeps a contraction timer usable without a network or central history database.',
    es: 'Sincronización opcional en pareja que permite usar un temporizador sin conexión ni una base central de historial.'
  },
  documentation: {
    en: 'Writing architecture notes that preserve decisions and help the next person understand the system.',
    es: 'Notas de arquitectura que conservan decisiones y ayudan a la siguiente persona a entender el sistema.'
  },
  dxmt: {
    en: 'Fixing a DirectX graphics failure when running R.E.P.O. on a Mac with DXMT.',
    es: 'Cómo resolver un fallo gráfico de DirectX al ejecutar R.E.P.O. en Mac con DXMT.'
  },
  'e-reader': {
    en: 'Updating an Xteink X4 through its microSD card when USB flashing is unavailable.',
    es: 'Cómo actualizar un Xteink X4 desde su tarjeta microSD cuando no se puede instalar el firmware por USB.'
  },
  e2e: {
    en: 'End-to-end checks for accessibility and AI-generated changes, with attention to real user behavior.',
    es: 'Pruebas de extremo a extremo para accesibilidad y cambios generados con IA, centradas en el comportamiento de uso.'
  },
  'engineering-culture': {
    en: 'Architecture notes, review habits, and shared ownership that connect engineering work to product outcomes.',
    es: 'Notas de arquitectura, hábitos de revisión y responsabilidad compartida que conectan la ingeniería con los resultados del producto.'
  },
  'engineering-standards': {
    en: 'Practical coding standards for a growing frontend team, from conventions to everyday review.',
    es: 'Estándares de código prácticos para un equipo frontend en crecimiento, desde convenciones hasta la revisión diaria.'
  },
  eslint: {
    en: 'Reusable ESLint packages, migrations, and team workflows for consistent JavaScript and TypeScript code.',
    es: 'Paquetes reutilizables de ESLint, migraciones y flujos de equipo para mantener código JavaScript y TypeScript consistente.'
  },
  'eslint-config': {
    en: 'A reusable ESLint configuration library for React and TypeScript projects.',
    es: 'Una biblioteca reutilizable de configuración de ESLint para proyectos React y TypeScript.'
  },
  expo: {
    en: 'Building RoadScore with Expo around offline play, a shared phone, and flexible trip sessions.',
    es: 'Cómo crear RoadScore con Expo para jugar sin conexión, compartir un teléfono y adaptar las sesiones a cada viaje.'
  },
  firmware: {
    en: 'Replacing Chinese Xteink X4 firmware with the international release using a microSD update.',
    es: 'Cómo reemplazar el firmware chino del Xteink X4 por la versión internacional mediante una actualización por microSD.'
  },
  'flat-config': {
    en: 'Moving an ESLint library toward composable packages, clearer documentation, and flat configuration.',
    es: 'Cómo reorganizar una biblioteca ESLint en paquetes componibles, con documentación más clara y configuración plana.'
  },
  frontend: {
    en: 'Readable code, responsive components, and lightweight interactions for maintainable frontend work.',
    es: 'Código legible, componentes adaptables e interacciones ligeras para facilitar el mantenimiento del frontend.'
  },
  'game-development': {
    en: 'Designing RoadScore for a co-pilot, offline play, and one shared phone during a road trip.',
    es: 'Cómo diseñar RoadScore para un copiloto, jugar sin conexión y compartir un teléfono durante un viaje por carretera.'
  },
  gaming: {
    en: 'A tested setup for playing R.E.P.O. on a Mac, including the graphics issue and its fix.',
    es: 'Una configuración probada para jugar R.E.P.O. en Mac, incluido el problema gráfico y su solución.'
  },
  git: {
    en: 'Commits, review conversations, and release habits that make collaboration calmer.',
    es: 'Commits, conversaciones de revisión y hábitos de entrega para colaborar con más tranquilidad.'
  },
  'github-actions': {
    en: 'Automating Next.js installs, linting, tests, builds, and deployment with GitHub Actions.',
    es: 'Cómo automatizar instalaciones, análisis, pruebas, compilaciones y despliegues de Next.js con GitHub Actions.'
  },
  hardware: {
    en: 'Hands-on work with e-reader firmware and the safety boundaries of Mac fan control.',
    es: 'Experiencias con firmware de lectores electrónicos y los límites de seguridad del control de ventiladores en Mac.'
  },
  homebrew: {
    en: 'Distributing macOS tools, packaging terminal themes, and configuring a local MongoDB replica set.',
    es: 'Distribución de herramientas macOS, empaquetado de temas de terminal y configuración de réplicas locales de MongoDB.'
  },
  husky: {
    en: 'Adding linting, tests, and pre-push checks to a Next.js workflow with Husky.',
    es: 'Cómo integrar análisis, pruebas y verificaciones antes de enviar cambios en un proyecto Next.js con Husky.'
  },
  ios: {
    en: 'Building PostLens as a photo studio for iPhone and iPad, with editing and planning on the device.',
    es: 'Cómo crear PostLens como estudio fotográfico para iPhone y iPad, con edición y planificación en el dispositivo.'
  },
  javascript: {
    en: 'Clear conditionals, explicit values, lightweight interactions, and shared linting rules for JavaScript projects.',
    es: 'Condiciones claras, valores explícitos, interacciones ligeras y reglas de análisis compartidas para proyectos JavaScript.'
  },
  leadership: {
    en: 'Measuring developer experience and taking responsibility for users, product outcomes, and system health.',
    es: 'Cómo medir la experiencia de desarrollo y asumir responsabilidad por los usuarios, el producto y la salud del sistema.'
  },
  'local-first': {
    en: 'Keeping contraction history on the device while making partner sync an optional addition.',
    es: 'Cómo mantener el historial de contracciones en el dispositivo y ofrecer sincronización en pareja de forma opcional.'
  },
  mac: {
    en: 'Setting up and verifying a MongoDB replica set on a Mac with Homebrew.',
    es: 'Cómo configurar y verificar un conjunto de réplicas de MongoDB en Mac con Homebrew.'
  },
  macos: {
    en: 'Mac gaming, native fan-control design, and distributing tools through a personal Homebrew tap.',
    es: 'Videojuegos en Mac, diseño de control nativo de ventiladores y distribución de herramientas con un repositorio Homebrew propio.'
  },
  maintainability: {
    en: 'Recognizing code smells that signal growing maintenance costs before they become harder to address.',
    es: 'Cómo reconocer señales en el código que anticipan costos de mantenimiento antes de que sean más difíciles de resolver.'
  },
  metrics: {
    en: 'Measuring developer experience through feedback speed, onboarding, recovery, and tooling interruptions.',
    es: 'Cómo medir la experiencia de desarrollo con la velocidad de respuesta, la incorporación, la recuperación y las interrupciones.'
  },
  migration: {
    en: 'Moving from ESLint 8 or earlier to ESLint 9 and flat config in React and TypeScript projects.',
    es: 'Cómo migrar de ESLint 8 o versiones anteriores a ESLint 9 y configuración plana en proyectos React y TypeScript.'
  },
  mongo: {
    en: 'Turning a standalone MongoDB installation into a local replica set with Homebrew on macOS.',
    es: 'Cómo convertir una instalación independiente de MongoDB en un conjunto de réplicas local con Homebrew en macOS.'
  },
  'native-apps': {
    en: 'Designing a native Mac cooling utility around bounded requests, invalid sensors, and reversible behavior.',
    es: 'Cómo diseñar una utilidad nativa de refrigeración para Mac con límites de control, sensores inválidos y cambios reversibles.'
  },
  nextjs: {
    en: 'Next.js project structure, authentication, testing, UI development, and delivery workflows.',
    es: 'Estructura de proyectos Next.js, autenticación, pruebas, desarrollo de interfaces y procesos de entrega.'
  },
  nodejs: {
    en: 'Using Node.js to generate repeatable Open Graph images with caching and controlled worker concurrency.',
    es: 'Cómo usar Node.js para generar imágenes Open Graph repetibles con caché y concurrencia controlada.'
  },
  'offline-first': {
    en: 'Designing a road-trip game with an offline catalog and game data that stays on the device.',
    es: 'Cómo diseñar un juego de carretera con un catálogo sin conexión y datos que permanecen en el dispositivo.'
  },
  'on-device-ai': {
    en: 'Photo selection, scoring, and retouching on the device, with explicit boundaries for optional generative tools.',
    es: 'Selección, evaluación y retoque de fotos en el dispositivo, con límites claros para las herramientas generativas opcionales.'
  },
  'open-graph': {
    en: 'Separating social-image generation from visual design, with repeatable output and CI verification.',
    es: 'Cómo separar la generación de imágenes sociales del diseño visual, con resultados repetibles y verificación en integración continua.'
  },
  'open-source': {
    en: 'Sharing reusable development tools, UI systems, and authentication policy with clear project boundaries.',
    es: 'Cómo compartir herramientas de desarrollo, sistemas de interfaz y políticas de autenticación con límites claros entre proyectos.'
  },
  passkeys: {
    en: 'Reusing passkey and email-code policy across applications while keeping accounts separate.',
    es: 'Cómo reutilizar políticas de claves de acceso y códigos por correo entre aplicaciones manteniendo las cuentas separadas.'
  },
  performance: {
    en: 'Keeping Astro content sites fast and catching performance problems early with Astro Doctor.',
    es: 'Cómo mantener rápidos los sitios de contenido con Astro y detectar problemas de rendimiento con Astro Doctor.'
  },
  'personal-projects': {
    en: 'Building a contraction timer and a family platform from personal needs and everyday life.',
    es: 'Cómo crear un temporizador de contracciones y una plataforma familiar a partir de necesidades personales y de la vida diaria.'
  },
  photography: {
    en: 'The product decisions behind PostLens, from private photo selection to editing and content planning.',
    es: 'Las decisiones de producto de PostLens, desde la selección privada de fotos hasta la edición y planificación de contenido.'
  },
  playwright: {
    en: 'Accessibility checks with Playwright and axe, including dialog focus, skip links, and keyboard review.',
    es: 'Pruebas de accesibilidad con Playwright y axe: foco en diálogos, enlaces de salto y revisión con teclado.'
  },
  'pre-commit': {
    en: 'Bringing linting and tests into the development workflow through Husky hooks.',
    es: 'Cómo incorporar análisis y pruebas al flujo de desarrollo mediante hooks de Husky.'
  },
  privacy: {
    en: 'Keeping photos, planning, and contraction records local, with explicit choices around connected features.',
    es: 'Cómo mantener fotos, planes y registros de contracciones en el dispositivo, con decisiones explícitas sobre las funciones conectadas.'
  },
  'product-architecture': {
    en: 'Growing a personal site into a family platform for messages, invitations, and administration.',
    es: 'Cómo convertir un sitio personal en una plataforma familiar para mensajes, invitaciones y administración.'
  },
  'product-engineering': {
    en: 'Turning the experience of expecting a child into a calm contraction timer across devices.',
    es: 'Cómo transformar la experiencia de esperar un hijo en un temporizador de contracciones tranquilo y disponible en varios dispositivos.'
  },
  'product-thinking': {
    en: 'Taking responsibility for user outcomes and system health beyond completing assigned tickets.',
    es: 'Cómo asumir responsabilidad por los resultados para el usuario y la salud del sistema más allá de completar tareas asignadas.'
  },
  productivity: {
    en: 'Why I chose Zed for responsive work across projects and flexible AI integrations.',
    es: 'Por qué elegí Zed para trabajar con fluidez entre proyectos y usar integraciones flexibles de IA.'
  },
  'pull-requests': {
    en: 'Commit and review habits that make pull requests easier to understand and collaborate on.',
    es: 'Hábitos de commits y revisión que facilitan entender las solicitudes de cambio y colaborar en ellas.'
  },
  qa: {
    en: 'Quality checks and feedback loops that make a release process more predictable.',
    es: 'Verificaciones de calidad y ciclos de retroalimentación para un proceso de entrega más predecible.'
  },
  react: {
    en: 'Component structure, shared UI, linting, testing, and delivery practices for React projects.',
    es: 'Estructura de componentes, interfaces compartidas, análisis, pruebas y prácticas de entrega para proyectos React.'
  },
  'react-native': {
    en: 'Offline product design with RoadScore and reusable linting conventions for React Native projects.',
    es: 'Diseño de productos sin conexión con RoadScore y convenciones reutilizables de análisis para proyectos React Native.'
  },
  readability: {
    en: 'Making conditional logic easier to follow by expressing the positive case directly.',
    es: 'Cómo facilitar la lectura de la lógica condicional al expresar directamente el caso positivo.'
  },
  reading: {
    en: "A practical Xteink X4 firmware update, using the e-reader's microSD recovery path.",
    es: 'Una actualización práctica de firmware del Xteink X4 mediante la ruta de recuperación por microSD del lector.'
  },
  refactoring: {
    en: 'Replacing magic strings and addressing code smells before maintenance becomes more expensive.',
    es: 'Cómo reemplazar cadenas de texto sin contexto y resolver problemas de código antes de que aumente el costo de mantenimiento.'
  },
  'release-engineering': {
    en: 'Separating product code from distribution metadata for signed macOS releases through Homebrew.',
    es: 'Cómo separar el código del producto de los datos de distribución para versiones firmadas de macOS mediante Homebrew.'
  },
  'release-management': {
    en: 'A release process built around calmer collaboration, tighter feedback, and verifiable changes.',
    es: 'Un proceso de entrega basado en colaboración tranquila, respuesta oportuna y cambios verificables.'
  },
  'responsive-design': {
    en: 'Shared breakpoint and layout decisions that keep responsive components consistent.',
    es: 'Decisiones compartidas sobre puntos de quiebre y distribución para mantener componentes adaptables consistentes.'
  },
  roadscore: {
    en: 'Building an offline road-trip game for a co-pilot, flexible sessions, and one shared phone.',
    es: 'Cómo crear un juego de carretera sin conexión para un copiloto, sesiones flexibles y un teléfono compartido.'
  },
  rust: {
    en: 'Building a native quality CLI that coordinates analyzers across different programming ecosystems.',
    es: 'Cómo crear una CLI nativa de calidad que coordina analizadores de distintos ecosistemas de programación.'
  },
  'safety-engineering': {
    en: 'Bounded fan requests, invalid sensor handling, and reversible controls in a Mac cooling utility.',
    es: 'Límites de control de ventiladores, manejo de sensores inválidos y controles reversibles en una utilidad de refrigeración para Mac.'
  },
  security: {
    en: 'Shared authentication boundaries and dependency warnings that make security decisions more visible.',
    es: 'Límites de autenticación compartidos y alertas de dependencias para hacer más visibles las decisiones de seguridad.'
  },
  'software-design': {
    en: 'Architecture notes and maintenance signals for understanding how software decisions age.',
    es: 'Notas de arquitectura y señales de mantenimiento para entender cómo envejecen las decisiones de software.'
  },
  'software-teams': {
    en: 'Shared ownership of product outcomes, users, and system health beyond ticket completion.',
    es: 'Responsabilidad compartida por el producto, los usuarios y la salud del sistema más allá de completar tareas.'
  },
  standards: {
    en: 'A Next.js setup that brings TypeScript, Vitest, import conventions, and ESLint rules together.',
    es: 'Una configuración Next.js que reúne TypeScript, Vitest, convenciones de importación y reglas de ESLint.'
  },
  storybook: {
    en: 'Developing isolated Next.js components with stories, Tailwind CSS, and TypeScript.',
    es: 'Desarrollo de componentes Next.js aislados con historias, Tailwind CSS y TypeScript.'
  },
  supabase: {
    en: 'Session handling, protected routes, and authorization for Next.js applications using Supabase SSR.',
    es: 'Manejo de sesiones, rutas protegidas y autorización en aplicaciones Next.js con Supabase SSR.'
  },
  swift: {
    en: 'Building a native Mac fan-control utility with safety limits and reversible behavior.',
    es: 'Cómo crear una utilidad nativa de control de ventiladores para Mac con límites de seguridad y cambios reversibles.'
  },
  swiftui: {
    en: 'Private photo workflows and a local-first contraction timer across Apple devices.',
    es: 'Flujos privados de fotografía y un temporizador de contracciones con datos locales en dispositivos Apple.'
  },
  tailwind: {
    en: 'Using Tailwind CSS with Storybook and Next.js to build and review isolated UI components.',
    es: 'Cómo usar Tailwind CSS con Storybook y Next.js para construir y revisar componentes de interfaz aislados.'
  },
  'team-process': {
    en: 'Coding standards a growing frontend team can use in everyday development and review.',
    es: 'Estándares de código que un equipo frontend en crecimiento puede usar durante el desarrollo y la revisión diaria.'
  },
  terminal: {
    en: 'Extending an editor palette into terminal themes, Starship styles, and managed shell configurations.',
    es: 'Cómo llevar una paleta de editor a temas de terminal, estilos de Starship y configuraciones de shell administradas.'
  },
  testing: {
    en: 'Accessibility checks and verification practices that keep automated changes grounded in user behavior.',
    es: 'Pruebas de accesibilidad y prácticas de verificación que conectan los cambios automatizados con el comportamiento de uso.'
  },
  'testing-library': {
    en: 'Testing React components through observable behavior with Vitest and React Testing Library.',
    es: 'Pruebas de componentes React mediante su comportamiento observable con Vitest y React Testing Library.'
  },
  tooling: {
    en: 'One quality command that coordinates existing analyzers without replacing their ecosystem-specific strengths.',
    es: 'Un comando de calidad que coordina analizadores existentes sin sustituir las ventajas propias de cada ecosistema.'
  },
  troubleshooting: {
    en: 'Recovering an Xteink X4 firmware update through microSD when USB flashing is unavailable.',
    es: 'Cómo completar una actualización de firmware del Xteink X4 por microSD cuando no se puede instalar por USB.'
  },
  typescript: {
    en: 'Stronger domain models, shared standards, and practical tooling for maintainable TypeScript projects.',
    es: 'Modelos de dominio más sólidos, estándares compartidos y herramientas prácticas para facilitar el mantenimiento de proyectos TypeScript.'
  },
  'ui-engineering': {
    en: 'Treating responsive layouts and breakpoints as shared component-system decisions.',
    es: 'Cómo tratar la distribución adaptable y los puntos de quiebre como decisiones compartidas del sistema de componentes.'
  },
  vitest: {
    en: 'React component tests, shared linting standards, and Git hooks built around Vitest.',
    es: 'Pruebas de componentes React, estándares de análisis compartidos y hooks de Git basados en Vitest.'
  },
  vscode: {
    en: 'Dependency updates and security warnings inside VS Code manifests with Dep Beacon.',
    es: 'Actualizaciones de dependencias y alertas de seguridad en los manifiestos de VS Code con Dep Beacon.'
  },
  'web-components': {
    en: 'Sharing accessible UI primitives, tokens, and behavior across Astro, React, and Web Components.',
    es: 'Cómo compartir componentes accesibles, tokens y comportamiento entre Astro, React y Web Components.'
  },
  websockets: {
    en: 'Optional cross-platform partner sync for a contraction timer that remains usable offline.',
    es: 'Sincronización opcional en pareja entre plataformas para un temporizador de contracciones que funciona sin conexión.'
  },
  wine: {
    en: 'Running Windows games on Apple silicon with Wine, Silo, and DXMT.',
    es: 'Cómo ejecutar juegos de Windows en Apple silicon con Wine, Silo y DXMT.'
  },
  xteink: {
    en: 'Installing international firmware on an Xteink X4 using its microSD updater.',
    es: 'Cómo instalar firmware internacional en un Xteink X4 mediante su actualizador por microSD.'
  },
  zed: {
    en: 'Moving from VS Code-based editors to Zed for responsive project work and flexible AI integrations.',
    es: 'El cambio de editores basados en VS Code a Zed para trabajar con fluidez y usar integraciones flexibles de IA.'
  }
} as const satisfies MessageCatalog
