// Clear draft once the original article is publicly available.
const projectWriting = [
  {
    date: '2027-03-11',
    description: {
      en: "When motion helps and when it hurts: Lumen's duration and easing tokens, reduced-motion handling, the motion playground, and the same timing on native.",
      es: 'Descubre cómo Lumen coordina las transiciones en la web y en apps nativas y respeta la preferencia de movimiento reducido.'
    },
    draft: true,
    project: 'Lumen',
    title: 'Motion with intent: transitions that respect the reader',
    url: 'https://lumen.santi020k.com/blog/motion-with-intent'
  },
  {
    date: '2027-02-11',
    description: {
      en: "When to use Lumen's Select, Combobox, or NativeSelect: list length, search, mobile pickers, form submission, keyboard support, and progressive enhancement.",
      es: 'Elige un control de selección según el tamaño de la lista, la búsqueda y el comportamiento esperado en el teléfono.'
    },
    draft: true,
    project: 'Lumen',
    title: 'Select, Combobox, or NativeSelect: choosing the right option list',
    url: 'https://lumen.santi020k.com/blog/select-combobox-or-native-select'
  },
  {
    date: '2027-01-14',
    description: {
      en: 'Keep Figma and code on one token source: mirror Lumen roles as Figma variables, round-trip theme packs, and catch unbound paints before the handoff.',
      es: 'Vincula las variables de Figma con los roles de Lumen y detecta colores sin vincular antes de entregar el diseño.'
    },
    draft: true,
    project: 'Lumen',
    title: 'From Figma to code without a second palette',
    url: 'https://lumen.santi020k.com/blog/from-figma-to-code-without-a-second-palette'
  },
  {
    date: '2026-12-11',
    description: {
      en: 'Read a warm or very hot warning, check what was running, and choose when Coolstead should send a notification.',
      es: 'Interpreta los avisos de temperatura del Mac, revisa qué apps estaban activas y elige cuándo recibir una notificación.'
    },
    draft: false,
    project: 'Coolstead',
    title: 'What to do when your Mac runs hot',
    url: 'https://coolstead.santi020k.com/blog/responding-to-thermal-alerts/'
  },
  {
    date: '2026-12-11',
    description: {
      en: 'Use the same timeline twice to see how an export changes temperature, CPU activity, and thermal pressure on your Mac.',
      es: 'Compara dos exportaciones de video en la misma línea de tiempo para ver cómo cambian la temperatura y el uso de CPU.'
    },
    draft: false,
    project: 'Coolstead',
    title: 'Follow a video export from render to cooldown',
    url: 'https://coolstead.santi020k.com/blog/monitoring-a-video-export/'
  },
  {
    date: '2026-12-11',
    description: {
      en: 'Use Coolstead’s automatic profile rules for recurring photo batches, then check which rule actually took effect.',
      es: 'Configura una regla de ventilación para procesar fotos por lotes y comprueba qué perfil se activó.'
    },
    draft: false,
    project: 'Coolstead',
    title: 'Set up cooling for a batch that runs for hours',
    url: 'https://coolstead.santi020k.com/blog/cooling-for-batch-work/'
  },
  {
    date: '2026-12-11',
    description: {
      en: 'Trace a temperature spike to the apps that were using the most CPU in Coolstead 2.',
      es: 'Usa Coolstead 2 para ver qué apps consumían más CPU cuando subió la temperatura del Mac.'
    },
    draft: false,
    project: 'Coolstead',
    title: 'Why did my Mac warm up?',
    url: 'https://coolstead.santi020k.com/blog/reading-heat-insights/'
  },
  {
    date: '2026-12-11',
    description: {
      en: 'Compare fan curves during a long build and see when macOS takes control again.',
      es: 'Compara las curvas de ventilación durante una compilación larga y descubre cuándo macOS recupera el control.'
    },
    draft: false,
    project: 'Coolstead',
    title: 'Choosing a fan profile for a long build',
    url: 'https://coolstead.santi020k.com/blog/choosing-a-cooling-profile/'
  },
  {
    date: '2026-12-11',
    description: {
      en: 'Use chart breaks, cooling events, and a CSV export to reconstruct one session without guessing at missing readings.',
      es: 'Reconstruye una sesión con los eventos de ventilación y los datos exportados a CSV, incluso cuando faltan lecturas.'
    },
    draft: false,
    project: 'Coolstead',
    title: 'Reading the gaps in thermal history',
    url: 'https://coolstead.santi020k.com/blog/reading-thermal-history/'
  },
  {
    date: '2026-12-10',
    description: {
      en: 'How the Lumen 6 Paper, Luminous, Voltage, Signal, Studio and Classic themes change type, radius and color temperature while sharing one set of semantic roles.',
      es: 'Explora cómo seis temas de Lumen combinan colores, tipografías y radios de esquina a partir de los mismos roles.'
    },
    draft: true,
    project: 'Lumen',
    title: 'Six themes, one set of roles: designing the Lumen 6 themes',
    url: 'https://lumen.santi020k.com/blog/six-themes-one-set-of-roles'
  },
  {
    date: '2026-11-12',
    description: {
      en: 'See how Lumen 5 uses a single set of color roles to keep text readable across themes.',
      es: 'Descubre cómo Lumen 5 usa los mismos roles de color para mantener el texto legible en distintos temas.'
    },
    draft: false,
    project: 'Lumen',
    title: 'Semantic tokens that survive every theme',
    url: 'https://lumen.santi020k.com/blog/semantic-tokens-that-survive-every-theme'
  },
  {
    date: '2026-10-15',
    description: {
      en: 'Follow keyboard focus through a Lumen menu and see how browser tests check where it lands after Escape.',
      es: 'Sigue el foco del teclado por un menú de Lumen y descubre cómo las pruebas verifican adónde vuelve al pulsar Escape.'
    },
    draft: false,
    project: 'Lumen',
    title: 'Accessible by default: the keyboard and focus contract behind every component',
    url: 'https://lumen.santi020k.com/blog/accessible-by-default-keyboard-and-focus'
  },
  {
    date: '2026-09-17',
    description: {
      en: 'How Lumen shares semantic roles, one token document, and behavior contracts across web, SwiftUI, Compose, and React Native while each stays native.',
      es: 'Sigue el mismo botón desde la web hasta iOS y Android para ver qué comparte Lumen y qué resuelve cada plataforma.'
    },
    draft: false,
    project: 'Lumen',
    title: 'One design, native everywhere: web, SwiftUI, Compose, and React Native',
    url: 'https://lumen.santi020k.com/blog/one-design-native-everywhere'
  },
  {
    date: '2026-08-13',
    description: {
      en: 'What separates a UI primitive from a component kit or template, and how Lumen 1.0 keeps its API small with shared contracts, roles, and native HTML.',
      es: 'Descubre qué distingue a un componente básico de una plantilla y cómo Lumen mantiene pequeña su API pública.'
    },
    draft: false,
    project: 'Lumen',
    title: 'What makes a UI primitive, and why its API stays small',
    url: 'https://lumen.santi020k.com/blog/what-makes-a-ui-primitive'
  }
]

export const publishedProjectWriting = projectWriting.filter(article => !article.draft)
