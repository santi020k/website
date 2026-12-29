import type { Locale } from './locale'

export const downloads = [0, 93, 7841, 16058, 2788, 29528, 26448, 55020, 49838, 57119, 60617, 113136]
export const merges = [0, 6, 12, 13, 2, 13, 25, 121, 68, 42, 42, 133]

// Only reviewed, public figures belong here. Never bundle an Observatory export.
export const recapCopy = (locale: Locale) => {
  const text = (en: string, es: string) => (locale === 'es' ? es : en)
  return {
    invite: text('My work reached 52 countries and regions.', 'Mi trabajo llegó a 52 países y regiones.'),
    intro: text(
      'In February, my npm packages got 93 downloads. In the first 27 days of December, they got 113,136. Here’s what happened in between.',
      'En febrero, mis paquetes de npm sumaron 93 descargas. En los primeros 27 días de diciembre, llegaron a 113.136. Esto fue lo que pasó entre esas dos fechas.'
    ),
    index: text('Chapters', 'Capítulos'),
    start: text('Follow the year', 'Recorrer el año'),
    through: text('Through December 28', 'Hasta el 28 de diciembre'),
    chart: text('Monthly npm downloads', 'Descargas mensuales de npm'),
    goals: text('Proposed goals', 'Metas propuestas'),
    next: text('What comes next.', 'Lo que sigue.'),
    targets: [
      [
        text('1 million', '1 millón'),
        text(
          'npm downloads in 2027. Start by making the first five minutes with Lumen easier.',
          'de descargas en npm en 2027. Quiero empezar por simplificar los primeros cinco minutos con Lumen.'
        )
      ],
      [
        '52',
        text(
          'articles in English and Spanish. One practical guide a week, with code you can use.',
          'artículos en inglés y español. Una guía práctica por semana, con código que puedas usar.'
        )
      ],
      [
        text('1.2 s', '1,2 s'),
        text(
          'or less for the largest visible element to render on 75% of visits to this site, measured over 30 days.',
          'o menos para mostrar el elemento visible más grande en el 75 % de las visitas a este sitio, en períodos de 30 días.'
        )
      ]
    ],
    methodology: text('How I counted', 'Cómo hice las cuentas'),
    notes: text(
      'This is a late December snapshot. npm counts downloads, including automation. GitHub counts my public work through December 28. Cloudflare estimates exclude detected bots and include subdomains. Visits can repeat. Search Console measures Google results, and the stores use different definitions for downloads and installs.',
      'Este corte es de finales de diciembre. npm incluye descargas automatizadas. GitHub cuenta mi trabajo público hasta el 28 de diciembre. Las estimaciones de Cloudflare excluyen los bots detectados e incluyen los subdominios. Una persona puede visitar varias veces. Search Console mide resultados en Google y cada tienda define de forma distinta las descargas y las instalaciones.'
    ),
    chapters: [
      {
        id: 'npm',
        label: text('Tools', 'Herramientas'),
        title: text('The tools left my laptop.', 'Las herramientas salieron de mi portátil.'),
        number: 418486,
        unit: text('npm downloads', 'descargas en npm'),
        body: text(
          'I kept turning the pieces I reused into packages other developers could install. By December 27, I had 75 packages on npm. Lumen alone accounted for 110,197 downloads.',
          'Convertí el código que reutilizaba en paquetes que otros desarrolladores pudieran instalar. Para el 27 de diciembre ya tenía 75 paquetes en npm. Solo Lumen sumó 110.197 descargas.'
        ),
        detail: text('January 1 – December 27 · npm', '1 de enero al 27 de diciembre · npm'),
        link: 'https://lumen.santi020k.com/',
        action: text('Explore Lumen', 'Conocer Lumen')
      },
      {
        id: 'github',
        comparison: {
          title: text('Public pull requests', 'Pull requests públicos'),
          rows: [
            { label: text('Opened', 'Abiertos'), value: 550 },
            { label: text('Merged', 'Integrados'), value: 477 }
          ]
        },
        label: text('Code', 'Código'),
        title: text('Behind each release.', 'Detrás de cada versión.'),
        number: 477,
        unit: text('merged pull requests', 'pull requests integrados'),
        body: text(
          'I opened 550 public pull requests. By December 28, my changes had landed in 28 repositories. My own projects recorded 2,252 commits excluding merges, across 139 days.',
          'Abrí 550 pull requests públicos. Para el 28 de diciembre, mis cambios ya estaban en 28 repositorios. En mis proyectos registré 2.252 commits en 139 días, sin contar las fusiones.'
        ),
        detail: text('Public repositories · GitHub', 'Repositorios públicos · GitHub'),
        link: 'https://github.com/santi020k',
        action: text('Browse the code', 'Ver el código')
      },
      {
        id: 'speed',
        comparison: {
          title: text('Repeat check · milliseconds', 'Segunda revisión · milisegundos'),
          rows: [
            { label: text('Before', 'Antes'), value: 300 },
            { label: text('With the cache', 'Con caché'), value: 30 }
          ]
        },
        label: text('Speed', 'Velocidad'),
        title: text('The fastest check skips work.', 'Revisar solo lo que cambió.'),
        number: '10×',
        unit: text('faster on a repeat check', 'más rápido al repetir la revisión'),
        body: text(
          'Tilde remembers files it already checked. On a project with 9,000 unchanged files, a second check took 30 milliseconds instead of 300. On one 15 MB generated file, a separate fix cut 19 seconds down to two.',
          'Tilde recuerda los archivos que ya revisó. En un proyecto con 9.000 archivos sin cambios, la segunda revisión pasó de 300 a 30 milisegundos. En un archivo generado de 15 MB, otra mejora redujo el tiempo de 19 segundos a dos.'
        ),
        detail: text('Release benchmarks · Tilde 1.1.0', 'Pruebas de rendimiento · Tilde 1.1.0'),
        link: 'https://github.com/santi020k/tilde/blob/v1.1.0/CHANGELOG.md',
        action: text('Read the release notes', 'Ver las notas de la versión')
      },
      {
        id: 'writing',
        comparison: {
          title: text('Google Search clicks · days 1–27', 'Clics en Google · días 1 al 27'),
          rows: [
            { label: text('October', 'Octubre'), value: 91 },
            { label: text('November', 'Noviembre'), value: 208 },
            { label: text('December', 'Diciembre'), value: 255 }
          ]
        },
        label: text('Writing', 'Artículos'),
        title: text('I wrote down the fixes.', 'Dejé por escrito las soluciones.'),
        number: 41,
        unit: text('articles in two languages', 'artículos en dos idiomas'),
        body: text(
          'I published eight articles in 2025. This year I shared 41 in English and Spanish. My guide to installing international firmware on the Xteink X4 brought in 307 of the 721 Google Search clicks across my domain.',
          'En 2025 publiqué ocho artículos. Este año compartí 41 en inglés y español. Mi guía para instalar el firmware internacional en el Xteink X4 recibió 307 de los 721 clics que llegaron a mi dominio desde Google.'
        ),
        detail: text(
          '58,832 impressions · April 14 – December 27',
          '58.832 impresiones · 14 de abril al 27 de diciembre'
        ),
        link: '/blog/flash-xteink-x4-international-firmware/',
        action: text('Read the guide', 'Leer la guía')
      },
      {
        id: 'reach',
        comparison: {
          title: text('Estimated visits by market', 'Visitas estimadas por mercado'),
          rows: [
            { label: text('United States', 'Estados Unidos'), value: 4730 },
            { label: text('China', 'China'), value: 3410 },
            { label: text('Colombia', 'Colombia'), value: 1670 },
            { label: text('Singapore', 'Singapur'), value: 1300 }
          ]
        },
        label: text('Reach', 'Alcance'),
        title: text('Where the work traveled.', 'Hasta dónde llegó mi trabajo.'),
        number: 52,
        unit: text('countries and regions with visits', 'países y regiones con visitas'),
        body: text(
          'My sites recorded about 13,600 visits and 17,940 page views. The US, China and Colombia led the list. Across 15 mobile markets, Apple reported 46 downloads and Google Play recorded 57 device installs.',
          'Mis sitios registraron unas 13.600 visitas y 17.940 vistas de página. Estados Unidos, China y Colombia encabezaron la lista. En 15 mercados móviles, Apple registró 46 descargas y Google Play, 57 instalaciones en dispositivos.'
        ),
        detail: text('Web traffic · July 2 – December 27', 'Tráfico web · 2 de julio al 27 de diciembre'),
        link: '/projects/',
        action: text('See my projects', 'Ver mis proyectos')
      },
      {
        id: 'site',
        comparison: {
          title: text('Largest Contentful Paint · milliseconds', 'Largest Contentful Paint · milisegundos'),
          rows: [
            { label: text('Oct 29 – Nov 27', '29 oct. al 27 nov.'), value: 2348 },
            { label: text('Nov 28 – Dec 27', '28 nov. al 27 dic.'), value: 1445 }
          ]
        },
        label: text('This site', 'Este sitio'),
        title: text('Almost a second back.', 'Casi un segundo menos.'),
        number: text('38.5%', '38,5 %'),
        unit: text('lower LCP at the 75th percentile', 'menos en el LCP del percentil 75'),
        body: text(
          'The largest visible element on this site appeared in 1.45 seconds, down from 2.35. The audience changed too. Interaction latency rose from 48 to 80 milliseconds, so there’s still work to do.',
          'El elemento visible más grande de este sitio pasó de aparecer en 2,35 segundos a 1,45. La audiencia también cambió. La latencia de interacción subió de 48 a 80 milisegundos. Todavía queda trabajo por hacer.'
        ),
        detail: text(
          'Oct 29 – Nov 27 vs Nov 28 – Dec 27 · Cloudflare',
          '29 oct. al 27 nov. y 28 nov. al 27 dic. · Cloudflare'
        ),
        link: '/history/',
        action: text('See the site evolve', 'Ver la evolución del sitio')
      }
    ]
  }
}
