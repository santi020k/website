import type { MessageCatalog } from '../messages.ts'

/** Topic slugs come from src/data/blog-topics.json; describe the published writing, not the topic in general. */
export const topicNoteMessages = {
  accessibility: {
    en: 'Accessible components, alt-text checks, offline interfaces, and tests for keyboard navigation and page structure.',
    es: 'Componentes accesibles, revisión de textos alternativos, interfaces sin conexión y pruebas de navegación con teclado y estructura de páginas.'
  },
  ai: {
    en: 'AI-assisted coding, editor workflows, on-device photo tools, and the checks that keep automated changes reviewable.',
    es: 'Programación asistida por IA, flujos de trabajo en el editor, herramientas de fotografía en el dispositivo y pruebas para revisar los cambios automatizados.'
  },
  architecture: {
    en: 'Architecture notes, local-first sync, offline products, and the maintenance signals that show how software decisions age.',
    es: 'Notas de arquitectura, sincronización con datos locales, productos sin conexión y señales de mantenimiento que muestran cómo envejecen las decisiones de software.'
  },
  astro: {
    en: 'Content sites, shared UI, and personal products built with Astro, with attention to speed and accessibility.',
    es: 'Sitios de contenido, interfaces compartidas y productos personales con Astro, cuidando el rendimiento y la accesibilidad.'
  },
  'ci-cd': {
    en: 'Delivery pipelines, Git hooks, release habits, and quality commands that check code before it ships.',
    es: 'Procesos de entrega, hooks de Git, hábitos de publicación y comandos de calidad que revisan el código antes de desplegarlo.'
  },
  cloudflare: {
    en: 'Cloudflare Workers for shared authentication, optional device sync, and a family platform.',
    es: 'Cloudflare Workers para autenticación compartida, sincronización opcional entre dispositivos y una plataforma familiar.'
  },
  'code-quality': {
    en: 'Linting standards, readable conditionals, explicit domain language, and the code smells that signal maintenance risk.',
    es: 'Estándares de análisis, condiciones fáciles de leer, lenguaje de dominio explícito y señales en el código que anticipan costos de mantenimiento.'
  },
  'design-systems': {
    en: 'Shared components, responsive rules, stories, and visual tokens across products, frameworks, editors, and terminals.',
    es: 'Componentes compartidos, reglas adaptables, historias y tokens visuales entre productos, frameworks, editores y terminales.'
  },
  'developer-experience': {
    en: 'Tools and practices for clearer standards, faster feedback, and smoother everyday development.',
    es: 'Herramientas y prácticas para tener estándares más claros, recibir retroalimentación antes y facilitar el desarrollo diario.'
  },
  'developer-tools': {
    en: 'The tools I build and choose for everyday work: editors, terminal themes, dependency signals, Homebrew, and build tooling.',
    es: 'Las herramientas que construyo y elijo para el trabajo diario: editores, temas de terminal, alertas de dependencias, Homebrew y herramientas de compilación.'
  },
  'engineering-culture': {
    en: 'Review habits, shared standards, architecture notes, and the ownership that connects engineering work to product outcomes.',
    es: 'Hábitos de revisión, estándares compartidos, notas de arquitectura y la responsabilidad que conecta la ingeniería con los resultados del producto.'
  },
  eslint: {
    en: 'Reusable ESLint packages, flat config, migrations, and team workflows for consistent JavaScript and TypeScript code.',
    es: 'Paquetes reutilizables de ESLint, configuración plana, migraciones y flujos de equipo para mantener código JavaScript y TypeScript consistente.'
  },
  frontend: {
    en: 'Readable code, responsive components, Tailwind CSS, and lightweight interactions for maintainable frontend work.',
    es: 'Código legible, componentes adaptables, Tailwind CSS e interacciones ligeras para facilitar el mantenimiento del frontend.'
  },
  gaming: {
    en: 'Running Windows games on a Mac and designing an offline road-trip game for one shared phone.',
    es: 'Cómo ejecutar juegos de Windows en Mac y diseñar un juego de carretera sin conexión para un solo teléfono compartido.'
  },
  git: {
    en: 'Commits, review conversations, and release habits that make collaboration calmer.',
    es: 'Commits, conversaciones de revisión y hábitos de entrega para colaborar con más tranquilidad.'
  },
  hardware: {
    en: 'Hands-on work with e-reader firmware and the safety boundaries of Mac fan control.',
    es: 'Experiencias con firmware de lectores electrónicos y los límites de seguridad del control de ventiladores en Mac.'
  },
  javascript: {
    en: 'Clear conditionals, explicit values, lightweight interactions, Node.js tooling, and shared linting rules for JavaScript projects.',
    es: 'Condiciones claras, valores explícitos, interacciones ligeras, herramientas con Node.js y reglas de análisis compartidas para proyectos JavaScript.'
  },
  macos: {
    en: 'Mac gaming, native utilities, a local MongoDB setup, and distributing tools through a personal Homebrew tap.',
    es: 'Videojuegos en Mac, utilidades nativas, una configuración local de MongoDB y distribución de herramientas con un repositorio Homebrew propio.'
  },
  mobile: {
    en: 'iPhone and Android apps built around privacy, offline play, and optional sync between devices.',
    es: 'Aplicaciones para iPhone y Android pensadas para la privacidad, el uso sin conexión y la sincronización opcional entre dispositivos.'
  },
  nextjs: {
    en: 'Next.js project structure, authentication, testing, UI development, and delivery workflows.',
    es: 'Estructura de proyectos Next.js, autenticación, pruebas, desarrollo de interfaces y procesos de entrega.'
  },
  'open-source': {
    en: 'Sharing reusable development tools, UI systems, and authentication policy with clear project boundaries.',
    es: 'Cómo compartir herramientas de desarrollo, sistemas de interfaz y políticas de autenticación con límites claros entre proyectos.'
  },
  performance: {
    en: 'Keeping Astro content sites fast and catching performance problems early with Astro Doctor.',
    es: 'Cómo mantener rápidos los sitios de contenido con Astro y detectar problemas de rendimiento con Astro Doctor.'
  },
  photography: {
    en: 'The product decisions behind PostLens, from private photo selection to editing and content planning.',
    es: 'Las decisiones de producto de PostLens, desde la selección privada de fotos hasta la edición y planificación de contenido.'
  },
  'product-engineering': {
    en: 'Products built from everyday needs, from a contraction timer and a family platform to a road-trip game, and owning their outcomes.',
    es: 'Productos que nacen de necesidades cotidianas, desde un temporizador de contracciones y una plataforma familiar hasta un juego de carretera, y la responsabilidad por sus resultados.'
  },
  react: {
    en: 'Component structure, shared UI, linting, testing, and delivery practices for React projects.',
    es: 'Estructura de componentes, interfaces compartidas, análisis, pruebas y prácticas de entrega para proyectos React.'
  },
  security: {
    en: 'Authentication, passkeys, dependency warnings, and keeping personal data on the device by default.',
    es: 'Autenticación, claves de acceso, alertas de dependencias y datos personales que permanecen en el dispositivo de forma predeterminada.'
  },
  seo: {
    en: 'Generating repeatable Open Graph images, separated from visual design and verified in CI.',
    es: 'Cómo generar imágenes Open Graph repetibles, separadas del diseño visual y verificadas en integración continua.'
  },
  testing: {
    en: 'Component tests with Vitest, accessibility checks with Playwright, and verification that keeps automated changes grounded in user behavior.',
    es: 'Pruebas de componentes con Vitest, revisiones de accesibilidad con Playwright y verificaciones que conectan los cambios automatizados con el comportamiento de uso.'
  },
  travel: {
    en: 'Living and working while traveling, and what everyday life looked like in each place.',
    es: 'Cómo es vivir y trabajar mientras viajas, y cómo fue la vida diaria en cada lugar.'
  },
  typescript: {
    en: 'Stronger domain models, shared standards, and practical tooling for maintainable TypeScript projects.',
    es: 'Modelos de dominio más sólidos, estándares compartidos y herramientas prácticas para facilitar el mantenimiento de proyectos TypeScript.'
  }
} as const satisfies MessageCatalog
