import type { MessageCatalog } from '../messages.ts'

import { sharedMessages } from './shared.ts'

/** Stable IDs; edit English wording without changing its key. */
export const collectionMessages = {
  'role.technicalLead': { en: 'Technical Lead', es: 'Líder técnico' },
  'role.fullStack': { en: 'Full Stack', es: 'Desarrollo full stack' },
  'role.frontEndLead': { en: 'Front-End Lead', es: 'Líder de frontend' },
  'role.frontEndDeveloper': { en: 'Front End Developer', es: 'Desarrollador de frontend' },
  'role.technologyCoordinator': { en: 'Technology Coordinator', es: 'Coordinador de tecnología' },
  'role.volunteerTechnologyCoordinator': {
    en: 'Volunteer Technology Coordinator',
    es: 'Coordinador voluntario de tecnología'
  },
  'role.seniorFrontEndDeveloper': { en: 'Senior Front End Developer', es: 'Desarrollador sénior de frontend' },
  'role.seniorFullStackEngineer': { en: 'Senior Full Stack Engineer', es: 'Desarrollador sénior full stack' },
  'role.juniorFullStackDeveloper': { en: 'Junior Full Stack Developer', es: 'Desarrollador júnior full stack' },
  'role.fullStackDeveloper': { en: 'Full Stack Developer', es: 'Desarrollador full stack' },
  'role.ctoCoFounder': { en: 'CTO & Co-Founder', es: 'Director de tecnología y cofundador' },
  'role.creator': { en: 'Creator', es: 'Creador' },
  'role.coOrganizer': { en: 'Co-Organizer', es: 'Coorganizador' },
  'reading.englishArticle': { en: 'Article in English', es: 'Artículo en inglés' },
  'collection.aCloserLookAtTheDelivery': {
    en: 'A closer look at the delivery decisions, technical tradeoffs, and product constraints behind this work.',
    es: 'Las decisiones de entrega, alternativas técnicas y restricciones de producto detrás de este trabajo.'
  },
  'collection.aCloserLookAtTheDesign': {
    en: 'A closer look at the design decisions, technical choices, and problems this project was built to solve.',
    es: 'Las decisiones de diseño, elecciones técnicas y problemas que este proyecto busca resolver.'
  },
  'collection.aCloserLookAtTheEvents': {
    en: 'A closer look at the events, mentorship, and organizing work behind this developer community.',
    es: 'Los eventos, el acompañamiento y la organización detrás de esta comunidad de desarrollo.'
  },
  'collection.aCloserLookAtTheHypothesis': {
    en: 'A closer look at the hypothesis, the approach taken, and what the experiment revealed.',
    es: 'La hipótesis, el enfoque y los descubrimientos del experimento.'
  },
  'collection.acrossThePublishedPortfolio': {
    en: 'Across the published portfolio.',
    es: 'En todo el portafolio publicado.'
  },
  'collection.active': { en: 'Active', es: 'Activo' },
  'collection.activeCommunity': { en: 'Active community', es: 'Comunidad activa' },
  'collection.activeExperiment': { en: 'Active experiment', es: 'Experimento activo' },
  'article.navigation': { en: 'Article navigation', es: 'Navegación del artículo' },
  'feed.rssTitle': { en: '{title} RSS Feed', es: '{title} · Feed RSS en español' },
  'feed.jsonTitle': { en: '{title} JSON Feed', es: '{title} · Feed JSON en español' },
  'feed.description': {
    en: 'Writing on software, reading, gaming, and everyday discoveries.',
    es: 'Artículos sobre software, lectura, videojuegos y descubrimientos cotidianos.'
  },
  'feed.rssLink': { en: '{title} RSS feed', es: '{title} · feed RSS en español' },
  'feed.jsonLink': { en: '{title} JSON feed', es: '{title} · feed JSON en español' },
  'article.socialAlt': { en: '{alt} — article on {title}', es: '{alt} — artículo sobre {title}' },
  'article.socialFallback': {
    en: 'Social preview card for the article {title}',
    es: 'Vista previa del artículo {title}'
  },
  'project.socialAlt': { en: '{title} — {type} by Santiago Molina', es: '{title} — {type} de Santiago Molina' },
  'project.exploreNamed': { en: 'Explore {name}', es: 'Explora {name}' },
  'project.outcomesHeading': { en: 'Outcomes', es: 'Resultados' },
  'collection.activeProject': { en: 'Active project', es: 'Proyecto activo' },
  'collection.activeSeries': { en: 'Active series', es: 'Series activas' },
  'collection.activeWork': { en: 'Active work', es: 'Trabajo activo' },
  'collection.allIndependentProjects': { en: 'All independent projects', es: 'Todos los proyectos independientes' },
  'collection.allPosts': { en: 'All posts', es: 'Todos los artículos' },
  'collection.allPosts7': { en: 'All posts.', es: 'Todos los artículos.' },
  'collection.allTechnologies': { en: 'All technologies', es: 'Todas las tecnologías' },
  'collection.allTopics': { en: 'All topics', es: 'Todos los temas' },
  'collection.approach': { en: 'Approach', es: 'Enfoque' },
  'collection.apps': { en: 'Apps', es: 'Aplicaciones' },
  'collection.appsToolsAndIdeasIBuild': {
    en: 'Apps, tools, and ideas I build.',
    es: 'Aplicaciones, herramientas e ideas que construyo.'
  },
  'collection.architecture': { en: 'Architecture', es: 'Arquitectura' },
  'collection.archive': { en: 'Archive', es: 'Archivo' },
  'collection.archived': { en: 'Archived', es: 'Archivado' },
  'collection.article': { en: 'Article', es: 'Artículo' },
  'collection.article7': { en: 'article', es: 'artículo' },
  'collection.articles': { en: 'articles', es: 'artículos' },
  'topic.description': {
    en: 'Articles, guides, and personal notes about {topic}.',
    es: 'Artículos, guías y notas personales sobre {topic}.'
  },
  'collection.archivedProjects': { en: 'Archived projects', es: 'Proyectos archivados' },
  'collection.automation': { en: 'Automation', es: 'Automatización' },
  'collection.backTo': { en: 'Back to', es: 'Volver a' },
  'collection.backToAllPosts': { en: 'Back to all posts', es: 'Volver a todos los artículos' },
  'collection.backToBlog': { en: 'Back to blog', es: 'Volver al blog' },
  'collection.backToLatestPosts': { en: 'Back to latest posts', es: 'Volver a los artículos recientes' },
  'collection.backToTop': { en: 'Back to top', es: 'Volver arriba' },
  'collection.behindTheIndex': { en: 'Behind the index', es: 'Detrás del índice' },
  'collection.behindTheProjects': { en: 'Behind the projects', es: 'Detrás de los proyectos' },
  'collection.beyondTheToolkit': { en: 'Beyond the toolkit', es: 'Más allá de las herramientas' },
  'collection.blogArchive': { en: 'Blog archive', es: 'Archivo del blog' },
  'blog.pageTitle': {
    en: 'Blog · Page {page} of {total} — Santiago Molina',
    es: 'Blog · Página {page} de {total} — Santiago Molina'
  },
  'blog.pageLabel': { en: 'Blog posts, page {page}', es: 'Artículos del blog, página {page}' },
  'collection.blogSeries': { en: 'Blog series', es: 'Series del blog' },
  'collection.blogSeriesSantiagoMolina': {
    en: 'Blog Series — Santiago Molina',
    es: 'Series del blog — Santiago Molina'
  },
  'collection.blogTopics': { en: 'Blog Topics', es: 'Temas del blog' },
  'collection.browseAllPosts': { en: 'Browse all posts', es: 'Ver todos los artículos' },
  'collection.browseAllSeries': { en: 'Browse all series', es: 'Ver todas las series' },
  'collection.browseAllWork': { en: 'Browse all work', es: 'Ver todo el trabajo' },
  'collection.browseAllWriting': { en: 'Browse all writing', es: 'Ver todos los artículos' },
  'collection.browseApps': { en: 'Browse apps', es: 'Ver las aplicaciones' },
  'collection.browseArchive': { en: 'Browse the archive', es: 'Ver el archivo' },
  'collection.browseByTopic': { en: 'Browse by topic', es: 'Explorar por tema' },
  'collection.browseByTopic7': { en: 'Browse by topic.', es: 'Explora por tema.' },
  'topic.earlierPosts': {
    en: 'Browse earlier posts about {topic}.',
    es: 'Explora artículos anteriores sobre {topic}.'
  },
  'collection.browsePersonalTools': { en: 'Browse personal tools', es: 'Ver las herramientas personales' },
  'collection.browseDeveloperTools': { en: 'Browse developer tools', es: 'Ver las herramientas de desarrollo' },
  'collection.browseExperiments': { en: 'Browse experiments', es: 'Ver los experimentos' },
  'collection.browsePortfolio': { en: 'Browse portfolio', es: 'Explorar el portafolio' },
  'collection.browsePostsAboutSoftwareReadingGaming': {
    en: 'Browse posts about software, reading, gaming, and everyday discoveries by topic.',
    es: 'Explora por tema artículos sobre software, lectura, videojuegos y descubrimientos cotidianos.'
  },
  'collection.browseProjectsByPurpose': { en: 'Browse projects by purpose', es: 'Explorar proyectos por propósito' },
  'collection.browseSantiagoMolinaSCapabilitiesAnd': {
    en: 'Browse Santiago Molina’s capabilities and technologies across frontend architecture, product systems, testing, and delivery.',
    es: 'Explora las capacidades y tecnologías de Santiago Molina en arquitectura frontend, sistemas de producto, pruebas y entrega.'
  },
  'collection.browseTechnologyGroups': { en: 'Browse technology groups', es: 'Explorar grupos de tecnologías' },
  'collection.browseTopics': { en: 'Browse topics', es: 'Explorar temas' },
  'collection.browseWork': { en: 'Browse work', es: 'Explorar experiencia' },
  'collection.builtForThe': { en: 'Built for the', es: 'Hecho por' },
  'collection.builtToHoldUp': { en: 'Built to hold up.', es: 'Hecho para durar.' },
  'collection.byCount': { en: 'By count', es: 'Por cantidad' },
  'collection.capabilitiesAndTechnologies': { en: 'Capabilities & Technologies', es: 'Capacidades y tecnologías' },
  'collection.capabilitiesIndex': { en: 'Capabilities index', es: 'Índice de capacidades' },
  'collection.caseStudies': { en: 'case studies', es: 'casos de estudio' },
  'portfolio.browseCommunity': { en: 'All community projects', es: 'Todos los proyectos comunitarios' },
  'portfolio.communityDescription': {
    en: 'React workshops and game nights with friends.',
    es: 'Talleres de React y noches de juegos entre amigos.'
  },
  'portfolio.communityLocation': { en: 'Medellín, Colombia', es: 'Medellín, Colombia' },
  'portfolio.communityLead': { en: 'There’s always room for one more.', es: 'Siempre cabe alguien más.' },
  'portfolio.communitySummary': {
    en: 'At ReactJS Colombia, developers teach each other at free meetups. At El Culto, friends put a date on “let’s catch up sometime.”',
    es: 'En ReactJS Colombia compartimos lo que sabemos en encuentros gratuitos. En El Culto le ponemos fecha al «hay que vernos» entre amigos.'
  },
  'portfolio.selectedCaseStudy': { en: '{count} selected case study', es: '{count} caso de estudio seleccionado' },
  'portfolio.selectedCaseStudies': {
    en: '{count} selected case studies',
    es: '{count} casos de estudio seleccionados'
  },
  'collection.caseStudy': { en: 'Case Study', es: 'Caso de estudio' },
  'collection.caseStudy7': { en: 'Case study', es: 'Caso de estudio' },
  'collection.caseStudy8': { en: 'case study', es: 'caso de estudio' },
  'collection.caseStudySummary': { en: 'Case study summary', es: 'Resumen del caso de estudio' },
  'collection.chapter': { en: 'chapter', es: 'capítulo' },
  'collection.chapterOverview': { en: 'Chapter overview', es: 'Resumen del capítulo' },
  'collection.chapters': { en: 'chapters', es: 'capítulos' },
  'collection.chooseACaseStudyCollection': {
    en: 'Choose a case study collection',
    es: 'Elegir una colección de casos de estudio'
  },
  'collection.clientAndProductWork': { en: 'Client and product work', es: 'Trabajo para clientes y productos' },
  'collection.clientAndProductWorkAcrossArchitecture': {
    en: 'Client and product work across architecture, delivery, and measurable outcomes.',
    es: 'Trabajo para clientes y productos: arquitectura, entrega y resultados medibles.'
  },
  'collection.clientWork': { en: 'Client work', es: 'Trabajo para clientes' },
  'collection.commerceEsportsAndSportsMedia': {
    en: 'Commerce, esports, and sports media.',
    es: 'Comercio, esports y medios deportivos.'
  },
  'collection.communityStory': { en: 'Community story', es: 'Historia de comunidad' },
  'collection.communityWork': { en: 'Community work', es: 'Trabajo comunitario' },
  'collection.completedExperiment': { en: 'Completed experiment', es: 'Experimento finalizado' },
  'collection.completedProject': { en: 'Completed project', es: 'Proyecto finalizado' },
  'collection.completedWork': { en: 'Completed work', es: 'Trabajo finalizado' },
  'collection.connectedTechnologies': { en: 'Connected technologies', es: 'Tecnologías conectadas' },
  'collection.connectedThrough': { en: 'Connected through', es: 'Conectados por' },
  'collection.contextSpecificPlatformsApisAndProduct': {
    en: 'Context-specific platforms, APIs, and product capabilities used when the problem calls for them.',
    es: 'Plataformas, APIs y capacidades de producto que uso cuando el problema lo requiere.'
  },
  'collection.core': { en: 'Core', es: 'Principales' },
  'collection.coreTechnologies': { en: 'Core technologies', es: 'Tecnologías principales' },
  'collection.countsReflectPortfolioEntries': {
    en: 'Counts reflect portfolio entries',
    es: 'Las cantidades reflejan entradas del portafolio'
  },
  'collection.decisionsExperimentsAndLessons': {
    en: 'Decisions, experiments, and lessons.',
    es: 'Decisiones, experimentos y aprendizajes.'
  },
  'collection.deepDive': { en: 'Deep Dive', es: 'Análisis a fondo' },
  'collection.developerExperience': { en: 'Developer experience', es: 'Experiencia de desarrollo' },
  'collection.personalTools': { en: 'Personal tools', es: 'Herramientas personales' },
  'collection.personalToolsDescription': {
    en: 'I built these tools for my own projects, from the pages visitors see to the Workers behind them.',
    es: 'Creé estas herramientas para mis proyectos, desde las páginas que ves hasta los Workers que las respaldan.'
  },
  'collection.developerTools': { en: 'Developer tools', es: 'Herramientas de desarrollo' },
  'collection.draft': { en: 'Draft', es: 'Borrador' },
  'collection.duration': { en: 'Duration', es: 'Duración' },
  'collection.earlyProjectsWhereITestAn': {
    en: 'Early projects where I test an idea and refine its direction in public.',
    es: 'Proyectos iniciales donde pruebo una idea y ajusto su dirección en público.'
  },
  'collection.engineer': { en: 'Engineer', es: 'Desarrollador' },
  'collection.engineering': { en: 'Engineering', es: 'Ingeniería' },
  'collection.enjoyAndLearn': { en: 'enjoy, and learn.', es: 'disfruto y aprendo.' },
  'collection.entries': { en: 'entries', es: 'entradas' },
  'collection.entry': { en: 'entry', es: 'entrada' },
  'collection.experimental': { en: 'Experimental', es: 'Experimental' },
  'collection.experimentalWork': { en: 'Experimental work', es: 'Trabajo experimental' },
  'collection.experimentNotes': { en: 'Experiment notes', es: 'Notas del experimento' },
  'collection.experiments': { en: 'Experiments', es: 'Experimentos' },
  'collection.exploreBeyondTheToolkit': {
    en: 'Explore beyond the toolkit',
    es: 'Explorar más allá de las herramientas'
  },
  'collection.exploreBeyond': { en: 'Explore beyond {name}', es: 'Explora más allá de {name}' },
  'collection.exploreMoreWork': { en: 'Explore more work', es: 'Explorar más trabajo' },
  'collection.exploreTheArchivedWebsite': { en: 'Explore the archived website', es: 'Explora el sitio web archivado' },
  'collection.exploreTheDeveloperExperienceGuide': {
    en: 'Explore the developer experience guide',
    es: 'Explorar la guía de experiencia de desarrollo'
  },
  'collection.exploreTheEvidence': { en: 'Explore the evidence', es: 'Explorar la evidencia' },
  'collection.exploreTheSeries': { en: 'Explore the series', es: 'Explorar la serie' },
  'collection.exploreTheSource': { en: 'Explore the source', es: 'Explora el código fuente' },
  'collection.exploreTheWebsite': { en: 'Explore the website', es: 'Explora el sitio web' },
  'collection.exploreTheWriting': { en: 'Explore the writing', es: 'Explorar los artículos' },
  'technology.indexDescription': {
    en: 'Explore {count} technologies and capabilities through the projects where they appear.',
    es: 'Explora {count} tecnologías y capacidades a través de los proyectos donde se usan.'
  },
  'technology.evidence': {
    en: 'Explore where {technology} shaped the work.',
    es: 'Explora dónde {technology} dio forma al trabajo.'
  },
  'collection.filterByTopic': { en: 'Filter by topic', es: 'Filtrar por tema' },
  'collection.findASubjectThatFitsWhat': {
    en: 'Find a subject that fits what you want to read next.',
    es: 'Encuentra un tema sobre lo que quieres leer ahora.'
  },
  'collection.findATechnology': { en: 'Find a technology', es: 'Buscar una tecnología' },
  'collection.findATopic': { en: 'Find a topic', es: 'Buscar un tema' },
  'collection.focus': { en: 'Focus', es: 'Enfoque' },
  'collection.focusAreas': { en: 'Focus areas', es: 'Áreas de enfoque' },
  'series.exploreFocusTopics': { en: 'Explore these topics across the Blog.', es: 'Explora estos temas en el Blog.' },
  'collection.followASeries': { en: 'Follow a series', es: 'Seguir una serie' },
  'collection.followItIntoTheWork': { en: 'Follow it into the work.', es: 'Descubre cómo las uso.' },
  'collection.followTheStack': { en: 'Follow the stack.', es: 'Sigue las tecnologías.' },
  'collection.followTheToolsBackToThe': {
    en: 'Follow the tools back to the work where they appear.',
    es: 'Sigue las herramientas hasta el trabajo donde se usan.'
  },
  'collection.fromDeveloperFoundationsToEverydayApps': {
    en: 'From developer foundations to everyday apps.',
    es: 'Desde herramientas de desarrollo hasta aplicaciones cotidianas.'
  },
  'collection.fromTheArchive': { en: 'From the archive.', es: 'Del archivo.' },
  'collection.fromThisProject': { en: 'From this project', es: 'De este proyecto' },
  'collection.fullWorkHistory': { en: 'Full work history', es: 'Toda la trayectoria' },
  'collection.guide': { en: 'Guide', es: 'Guía' },
  'collection.handsOnBuilder': { en: 'Hands-on builder', es: 'Constructor práctico' },
  'collection.ideasTurnedInto': { en: 'Ideas turned into', es: 'Ideas convertidas en' },
  'collection.includesProfessionalWorkIndependentProjectsAnd': {
    en: 'Includes professional work, independent projects, and community.',
    es: 'Incluye trabajo profesional, proyectos independientes y comunidad.'
  },
  'collection.inCommon': { en: 'In common: {technologies}', es: 'En común: {technologies}' },
  'collection.independentAppsDeveloperToolsAndExperiments': {
    en: 'Explore my apps, developer tools and experiments, including the personal tools I use to build and run my own projects.',
    es: 'Explora mis aplicaciones, herramientas de desarrollo y experimentos, incluidas las herramientas personales que uso para crear y mantener mis proyectos.'
  },
  'collection.independentBuilds': { en: 'Independent builds', es: 'Proyectos independientes' },
  'collection.independentBuildsOpenSourceToolsAnd': {
    en: 'Independent builds, open-source tools, and experiments that shape the product or engineering system.',
    es: 'Proyectos independientes, herramientas de código abierto y experimentos que dan forma al producto o al sistema de ingeniería.'
  },
  'collection.independentMaking': { en: 'Independent making', es: 'Creación independiente' },
  'collection.independentProjects': { en: 'Independent projects', es: 'Proyectos independientes' },
  'collection.initiative': { en: 'initiative', es: 'iniciativa' },
  'collection.initiatives': { en: 'initiatives', es: 'iniciativas' },
  'collection.inPractice': { en: 'In practice.', es: 'En la práctica.' },
  'collection.inRotation': { en: 'In rotation', es: 'En uso' },
  'collection.insideTheWork': { en: 'Inside the work.', es: 'Dentro del trabajo.' },
  'collection.keepExploring': { en: 'Keep exploring', es: 'Sigue explorando' },
  'collection.keepReadingInTheSameThread': {
    en: 'Keep reading in the same thread.',
    es: 'Sigue leyendo sobre el mismo tema.'
  },
  'collection.latest': { en: 'Latest', es: 'Lo más reciente' },
  'collection.latestFirst': { en: 'Latest first', es: 'Más recientes primero' },
  'collection.latestPost': { en: 'Latest post', es: 'Artículo más reciente' },
  'collection.loveOfIt': { en: 'love of it.', es: 'el gusto de crear.' },
  'collection.matchesFor': { en: 'Matches for', es: 'Coincidencias para' },
  'collection.matchingTechnologies': { en: 'Matching technologies', es: 'Tecnologías coincidentes' },
  'collection.meetupsWorkshopsAndMentorshipThatHelp': {
    en: 'Groups where people meet, share what they know and make plans together.',
    es: 'Grupos para conocernos, compartir lo que sabemos y hacer planes juntos.'
  },
  'collection.metrics': { en: 'Metrics', es: 'Métricas' },
  'collection.moreApps': { en: 'More apps.', es: 'Más aplicaciones.' },
  'collection.moreCommunityWork': { en: 'More community work.', es: 'Más trabajo comunitario.' },
  'collection.morePersonalTools': { en: 'More personal tools.', es: 'Más herramientas personales.' },
  'collection.moreDeveloperTools': { en: 'More developer tools.', es: 'Más herramientas de desarrollo.' },
  'collection.moreExperiments': { en: 'More experiments.', es: 'Más experimentos.' },
  'collection.moreFromTheArchive': { en: 'More from the archive.', es: 'Más del archivo.' },
  'collection.moreProfessionalWork': { en: 'More professional work.', es: 'Más trabajo profesional.' },
  'collection.moreTechnologies': { en: 'More technologies', es: 'Más tecnologías' },
  'collection.mostRecurring': { en: 'Most recurring', es: 'Más recurrente' },
  'collection.mostWrittenAbout': { en: 'Most written about', es: 'El tema más explorado' },
  'collection.nextInSeries': { en: 'Next in series', es: 'Siguiente en la serie' },
  'collection.nextPage': { en: 'Next page', es: 'Página siguiente' },
  'collection.noPostsFoundFor': { en: 'No posts found for', es: 'No se encontraron artículos sobre' },
  'collection.noTechnologiesMatchThatSearch': {
    en: 'No technologies match that search.',
    es: 'Ninguna tecnología coincide con esa búsqueda.'
  },
  'collection.notesOnSoftwareReadingGamingAnd': {
    en: 'Notes on software, reading, gaming, and everyday discoveries by Santiago Molina.',
    es: 'Notas de Santiago Molina sobre software, lectura, videojuegos y descubrimientos cotidianos.'
  },
  'collection.notesOnSoftwareReadingGamingAndEveryday': {
    en: 'Notes on software, reading, gaming, and everyday discoveries. What I’m building, what holds my attention, and what I learn along the way.',
    es: 'Notas sobre software, lectura, videojuegos y descubrimientos cotidianos. Lo que construyo, lo que me interesa y lo que aprendo en el camino.'
  },
  'collection.noTopicsMatchThatSearch': {
    en: 'No topics match that search.',
    es: 'Ningún tema coincide con esa búsqueda.'
  },
  'blog.pageDescription': {
    en: 'Older writing from page {page} of {total}, ordered newest first.',
    es: 'Artículos anteriores de la página {page} de {total}, de los más recientes a los más antiguos.'
  },
  'blog.articleCountOne': { en: '{count} article', es: '{count} artículo' },
  'blog.articleCountMany': { en: '{count} articles', es: '{count} artículos' },
  'blog.articleRange': { en: 'Articles {start}–{end} of {total}', es: 'Artículos {start}–{end} de {total}' },
  'blog.articlePosition': { en: 'Article {start} of {total}', es: 'Artículo {start} de {total}' },
  'collection.onThisPage': { en: 'On this page', es: 'En esta página' },
  'collection.onThisPage7': { en: ' on this page', es: ' en esta página' },
  'collection.openRepository': { en: 'Open repository', es: 'Abrir repositorio' },
  'collection.openSourceAndSelfDirectedWork': {
    en: 'Open-source and self-directed work where curiosity becomes something other people can use.',
    es: 'Proyectos propios y de código abierto donde la curiosidad se convierte en algo útil para otras personas.'
  },
  'collection.opinion': { en: 'Opinion', es: 'Opinión' },
  'collection.otherRetiredProjects': {
    en: 'Other projects I have retired and kept on record.',
    es: 'Otros proyectos que retiré y conservo como registro.'
  },
  'collection.otherTeamsAndProducts': {
    en: 'Other teams and products I have worked with.',
    es: 'Otros equipos y productos con los que he trabajado.'
  },
  'collection.outcome': { en: 'Outcome', es: 'Resultado' },
  'collection.page': { en: 'Page', es: 'Página' },
  'collection.pageEndNavigation': { en: 'Page-end navigation', es: 'Navegación al final de la página' },
  'pagination.page': { en: 'Page {page}', es: 'Página {page}' },
  'pagination.pageHeading': { en: 'Page {page}.', es: 'Página {page}.' },
  'pagination.position': { en: 'Page {page} of {total}', es: 'Página {page} de {total}' },
  'collection.part': { en: 'Part', es: 'Parte' },
  'collection.pastCommunityWork': { en: 'Past community work', es: 'Trabajo comunitario anterior' },
  'collection.personal': { en: 'Personal', es: 'Personal' },
  'collection.personalBlogSantiagoMolina': {
    en: 'Personal Blog — Santiago Molina',
    es: 'Blog personal — Santiago Molina'
  },
  'collection.personalProject': { en: 'Personal project', es: 'Proyecto personal' },
  'collection.portfolio': { en: 'Portfolio', es: 'Portafolio' },
  'collection.post': { en: 'post', es: 'artículo' },
  'collection.posts': { en: 'Posts', es: 'Artículos' },
  'collection.posts7': { en: 'posts', es: 'artículos' },
  'topic.postsHeading': { en: 'Posts about {topic}', es: 'Artículos sobre {topic}' },
  'collection.postsInTheArchive': { en: 'Posts in the archive', es: 'Artículos en el archivo' },
  'collection.practicalSequence': { en: 'Practical sequence', es: 'Secuencia práctica' },
  'collection.present': { en: 'Present', es: 'Actualidad' },
  'collection.previous': { en: 'Previous', es: 'Anterior' },
  'collection.previousPage': { en: 'Previous page', es: 'Página anterior' },
  'collection.problem': { en: 'Problem', es: 'Problema' },
  'collection.problemDecisionsOutcome': {
    en: 'Problem → decisions → outcome',
    es: 'Problema → decisiones → resultado'
  },
  'collection.productsForEverydayLifeCreativeWork': {
    en: 'Products for everyday life, creative work, and the devices we use.',
    es: 'Productos para la vida diaria, el trabajo creativo y los dispositivos que usamos.'
  },
  'collection.professional': { en: 'Professional', es: 'Profesional' },
  'collection.professionalExperienceNewestFirst': {
    en: 'Professional experience, newest first',
    es: 'Experiencia profesional, de la más reciente a la más antigua'
  },
  'collection.professionalWork': { en: 'Professional work', es: 'Trabajo profesional' },
  'collection.professionalWorkWhereArchitectureDeliverySystems': {
    en: 'Professional work where architecture, delivery systems, and technical leadership had to move together.',
    es: 'Trabajo profesional donde arquitectura, sistemas de entrega y liderazgo técnico avanzan juntos.'
  },
  'collection.project': { en: 'project', es: 'proyecto' },
  'collection.projectDestinations': { en: 'Project destinations', es: 'Destinos del proyecto' },
  'collection.projectDetails': { en: 'Project details', es: 'Detalles del proyecto' },
  'collection.projectNotes': { en: 'Project notes', es: 'Notas del proyecto' },
  'collection.projects': { en: 'projects', es: 'proyectos' },
  'collection.projectStories': { en: 'project stories', es: 'historias de proyectos' },
  'collection.projectStory': { en: 'project story', es: 'historia de proyecto' },
  'collection.published': { en: 'Published', es: 'Publicado' },
  'collection.rangeWithATrail': { en: 'Range, with a trail.', es: 'Variedad con trayectoria.' },
  'collection.readAcrossTopicsWithTheLatest': {
    en: 'Read across topics, with the latest writing first.',
    es: 'Explora distintos temas, con los artículos más recientes primero.'
  },
  'collection.readArticle': { en: 'Read article', es: 'Leer artículo' },
  'collection.readCaseStudy': { en: 'Read case study', es: 'Leer el caso de estudio' },
  'collection.reading': { en: 'Reading', es: 'Lectura' },
  'collection.readingNow': { en: 'Reading now', es: 'Leyendo ahora' },
  'collection.readingTracks': { en: 'Reading tracks', es: 'Recorridos de lectura' },
  'collection.readPost': { en: 'Read post', es: 'Leer artículo' },
  'collection.readTheCaseStudy': { en: 'Read the case study', es: 'Leer el caso de estudio' },
  'collection.readNamedCaseStudy': { en: 'Read the {project} case study', es: 'Lee el caso de estudio de {project}' },
  'collection.realPressure': { en: 'real pressure.', es: 'presión real.' },
  'collection.realWork': { en: 'real work.', es: 'trabajo real.' },
  'collection.recentNotesAndDiscoveries': {
    en: 'Recent notes and discoveries.',
    es: 'Notas y descubrimientos recientes.'
  },
  'collection.regular': { en: 'Regular', es: 'Habituales' },
  'collection.projectsBehindThisArticle': { en: 'Behind this article', es: 'Detrás de este artículo' },
  'collection.relatedWork': { en: 'Related work', es: 'Trabajo relacionado' },
  'collection.relatedWriting': { en: 'Related writing', es: 'Artículos relacionados' },
  'collection.reliableCompanionToolsThatHelpTeams': {
    en: 'Reliable companion tools that help teams ship, test, document, and maintain production systems.',
    es: 'Herramientas de confianza para entregar, probar, documentar y mantener sistemas en producción.'
  },
  'collection.repeatedFoundationsAcrossProductArchitectureDelivery': {
    en: 'Repeated foundations across product architecture, delivery workflows, and the portfolio surface.',
    es: 'Bases que se repiten en la arquitectura de producto, los flujos de entrega y el portafolio.'
  },
  'collection.returnToTopicSearch': { en: 'Return to topic search', es: 'Volver a buscar temas' },
  'collection.role': { en: 'Role', es: 'Rol' },
  'collection.role7': { en: 'role', es: 'rol' },
  'collection.roles': { en: 'roles', es: 'roles' },
  'collection.rolesTeamsAndSystemsShipped': {
    en: 'Roles, teams, and systems shipped.',
    es: 'Roles, equipos y sistemas entregados.'
  },
  'collection.search': { en: 'Search…', es: 'Buscar…' },
  'collection.searchTopics': { en: 'Search topics…', es: 'Buscar temas…' },
  'collection.seeTheRolesProductsAndDecisions': {
    en: 'See the roles, products, and decisions behind these tools.',
    es: 'Descubre los roles, productos y decisiones detrás de estas herramientas.'
  },
  'collection.selectedClientSystemsProductWorkOpen': {
    en: 'Selected client work, independent products, open-source tools, and community projects by Santiago Molina.',
    es: 'Una selección de trabajos para clientes, productos propios, herramientas de código abierto y proyectos comunitarios de Santiago Molina.'
  },
  'collection.selectedPortfolioSantiagoMolina': {
    en: 'Selected Portfolio — Santiago Molina',
    es: 'Portafolio seleccionado — Santiago Molina'
  },
  'collection.selective': { en: 'Selective', es: 'Específicas' },
  'collection.series': { en: 'Series', es: 'Series' },
  'collection.sharedFoundationsAndPersonalProducts': {
    en: 'Shared foundations and personal products.',
    es: 'Bases compartidas y productos personales.'
  },
  'collection.sharedFoundationsAndPracticalToolsFor': {
    en: 'Shared foundations and practical tools for building, checking, and shipping software.',
    es: 'Bases compartidas y herramientas prácticas para construir, revisar y entregar software.'
  },
  'collection.showingAll': { en: 'Showing all', es: 'Mostrando todos' },
  'collection.sideProjectsSantiagoMolina': {
    en: 'Side Projects — Santiago Molina',
    es: 'Proyectos personales — Santiago Molina'
  },
  'collection.softwareReadingGamingAndEverythingIn': {
    en: 'Software, reading, gaming, and everything in between. Browse the feed or follow a topic.',
    es: 'Software, lectura, videojuegos y todo lo que hay en medio. Explora los artículos o sigue un tema.'
  },
  'collection.sort': { en: 'Sort', es: 'Ordenar' },
  'collection.sortTopics': { en: 'Sort topics', es: 'Ordenar temas' },
  'collection.speakingAndCommunity': { en: 'Speaking & Community', es: 'Charlas y comunidad' },
  'collection.stack': { en: 'Stack', es: 'Tecnologías' },
  'collection.summary': { en: 'Summary', es: 'Resumen' },
  'collection.supportingToolsAcrossDeliveryTestingAnd': {
    en: 'Supporting tools across delivery, testing, and DX.',
    es: 'Herramientas de apoyo para entrega, pruebas y experiencia de desarrollo.'
  },
  'collection.systemsBuiltUnder': { en: 'Systems built under', es: 'Sistemas construidos bajo' },
  'collection.tableOfContents': { en: 'Table of contents', es: 'Tabla de contenido' },
  'collection.technologies': { en: 'Technologies', es: 'Tecnologías' },
  'collection.technologies7': { en: 'technologies', es: 'tecnologías' },
  'collection.technologiesAndCapabilities': { en: 'Technologies & capabilities', es: 'Tecnologías y capacidades' },
  'collection.technology': { en: 'technology', es: 'tecnología' },
  'collection.technologyEvidence': { en: 'Technology evidence', es: 'Evidencia de uso de tecnologías' },
  'collection.technologyOrCapability': { en: 'Technology or capability', es: 'Tecnología o capacidad' },
  'collection.theArchitectureTradeoffsAndOutcomesBehind': {
    en: 'The decisions behind my client work, the products I build, and the communities I help bring together.',
    es: 'Las decisiones detrás de mi trabajo con clientes, los productos que creo y las comunidades que ayudo a reunir.'
  },
  'collection.theDecisionsBehindTheseResults': {
    en: 'The decisions behind these results',
    es: 'Las decisiones detrás de estos resultados'
  },
  'collection.theToolsIMMostInterested': {
    en: 'The tools I’m most interested in reaching for.',
    es: 'Las herramientas que más me interesa usar.'
  },
  'collection.thingsIBuild': { en: 'Things I build,', es: 'Cosas que construyo,' },
  'collection.timeline': { en: 'Timeline', es: 'Trayectoria' },
  'collection.tool': { en: 'tool', es: 'herramienta' },
  'collection.toolsConnectedTo': { en: 'Tools, connected to', es: 'Herramientas conectadas con' },
  'collection.topic': { en: 'topic', es: 'tema' },
  'collection.topicArchive': { en: 'Topic archive', es: 'Archivo del tema' },
  'collection.topics': { en: 'Topics', es: 'Temas' },
  'collection.topics7': { en: 'topics', es: 'temas' },
  'collection.topicsSharedWithTheseRecommendations': {
    en: 'Topics shared with these recommendations',
    es: 'Temas compartidos con estas recomendaciones'
  },
  'collection.topicsToExplore': { en: 'Topics to explore', es: 'Temas para explorar' },
  'collection.topOfMind': { en: 'Top of mind', es: 'En primer plano' },
  'collection.tryABroaderTermOrClear': {
    en: 'Try a broader term or clear the search field.',
    es: 'Prueba un término más amplio o borra la búsqueda.'
  },
  'collection.tryThePlaygrounds': { en: 'Try the playgrounds', es: 'Probar los espacios interactivos' },
  'collection.tutorial': { en: 'Tutorial', es: 'Tutorial' },
  'collection.updated': { en: 'Updated', es: 'Actualizado' },
  'collection.usefulProductsBetterToolsRoomTo': {
    en: 'Useful products. Better tools. Room to explore. Choose what you want to discover.',
    es: 'Productos útiles. Mejores herramientas. Espacio para explorar. Elige qué quieres descubrir.'
  },
  'collection.usefulTools': { en: 'useful tools.', es: 'herramientas útiles.' },
  'topic.mostExplored': { en: '{topic} is the most explored topic.', es: '{topic} es el tema más explorado.' },
  'reading.duration': { en: '{minutes} min read', es: '{minutes} min de lectura' },
  'pagination.description': {
    en: '{description} Page {page} of {total}.',
    es: '{description} Página {page} de {total}.'
  },
  'project.personalCount': { en: '{count} personal projects', es: '{count} proyectos personales' },
  'topic.postsTitle': { en: '{topic} articles by Santiago Molina', es: '{topic}: artículos de Santiago Molina' },
  'topic.pageTitle': {
    en: '{topic} articles · Page {page} of {total}',
    es: '{topic}: artículos · Página {page} de {total}'
  },
  'project.storyCount': { en: '{count} project stories', es: '{count} historias de proyectos' },
  'technology.collection': { en: '{name} technologies', es: 'Tecnologías de {name}' },
  'technology.title': { en: '{technology} · Technology', es: '{technology} · Tecnología' },
  'collection.viewGithub': { en: 'View GitHub', es: 'Ver GitHub' },
  'collection.viewProductPreviews': { en: 'View product previews', es: 'Ver imágenes del producto' },
  'collection.viewWorkHistory': { en: 'View work history', es: 'Ver trayectoria laboral' },
  'collection.visitDoppelReleases': { en: 'Visit Doppel releases', es: 'Ver versiones de Doppel' },
  'collection.wordCount': { en: 'Word count', es: 'Cantidad de palabras' },
  'collection.words': { en: 'words', es: 'palabras' },
  'collection.workExperience': { en: 'Work experience', es: 'Experiencia laboral' },
  'collection.workNotes': { en: 'Work notes', es: 'Notas del trabajo' },
  'collection.workThatShipped': { en: 'Work that shipped.', es: 'Trabajo que llegó a producción.' },
  'collection.writing': { en: 'Writing', es: 'Artículos' },
  'collection.writingArchive': { en: 'Writing archive.', es: 'Archivo de artículos.' },
  'collection.writtenBy': { en: 'Written by', es: 'Escrito por' },
  'home.hero.emphasis': { en: 'tools', es: 'herramientas' },
  'nav.blog': sharedMessages['nav.blog'],
  'nav.home': sharedMessages['nav.home'],
  'nav.projects': sharedMessages['nav.projects'],
  'nav.work': sharedMessages['nav.work'],
  'shared.community': sharedMessages['shared.community'],
  'shared.current': sharedMessages['shared.current'],
  'shared.project': sharedMessages['shared.project'],
  'shared.share': sharedMessages['shared.share'],
  'topic.closeEyebrow': { en: 'Beyond this topic', es: 'Más allá de este tema' },
  'topic.closeDescription': {
    en: 'Follow another topic or return to the full writing archive.',
    es: 'Sigue otro tema o vuelve al archivo completo de artículos.'
  },
  'topic.readAllWriting': { en: 'Read all writing', es: 'Leer todos los artículos' },
  'topic.related': { en: 'Related topics', es: 'Temas relacionados' },
  'topic.all': { en: 'All {total} topics', es: 'Los {total} temas' },
  'topic.allSingular': { en: 'All {total} topic', es: 'El {total} tema' },
  'topic.latestWriting': { en: 'Latest writing', es: 'Artículos recientes' },
  'topic.earlierWriting': { en: 'Earlier writing', es: 'Artículos anteriores' },
  'topic.postRange': { en: 'Posts {start}–{end} of {total}', es: 'Artículos {start}–{end} de {total}' },
  'technology.coreRecurrence': { en: '4+ entries each', es: '4 o más entradas cada una' },
  'technology.regularRecurrence': { en: '2–3 entries each', es: '2–3 entradas cada una' },
  'technology.selectiveRecurrence': { en: '1 entry each', es: '1 entrada cada una' },
  'topic.indexDescription': {
    en: 'Find related writing on software, reading, gaming, and everyday discoveries.',
    es: 'Encuentra artículos relacionados sobre software, lectura, videojuegos y descubrimientos cotidianos.'
  },
  'topic.readingPath': { en: 'Prefer a connected reading path?', es: '¿Prefieres un recorrido de lectura?' },
  'topic.showingAll': { en: 'Showing all {count} topics.', es: 'Mostrando los {count} temas.' },
  'technology.professionalContext': { en: 'professional work', es: 'trabajo profesional' },
  'technology.independentContext': { en: 'independent projects', es: 'proyectos independientes' },
  'technology.communityContext': { en: 'community', es: 'comunidad' },
  'technology.across': { en: 'across', es: 'en' },
  'technology.in': { en: 'in', es: 'en' },
  'technology.description': {
    en: 'Projects and case studies where {technology} shaped the architecture, delivery workflow, or product experience.',
    es: 'Proyectos y casos de estudio donde {technology} dio forma a la arquitectura, el flujo de entrega o la experiencia de producto.'
  },
  'project.browse': { en: 'Browse', es: 'Explorar' },
  'reading.chapterOverview': { en: 'Chapter overview: {title}', es: 'Resumen del capítulo: {title}' },
  'reading.chapterPosition': { en: '{current} of {total}', es: '{current} de {total}' },
  'reading.sectionCountOne': { en: '{count} section', es: '{count} sección' },
  'reading.sectionCount': { en: '{count} sections', es: '{count} secciones' },
  'reading.namedOverview': { en: '{name} overview', es: 'Resumen de {name}' },
  'technology.listedOnce': { en: 'Listed in {count} entry', es: 'Presente en {count} entrada' },
  'technology.listedMany': { en: 'Listed in {count} entries', es: 'Presente en {count} entradas' },
  'series.position': { en: 'Post {position} of {total}', es: 'Artículo {position} de {total}' },
  'series.from': { en: 'From the series', es: 'De la serie' },
  'series.followThread': { en: 'Follow the thread.', es: 'Sigue el hilo.' },
  'series.shelfHeading': { en: 'Follow a series.', es: 'Sigue una serie.' },
  'series.shelfDescription': {
    en: 'Start with article 1, or explore the complete reading path.',
    es: 'Empieza por el artículo 1 o explora el recorrido completo de lectura.'
  },
  'series.allSeries': { en: 'All series', es: 'Todas las series' },
  'series.connectedArticle': { en: '{count} connected article', es: '{count} artículo conectado' },
  'series.connectedArticles': { en: '{count} connected articles', es: '{count} artículos conectados' },
  'series.startFirstArticle': { en: 'Start with article 1', es: 'Empieza por el artículo 1' },
  'series.readingEstimate': {
    en: 'About {minutes} min across the series',
    es: 'Unos {minutes} min para toda la serie'
  },
  'series.readerAudience': { en: 'Who it’s for', es: 'Para quién es' },
  'series.readerPerspective': { en: 'The perspective', es: 'La perspectiva' },
  'series.singleChapter': { en: 'View the chapter', es: 'Ver el capítulo' },
  'series.readingOrderHeading': { en: 'Articles in reading order.', es: 'Artículos en orden de lectura.' },
  'series.readingOrderDescription': {
    en: 'Follow the series from foundations to deeper implementation.',
    es: 'Recorre la serie desde los fundamentos hasta la implementación en profundidad.'
  },
  'series.chapterCountOne': { en: '{count} article', es: '{count} artículo' },
  'series.chapterCountMany': { en: '{count} articles', es: '{count} artículos' },
  'series.bridgeHeading': { en: 'Find your next read.', es: 'Encuentra tu próxima lectura.' },
  'series.indexBridgeDescription': {
    en: 'Choose a standalone read, or find writing around a topic.',
    es: 'Elige un artículo independiente o encuentra lecturas sobre un tema.'
  },
  'series.indexBridgeBlogDescription': {
    en: 'Guides, tutorials, and field notes',
    es: 'Guías, tutoriales y notas de campo'
  },
  'series.indexBridgeTopics': { en: 'Explore topics', es: 'Explora los temas' },
  'series.indexBridgeTopicsDescription': { en: 'Follow a particular interest', es: 'Explora algo que te interese' },
  'series.bridgeDescription': {
    en: 'A connected series or a guide for what you’re working on.',
    es: 'Una serie de artículos conectados o una guía para lo que estás creando.'
  },
  'series.bridgeSeries': { en: 'Explore all series', es: 'Explora todas las series' },
  'series.bridgeSeriesDescription': {
    en: 'Follow a topic from foundations to practice',
    es: 'Recorre un tema desde los fundamentos hasta la práctica'
  },
  'series.bridgeBlog': { en: 'Browse the Blog', es: 'Explora el Blog' },
  'series.bridgeBlogDescription': {
    en: 'Find a guide, tutorial, or field note',
    es: 'Encuentra una guía, un tutorial o una nota de campo'
  },
  'series.moreWriting': { en: 'More writing', es: 'Más lecturas' },
  'series.indexDescription': {
    en: 'Connected articles on building applications, improving tooling, and working well as an engineering team.',
    es: 'Artículos conectados sobre cómo crear aplicaciones, mejorar las herramientas y trabajar bien en equipo.'
  },
  'series.indexMetaDescription': {
    en: "Grouped reading tracks for Santiago Molina's writing on architecture, tooling, testing, and delivery systems.",
    es: 'Rutas de lectura que agrupan los artículos de Santiago Molina sobre arquitectura, herramientas, pruebas y entrega de software.'
  },
  'series.activeSingular': { en: 'Active reading track', es: 'Serie activa' },
  'series.articleToExplore': { en: 'Article to explore', es: 'Artículo para explorar' },
  'series.articlesToExplore': { en: 'Articles to explore', es: 'Artículos para explorar' },
  'series.chooseSeries': { en: 'Choose a series', es: 'Elige una serie' },
  'series.readingGuidance': {
    en: 'Start with the first article and follow the ideas at your own pace.',
    es: 'Empieza por el primer artículo y sigue las ideas a tu ritmo.'
  },
  'series.chapters': { en: 'Chapters in {title}', es: 'Capítulos de {title}' },
  'series.allChapters': { en: 'All {total} chapters', es: 'Los {total} capítulos' },
  'technology.singleEntryContext': { en: 'this entry', es: 'esta entrada' },
  'technology.multipleEntryContext': { en: 'these {count} entries', es: 'estas {count} entradas' },
  'technology.usedAlongside': { en: 'Used alongside {technology}', es: 'Se usa junto a {technology}' },
  'technology.sharedWith': {
    en: 'Technologies shared with {technology}',
    es: 'Tecnologías compartidas con {technology}'
  },
  'technology.sharedEntry': { en: '{count} shared entry', es: '{count} entrada compartida' },
  'technology.sharedEntries': { en: '{count} shared entries', es: '{count} entradas compartidas' },
  'project.readStory': { en: 'Read {label}', es: 'Leer {label}' },
  'technology.connectedDescription': {
    en: 'Other technologies listed in {entries}.',
    es: 'Otras tecnologías presentes en {entries}.'
  },
  'technology.connectedPageDescription': {
    en: 'Other technologies listed in {entries} on this page.',
    es: 'Otras tecnologías presentes en {entries} de esta página.'
  },
  'technology.snapshotOneOne': {
    en: '{count} selected technology from {projects} personal project. Each count shows how many of those projects use the tool.',
    es: '{count} tecnologías seleccionadas de {projects} proyectos personales. Cada cantidad indica cuántos de esos proyectos usan la herramienta.'
  },
  'technology.snapshotOneMany': {
    en: '{count} selected technology from {projects} personal projects. Each count shows how many of those projects use the tool.',
    es: '{count} tecnologías seleccionadas de {projects} proyectos personales. Cada cantidad indica cuántos de esos proyectos usan la herramienta.'
  },
  'technology.snapshotManyOne': {
    en: '{count} selected technologies from {projects} personal project. Each count shows how many of those projects use the tool.',
    es: '{count} tecnologías seleccionadas de {projects} proyectos personales. Cada cantidad indica cuántos de esos proyectos usan la herramienta.'
  },
  'technology.snapshotManyMany': {
    en: '{count} selected technologies from {projects} personal projects. Each count shows how many of those projects use the tool.',
    es: '{count} tecnologías seleccionadas de {projects} proyectos personales. Cada cantidad indica cuántos de esos proyectos usan la herramienta.'
  }
} as const satisfies MessageCatalog
