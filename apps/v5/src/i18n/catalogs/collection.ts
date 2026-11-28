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
  'role.seniorFullStackEngineer': { en: 'Senior Full Stack Engineer', es: 'Ingeniero sénior full stack' },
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
  'collection.archiveMatch': { en: 'Archive match:', es: 'Coincidencia del archivo:' },
  'collection.aReadingTrack': { en: 'A reading track.', es: 'Un recorrido de lectura.' },
  'collection.article': { en: 'Article', es: 'Artículo' },
  'collection.article7': { en: 'article', es: 'artículo' },
  'collection.articles': { en: 'articles', es: 'artículos' },
  'collection.articlesCollectedIntoThisReadingTrack': {
    en: 'Articles collected into this reading track.',
    es: 'Artículos reunidos en este recorrido de lectura.'
  },
  'topic.description': {
    en: 'Articles, guides, and personal notes about {topic}.',
    es: 'Artículos, guías y notas personales sobre {topic}.'
  },
  'collection.articlesInThisSeries': { en: 'Articles in this series.', es: 'Artículos de esta serie.' },
  'collection.atTheLatestChapter': { en: 'At the latest chapter.', es: 'Estás en el capítulo más reciente.' },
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
  'collection.browseAllTopics': { en: 'Browse all topics', es: 'Ver todos los temas' },
  'collection.browseAll': { en: 'Browse all {collection}', es: 'Explorar todos los {collection}' },
  'collection.browseAllWriting': { en: 'Browse all writing', es: 'Ver todos los artículos' },
  'collection.browseByTopic': { en: 'Browse by topic', es: 'Explorar por tema' },
  'collection.browseByTopic7': { en: 'Browse by topic.', es: 'Explora por tema.' },
  'topic.earlierPosts': {
    en: 'Browse earlier posts about {topic}.',
    es: 'Explora artículos anteriores sobre {topic}.'
  },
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
  'collection.browseSeries': { en: 'Browse series', es: 'Explorar series' },
  'collection.browseTechnologyGroups': { en: 'Browse technology groups', es: 'Explorar grupos de tecnologías' },
  'collection.browseTheArchiveByRecurringTopics': {
    en: 'Browse the archive by recurring topics so related posts are easier to find without hunting through the full feed.',
    es: 'Explora los temas del archivo para encontrar artículos relacionados sin recorrer toda la lista.'
  },
  'collection.browseTopics': { en: 'Browse topics', es: 'Explorar temas' },
  'collection.browseWork': { en: 'Browse work', es: 'Explorar experiencia' },
  'collection.builtForThe': { en: 'Built for the', es: 'Hecho por' },
  'collection.builtToHoldUp': { en: 'Built to hold up.', es: 'Hecho para durar.' },
  'collection.byCount': { en: 'By count', es: 'Por cantidad' },
  'collection.cadence': { en: 'Cadence', es: 'Ritmo' },
  'collection.capabilitiesAndTechnologies': { en: 'Capabilities & Technologies', es: 'Capacidades y tecnologías' },
  'collection.capabilitiesIndex': { en: 'Capabilities index', es: 'Índice de capacidades' },
  'collection.careerNotes': { en: 'Career notes', es: 'Notas de trayectoria' },
  'collection.caseStudies': { en: 'case studies', es: 'casos de estudio' },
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
  'collection.chooseHowToRead': { en: 'Choose how to read', es: 'Elige cómo leer' },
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
  'collection.communityNotes': { en: 'Community notes', es: 'Notas de comunidad' },
  'collection.communityStory': { en: 'Community story', es: 'Historia de comunidad' },
  'collection.communityWork': { en: 'Community work', es: 'Trabajo comunitario' },
  'collection.completed': { en: 'Completed', es: 'Finalizado' },
  'collection.completedExperiment': { en: 'Completed experiment', es: 'Experimento finalizado' },
  'collection.completedProject': { en: 'Completed project', es: 'Proyecto finalizado' },
  'collection.completedWork': { en: 'Completed work', es: 'Trabajo finalizado' },
  'collection.connectedIdeas': { en: 'Connected ideas', es: 'Ideas conectadas' },
  'collection.connectedPosts': { en: 'Connected posts', es: 'Artículos conectados' },
  'collection.connectedTechnologies': { en: 'Connected technologies', es: 'Tecnologías conectadas' },
  'collection.connectedThrough': { en: 'Connected through', es: 'Conectados por' },
  'collection.contextSpecificPlatformsApisAndProduct': {
    en: 'Context-specific platforms, APIs, and product capabilities used when the problem calls for them.',
    es: 'Plataformas, APIs y capacidades de producto que uso cuando el problema lo requiere.'
  },
  'collection.continueTheSeries': { en: 'Continue the series', es: 'Continuar la serie' },
  'collection.core': { en: 'Core', es: 'Principales' },
  'collection.coreTechnologies': { en: 'Core technologies', es: 'Tecnologías principales' },
  'collection.countsReflectPortfolioEntries': {
    en: 'Counts reflect portfolio entries',
    es: 'Las cantidades reflejan entradas del portafolio'
  },
  'collection.currentSeriesOnTheSite': { en: 'Current series on the site.', es: 'Series actuales del sitio.' },
  'collection.decisionsExperimentsAndLessons': {
    en: 'Decisions, experiments, and lessons.',
    es: 'Decisiones, experimentos y aprendizajes.'
  },
  'collection.deepDive': { en: 'Deep Dive', es: 'Análisis a fondo' },
  'collection.developerExperience': { en: 'Developer experience', es: 'Experiencia de desarrollo' },
  'collection.developerTools': { en: 'Developer tools', es: 'Herramientas de desarrollo' },
  'collection.distinctRecurringTopicsAcrossTheCurrent': {
    en: 'Distinct recurring topics across the current writing archive.',
    es: 'Temas recurrentes del archivo actual de artículos.'
  },
  'collection.distinctTopicsAcrossTheFullWriting': {
    en: 'Distinct topics across the full writing archive.',
    es: 'Temas distintos en todo el archivo de artículos.'
  },
  'collection.downloadApp': { en: 'Download app', es: 'Descargar aplicación' },
  'collection.draft': { en: 'Draft', es: 'Borrador' },
  'collection.duration': { en: 'Duration', es: 'Duración' },
  'collection.eachSeriesIsASelfContained': {
    en: 'Each series is a self-contained reading track — start at post one, follow the thread, finish with a complete mental model.',
    es: 'Cada serie es un recorrido de lectura: empieza por el primer artículo, sigue el hilo y termina con una visión completa.'
  },
  'collection.eachTopicOpensAFilteredArchive': {
    en: 'Each topic opens a filtered archive page with the related posts.',
    es: 'Cada tema abre una página del archivo con sus artículos relacionados.'
  },
  'collection.earlyProjectsWhereITestAn': {
    en: 'Early projects where I test an idea and refine its direction in public.',
    es: 'Proyectos iniciales donde pruebo una idea y ajusto su dirección en público.'
  },
  'collection.engineer': { en: 'Engineer', es: 'Ingeniero' },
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
  'collection.exploreSeries': { en: 'Explore series', es: 'Explorar series' },
  'collection.exploreTheArchivedWebsite': { en: 'Explore the archived website', es: 'Explora el sitio web archivado' },
  'collection.exploreTheDeveloperExperienceGuide': {
    en: 'Explore the developer experience guide',
    es: 'Explorar la guía de experiencia de desarrollo'
  },
  'collection.exploreTheEvidence': { en: 'Explore the evidence', es: 'Explorar la evidencia' },
  'collection.exploreTheFullTechnologyIndex': {
    en: 'Explore the full technology index',
    es: 'Explorar todo el índice de tecnologías'
  },
  'collection.exploreTheSeries': { en: 'Explore the series', es: 'Explorar la serie' },
  'collection.exploreTheSeriesOverview': { en: 'Explore the series overview.', es: 'Explora el resumen de la serie.' },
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
  'collection.filteredArchive': { en: 'Filtered archive', es: 'Archivo filtrado' },
  'collection.filterPosts': { en: 'Filter posts', es: 'Filtrar artículos' },
  'collection.findASubjectThatFitsWhat': {
    en: 'Find a subject that fits what you want to read next.',
    es: 'Encuentra un tema sobre lo que quieres leer ahora.'
  },
  'collection.findATechnology': { en: 'Find a technology', es: 'Buscar una tecnología' },
  'collection.findATopic': { en: 'Find a topic', es: 'Buscar un tema' },
  'collection.findRelatedWritingFast': { en: 'Find related writing fast.', es: 'Encuentra artículos relacionados.' },
  'collection.focus': { en: 'Focus', es: 'Enfoque' },
  'collection.focusAreas': { en: 'Focus areas', es: 'Áreas de enfoque' },
  'series.exploreFocusTopics': { en: 'Explore these topics across the Blog.', es: 'Explora estos temas en el Blog.' },
  'collection.followASeries': { en: 'Follow a series', es: 'Seguir una serie' },
  'collection.followItIntoTheWork': { en: 'Follow it into the work.', es: 'Descubre cómo las uso.' },
  'collection.followRelatedPosts': { en: 'Follow related posts', es: 'Seguir artículos relacionados' },
  'collection.followRelatedPostsInOrder': {
    en: 'Follow related posts in order.',
    es: 'Lee los artículos relacionados en orden.'
  },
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
  'collection.goDeeperWithConnectedPostsOn': {
    en: 'Go deeper with connected posts on engineering principles, delivery systems, and developer tools.',
    es: 'Profundiza con artículos conectados sobre principios de ingeniería, sistemas de entrega y herramientas de desarrollo.'
  },
  'collection.goToSeriesOverview': { en: 'Go to series overview', es: 'Ver la serie completa' },
  'collection.groupedReadingPathsFollowATopic': {
    en: 'Grouped reading paths — follow a topic from start to finish without hunting the archive.',
    es: 'Recorridos de lectura: sigue un tema de principio a fin sin buscar por todo el archivo.'
  },
  'collection.guide': { en: 'Guide', es: 'Guía' },
  'collection.handsOnBuilder': { en: 'Hands-on builder', es: 'Constructor práctico' },
  'collection.howOftenTheMostUsedTopic': {
    en: 'How often the most-used topic currently appears in the archive.',
    es: 'Frecuencia con la que aparece el tema más usado del archivo.'
  },
  'collection.ideasTurnedInto': { en: 'Ideas turned into', es: 'Ideas convertidas en' },
  'collection.includesProfessionalWorkIndependentProjectsAnd': {
    en: 'Includes professional work, independent projects, and community.',
    es: 'Incluye trabajo profesional, proyectos independientes y comunidad.'
  },
  'collection.independentAppsDeveloperToolsAndExperiments': {
    en: 'Independent apps, developer tools, and experiments — explore the projects I build beyond client work by what they help people do.',
    es: 'Aplicaciones independientes, herramientas de desarrollo y experimentos: explora mis proyectos según lo que ayudan a hacer.'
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
  'collection.inSeries': { en: 'in series', es: 'en la serie' },
  'collection.insideTheWork': { en: 'Inside the work.', es: 'Dentro del trabajo.' },
  'collection.inThisSeries': { en: 'In this series', es: 'En esta serie' },
  'collection.keepExploring': { en: 'Keep exploring', es: 'Sigue explorando' },
  'collection.keepReadingInTheSameThread': {
    en: 'Keep reading in the same thread.',
    es: 'Sigue leyendo sobre el mismo tema.'
  },
  'collection.latest': { en: 'Latest', es: 'Lo más reciente' },
  'collection.latestBlogPosts': { en: 'Latest blog posts', es: 'Artículos recientes del blog' },
  'collection.latestFirst': { en: 'Latest first', es: 'Más recientes primero' },
  'collection.latestPost': { en: 'Latest post', es: 'Artículo más reciente' },
  'collection.latestPublishedChapter': { en: 'Latest published chapter', es: 'Capítulo publicado más reciente' },
  'collection.loveOfIt': { en: 'love of it.', es: 'el gusto de crear.' },
  'collection.matchesFor': { en: 'Matches for', es: 'Coincidencias para' },
  'collection.matchingTechnologies': { en: 'Matching technologies', es: 'Tecnologías coincidentes' },
  'collection.meetupsWorkshopsAndMentorshipThatHelp': {
    en: 'Meetups, workshops, and mentorship that help engineers learn and connect.',
    es: 'Encuentros, talleres y acompañamiento para aprender y conectar entre profesionales de ingeniería.'
  },
  'collection.metrics': { en: 'Metrics', es: 'Métricas' },
  'collection.moreCommunityWork': { en: 'More community work.', es: 'Más trabajo comunitario.' },
  'collection.moreExperimentsInASimilarLane': {
    en: 'More experiments in a similar lane.',
    es: 'Más experimentos relacionados.'
  },
  'collection.moreNotesAndDiscoveriesOrderedNewest': {
    en: 'More notes and discoveries, ordered newest first.',
    es: 'Más notas y descubrimientos, de lo más reciente a lo más antiguo.'
  },
  'collection.moreProjectsInASimilarLane': {
    en: 'More projects in a similar lane.',
    es: 'Más proyectos relacionados.'
  },
  'collection.moreTechnologies': { en: 'More technologies', es: 'Más tecnologías' },
  'collection.moreWorkInASimilarLane': { en: 'More work in a similar lane.', es: 'Más trabajo relacionado.' },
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
  'collection.ongoingReadingTracksWithAtLeast': {
    en: 'Ongoing reading tracks with at least one published post.',
    es: 'Recorridos activos con al menos un artículo publicado.'
  },
  'collection.onThisPage': { en: 'On this page', es: 'En esta página' },
  'collection.onThisPage7': { en: ' on this page', es: ' en esta página' },
  'collection.openApp': { en: 'Open app', es: 'Abrir aplicación' },
  'collection.openRepository': { en: 'Open repository', es: 'Abrir repositorio' },
  'collection.openSourceAndSelfDirectedWork': {
    en: 'Open-source and self-directed work where curiosity becomes something other people can use.',
    es: 'Proyectos propios y de código abierto donde la curiosidad se convierte en algo útil para otras personas.'
  },
  'collection.opinion': { en: 'Opinion', es: 'Opinión' },
  'collection.outcome': { en: 'Outcome', es: 'Resultado' },
  'collection.page': { en: 'Page', es: 'Página' },
  'collection.pageEndNavigation': { en: 'Page-end navigation', es: 'Navegación al final de la página' },
  'pagination.page': { en: 'Page {page}', es: 'Página {page}' },
  'pagination.pageHeading': { en: 'Page {page}.', es: 'Página {page}.' },
  'pagination.position': { en: 'Page {page} of {total}', es: 'Página {page} de {total}' },
  'collection.paginationForThisTopicArchive': {
    en: 'Pagination for this topic archive.',
    es: 'Páginas del archivo de este tema.'
  },
  'collection.part': { en: 'Part', es: 'Parte' },
  'collection.pastCommunityWork': { en: 'Past community work', es: 'Trabajo comunitario anterior' },
  'collection.personal': { en: 'Personal', es: 'Personal' },
  'collection.personalBlogSantiagoMolina': {
    en: 'Personal Blog — Santiago Molina',
    es: 'Blog personal — Santiago Molina'
  },
  'collection.personalProject': { en: 'Personal project', es: 'Proyecto personal' },
  'collection.plannedSeries': { en: 'Planned series', es: 'Series previstas' },
  'collection.portfolio': { en: 'Portfolio', es: 'Portafolio' },
  'collection.post': { en: 'post', es: 'artículo' },
  'collection.posts': { en: 'Posts', es: 'Artículos' },
  'collection.posts7': { en: 'posts', es: 'artículos' },
  'topic.postsHeading': { en: 'Posts about {topic}', es: 'Artículos sobre {topic}' },
  'collection.postsConnectedByThisTopicIn': {
    en: 'Posts connected by this topic in the archive.',
    es: 'Artículos del archivo conectados por este tema.'
  },
  'collection.postsGrouped': { en: 'Posts grouped', es: 'Artículos agrupados' },
  'collection.postsInTheArchive': { en: 'Posts in the archive', es: 'Artículos en el archivo' },
  'collection.postsThatBelongToASeries': {
    en: 'Posts that belong to a series rather than standing alone in the archive.',
    es: 'Artículos que forman parte de una serie dentro del archivo.'
  },
  'collection.practicalSequence': { en: 'Practical sequence', es: 'Secuencia práctica' },
  'collection.present': { en: 'Present', es: 'Actualidad' },
  'collection.previous': { en: 'Previous', es: 'Anterior' },
  'collection.previousInSeries': { en: 'Previous in series', es: 'Anterior en la serie' },
  'collection.previousPage': { en: 'Previous page', es: 'Página anterior' },
  'collection.problem': { en: 'Problem', es: 'Problema' },
  'collection.problemDecisionsOutcome': {
    en: 'Problem → decisions → outcome',
    es: 'Problema → decisiones → resultado'
  },
  'collection.productNotes': { en: 'Product notes', es: 'Notas del producto' },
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
  'collection.projectOutcomes': { en: 'Project outcomes', es: 'Resultados del proyecto' },
  'collection.projects': { en: 'projects', es: 'proyectos' },
  'collection.projectStories': { en: 'project stories', es: 'historias de proyectos' },
  'collection.projectStory': { en: 'project story', es: 'historia de proyecto' },
  'collection.published': { en: 'Published', es: 'Publicado' },
  'collection.publishedPostsThatCanBeReached': {
    en: 'Published posts that can be reached through these topic pages.',
    es: 'Artículos publicados que puedes encontrar a través de estos temas.'
  },
  'collection.publishedReadingTracksIncludingActiveAnd': {
    en: 'Published reading tracks, including active and archived series.',
    es: 'Recorridos publicados, incluidas las series activas y archivadas.'
  },
  'collection.publishingRhythmForThisSeries': {
    en: 'Publishing rhythm for this series.',
    es: 'Ritmo de publicación de esta serie.'
  },
  'collection.rangeWithATrail': { en: 'Range, with a trail.', es: 'Variedad con trayectoria.' },
  'collection.readAcrossTopicsWithTheLatest': {
    en: 'Read across topics, with the latest writing first.',
    es: 'Explora distintos temas, con los artículos más recientes primero.'
  },
  'collection.readArticle': { en: 'Read article', es: 'Leer artículo' },
  'collection.readCaseStudy': { en: 'Read case study', es: 'Leer el caso de estudio' },
  'collection.readFirstPost': { en: 'Read first post', es: 'Leer el primer artículo' },
  'collection.reading': { en: 'Reading', es: 'Lectura' },
  'collection.readingNow': { en: 'Reading now', es: 'Leyendo ahora' },
  'collection.readingTracks': { en: 'Reading tracks', es: 'Recorridos de lectura' },
  'collection.readLatestPost': { en: 'Read latest post', es: 'Leer el artículo más reciente' },
  'collection.readPost': { en: 'Read post', es: 'Leer artículo' },
  'collection.readTheArticle': { en: 'Read the article', es: 'Leer el artículo' },
  'collection.readTheCaseStudy': { en: 'Read the case study', es: 'Leer el caso de estudio' },
  'collection.readTheseInOrderIfYou': {
    en: 'Read these in order if you want the clearest progression from foundations to deeper implementation decisions.',
    es: 'Léelos en orden para avanzar desde los fundamentos hasta las decisiones de implementación.'
  },
  'collection.readNamedCaseStudy': { en: 'Read the {project} case study', es: 'Lee el caso de estudio de {project}' },
  'collection.realPressure': { en: 'real pressure.', es: 'presión real.' },
  'collection.realWork': { en: 'real work.', es: 'trabajo real.' },
  'collection.recentNotesAndDiscoveries': {
    en: 'Recent notes and discoveries.',
    es: 'Notas y descubrimientos recientes.'
  },
  'collection.recurringThemesAcrossTheArchive': {
    en: 'Recurring themes across the archive.',
    es: 'Temas recurrentes en el archivo.'
  },
  'collection.recurringThemesShapingTheArticlesIn': {
    en: 'Recurring themes shaping the articles in this track.',
    es: 'Temas recurrentes que conectan los artículos de este recorrido.'
  },
  'collection.regular': { en: 'Regular', es: 'Habituales' },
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
  'collection.revisitAnEarlierChapterOrExplore': {
    en: 'Revisit an earlier chapter, or explore the series overview.',
    es: 'Vuelve a un capítulo anterior o explora el resumen de la serie.'
  },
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
    en: 'Selected client systems, product work, open-source tools, and technical experiments by Santiago Molina.',
    es: 'Sistemas para clientes, productos, herramientas de código abierto y experimentos técnicos de Santiago Molina.'
  },
  'collection.selectedOutcome': { en: 'Selected outcome', es: 'Resultado destacado' },
  'collection.selectedPortfolio': { en: 'Selected portfolio', es: 'Portafolio seleccionado' },
  'collection.selectedPortfolioSantiagoMolina': {
    en: 'Selected Portfolio — Santiago Molina',
    es: 'Portafolio seleccionado — Santiago Molina'
  },
  'collection.selectedWorkConnectedBySharedTechnologies': {
    en: 'Selected work connected by shared technologies and ideas.',
    es: 'Trabajo seleccionado conectado por tecnologías e ideas compartidas.'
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
  'collection.startToFinish': { en: 'Start to finish', es: 'De principio a fin' },
  'collection.startWithTheLatestPostThen': {
    en: 'Start with the latest post, then browse the rest.',
    es: 'Empieza por el artículo más reciente y explora el resto.'
  },
  'collection.startWithWhatYouWantTo': {
    en: 'Start with what you want to explore: tools for building software, apps for everyday life, or an idea taking shape.',
    es: 'Elige qué explorar: herramientas para crear software, aplicaciones cotidianas o ideas que toman forma.'
  },
  'collection.supportingToolsAcrossDeliveryTestingAnd': {
    en: 'Supporting tools across delivery, testing, and DX.',
    es: 'Herramientas de apoyo para entrega, pruebas y experiencia de desarrollo.'
  },
  'collection.systemsBuiltUnder': { en: 'Systems built under', es: 'Sistemas construidos bajo' },
  'collection.tableOfContents': { en: 'Table of contents', es: 'Tabla de contenido' },
  'collection.technologies': { en: 'Technologies', es: 'Tecnologías' },
  'collection.technologies7': { en: 'technologies', es: 'tecnologías' },
  'collection.technologiesAndCapabilities': { en: 'Technologies & capabilities', es: 'Tecnologías y capacidades' },
  'collection.technologiesUsed': { en: 'technologies used', es: 'tecnologías utilizadas' },
  'collection.technology': { en: 'technology', es: 'tecnología' },
  'collection.technologyEvidence': { en: 'Technology evidence', es: 'Evidencia de uso de tecnologías' },
  'collection.technologyOrCapability': { en: 'Technology or capability', es: 'Tecnología o capacidad' },
  'collection.theArchitectureTradeoffsAndOutcomesBehind': {
    en: 'The architecture, tradeoffs, and outcomes behind client systems and independent products. Choose where to start.',
    es: 'La arquitectura, las decisiones y los resultados detrás de sistemas para clientes y productos independientes. Elige por dónde empezar.'
  },
  'collection.theDecisionsBehindTheseResults': {
    en: 'The decisions behind these results',
    es: 'Las decisiones detrás de estos resultados'
  },
  'collection.thePersonalBlog': { en: 'The personal blog', es: 'El blog personal' },
  'collection.theToolsIMMostInterested': {
    en: 'The tools I’m most interested in reaching for.',
    es: 'Las herramientas que más me interesa usar.'
  },
  'collection.theWorkBehindTheLogos': { en: 'The work behind the logos.', es: 'El trabajo detrás de los logos.' },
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
  'collection.topTopic': { en: 'Top topic', es: 'Tema principal' },
  'collection.totalTopics': { en: 'Total topics', es: 'Total de temas' },
  'collection.tryABroaderTermOrClear': {
    en: 'Try a broader term or clear the search field.',
    es: 'Prueba un término más amplio o borra la búsqueda.'
  },
  'collection.tryApp': { en: 'Try app', es: 'Probar aplicación' },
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
  'topic.postsTitle': { en: '{topic} posts', es: 'Artículos sobre {topic}' },
  'topic.pageTitle': {
    en: '{topic} posts · Page {page} of {total}',
    es: 'Artículos sobre {topic} · Página {page} de {total}'
  },
  'project.storyCount': { en: '{count} project stories', es: '{count} historias de proyectos' },
  'technology.collection': { en: '{name} technologies', es: 'Tecnologías de {name}' },
  'technology.title': { en: '{technology} · Technology', es: '{technology} · Tecnología' },
  'collection.viewApp': { en: 'View app', es: 'Ver aplicación' },
  'collection.viewGithub': { en: 'View GitHub', es: 'Ver GitHub' },
  'collection.viewProductPreviews': { en: 'View product previews', es: 'Ver imágenes del producto' },
  'collection.viewProject': { en: 'View project', es: 'Ver proyecto' },
  'collection.viewWebsite': { en: 'View website', es: 'Ver sitio web' },
  'collection.viewWorkHistory': { en: 'View work history', es: 'Ver trayectoria laboral' },
  'collection.visitWebsite': { en: 'Visit website', es: 'Visitar sitio web' },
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
  'topic.introduction': {
    en: 'Explore articles, guides, and personal notes on this topic.',
    es: 'Explora artículos, guías y notas personales sobre este tema.'
  },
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
  'project.caseStudyAction': { en: 'Read case study: {title}', es: 'Leer el caso de estudio: {title}' },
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
  'series.beginFirstArticle': { en: 'Begin with article 1', es: 'Empieza por el artículo 1' },
  'series.startReading': { en: 'Start reading', es: 'Empieza a leer' },
  'series.startFirstArticle': { en: 'Start with article 1', es: 'Empieza por el artículo 1' },
  'series.exploreArticle': { en: 'Explore the article', es: 'Explora el artículo' },
  'series.exploreArticles': { en: 'Explore the {count} articles', es: 'Explora los {count} artículos' },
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
  'series.activeSingular': { en: 'Active reading track', es: 'Serie activa' },
  'series.articleToExplore': { en: 'Article to explore', es: 'Artículo para explorar' },
  'series.articlesToExplore': { en: 'Articles to explore', es: 'Artículos para explorar' },
  'series.chooseSeries': { en: 'Choose a series', es: 'Elige una serie' },
  'series.readingGuidance': {
    en: 'Start with the first article and follow the ideas at your own pace.',
    es: 'Empieza por el primer artículo y sigue las ideas a tu ritmo.'
  },
  'series.continueReading': { en: 'Continue reading {title}', es: 'Continúa leyendo {title}' },
  'series.chapters': { en: 'Chapters in {title}', es: 'Capítulos de {title}' },
  'series.allChapters': { en: 'All {total} chapters', es: 'Los {total} capítulos' },
  'series.allChapter': { en: 'All {total} chapter', es: 'Los {total} capítulos' },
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
