import type { MessageCatalog } from '../messages.ts'

/** Stable IDs; edit English wording without changing its key. */
export const sharedMessages = {
  'language.spanishInterface': { en: 'Site interface in Spanish', es: 'Interfaz en español' },
  'language.englishInterface': { en: 'Site interface in English', es: 'Interfaz en inglés' },
  'newsletter.emailRequired': {
    en: 'Enter your email address to continue.',
    es: 'Ingresa tu correo electrónico para continuar.'
  },
  'newsletter.emailInvalid': {
    en: 'Use an email address like name@example.com.',
    es: 'Usa un correo electrónico como nombre@ejemplo.com.'
  },
  'newsletter.opensButtondown': { en: 'Opens Buttondown in a new tab.', es: 'Abre Buttondown en una nueva pestaña.' },
  'newsletter.continueOnButtondown': {
    en: 'Continue on Buttondown in the new tab to finish signing up.',
    es: 'Continúa en Buttondown en la nueva pestaña para completar tu suscripción.'
  },
  'newsletter.rssFeed': { en: 'RSS feed', es: 'Feed RSS' },
  'newsletter.copyFeed': { en: 'Copy feed', es: 'Copiar feed' },
  'newsletter.feedCopied': { en: 'Copied! RSS feed address copied', es: '¡Copiado! Dirección del feed RSS copiada' },
  'newsletter.selectFeedAddress': {
    en: 'Select and copy the feed address.',
    es: 'Selecciona y copia la dirección del feed.'
  },
  'publication.original': { en: 'Original publication', es: 'Publicación original' },
  'publication.platform': { en: 'On {platform}', es: 'En {platform}' },
  'publication.readOriginal': { en: 'Read original', es: 'Leer original' },
  'nav.speakingCommunity': { en: 'Speaking & Community', es: 'Charlas y comunidad' },
  'nav.about': { en: 'About', es: 'Sobre mí' },
  'nav.blog': { en: 'Blog', es: 'Blog' },
  'nav.home': { en: 'Home', es: 'Inicio' },
  'nav.projects': { en: 'Projects', es: 'Proyectos' },
  'nav.resume': { en: 'Resume', es: 'Currículum' },
  'nav.speaking': { en: 'Speaking', es: 'Charlas' },
  'nav.travel': { en: 'Travel', es: 'Viajes' },
  'nav.work': { en: 'Work', es: 'Experiencia' },
  'search.title': { en: 'Search', es: 'Buscar' },
  'shared.accessibility': { en: 'Accessibility', es: 'Accesibilidad' },
  'shared.now': { en: 'Now', es: 'Ahora' },
  'shared.uses': { en: 'Uses', es: 'Herramientas' },
  'mentions.heading': { en: 'Across the IndieWeb', es: 'En la IndieWeb' },
  'shared.aLowVolumeEmailWithNew': {
    en: 'A low-volume email with new posts on software, reading, gaming, and everyday discoveries.',
    es: 'Un correo ocasional con nuevos artículos sobre software, lectura, videojuegos y descubrimientos cotidianos.'
  },
  'shared.arrowKeys': { en: 'Arrow keys', es: 'Flechas' },
  'shared.automaticCopyingIsnTAvailable': {
    en: 'Automatic copying isn’t available.',
    es: 'La copia automática no está disponible.'
  },
  'shared.availability': { en: 'Availability: ', es: 'Disponibilidad: ' },
  'shared.bookACall': { en: 'Book a call', es: 'Agenda una llamada' },
  'shared.browseGithubDiscussions': { en: 'Browse GitHub discussions', es: 'Ver conversaciones en GitHub' },
  'shared.browseGithubDiscussionsBelowToRead': {
    en: 'Browse GitHub discussions below to read replies or add a comment.',
    es: 'Abre las conversaciones en GitHub para leer respuestas o añadir un comentario.'
  },
  'shared.builtWithLumen': { en: 'Built with Lumen', es: 'Hecho con Lumen' },
  'shared.clearQuery': { en: 'Clear query', es: 'Borrar consulta' },
  'shared.clearSearch': { en: 'Clear search', es: 'Borrar búsqueda' },
  'shared.close': { en: 'Close', es: 'Cerrar' },
  'shared.closeSearch': { en: 'Close search', es: 'Cerrar búsqueda' },
  'shared.codeSelectedUseYourKeyboardOr': {
    en: 'Code selected. Use your keyboard or device menu to copy.',
    es: 'Código seleccionado. Usa el teclado o el menú de tu dispositivo para copiarlo.'
  },
  'shared.comments': { en: 'Comments', es: 'Comentarios' },
  'shared.commentsCouldNotLoadYouCan': {
    en: 'Comments could not load. You can still browse discussions on GitHub using the link below.',
    es: 'No se pudieron cargar los comentarios. Puedes abrir las conversaciones en GitHub con el enlace de abajo.'
  },
  'shared.community': { en: 'Community', es: 'Comunidad' },
  'shared.completeImage': { en: 'Complete image', es: 'Imagen completa' },
  'shared.connectWithSantiago': { en: 'Connect with Santiago', es: 'Conecta con Santiago' },
  'shared.contentSearchIsTemporarilyUnavailableShowing': {
    en: 'Content search is temporarily unavailable. Showing title and tag matches.',
    es: 'La búsqueda en el contenido no está disponible temporalmente. Se muestran coincidencias en títulos y etiquetas.'
  },
  'shared.copied': { en: 'Copied!', es: '¡Copiado!' },
  'shared.copiedArticleLinkCopied': { en: 'Copied! Article link copied', es: '¡Copiado! Enlace del artículo copiado' },
  'clipboard.failure': { en: 'Copy didn’t work.', es: 'No se pudo copiar.' },
  'shared.copyFailed': { en: 'Copy failed', es: 'No se pudo copiar' },
  'shared.copyFailedSelectAndCopyThe': {
    en: 'Copy failed. Select and copy the address below, or try again.',
    es: 'No se pudo copiar. Selecciona y copia la dirección de abajo o inténtalo de nuevo.'
  },
  'shared.copyFailedSelectAndCopyTheAddress': {
    en: 'Copy failed. Select and copy the address manually.',
    es: 'No se pudo copiar. Selecciona y copia la dirección manualmente.'
  },
  'shared.copyLink': { en: 'Copy link', es: 'Copiar enlace' },
  'shared.copyLinkFailedSelectAndCopy': {
    en: 'Copy link failed. Select and copy the address manually.',
    es: 'No se pudo copiar el enlace. Selecciona y copia la dirección manualmente.'
  },
  'shared.copyLinkToArticle': { en: 'Copy link to article', es: 'Copiar enlace del artículo' },
  'shared.countHeadingAvailable': { en: '{count} {heading} available.', es: '{count} {heading} disponibles.' },
  'shared.countResultAvailableUseArrowKeys': {
    en: '{count} result available. Use arrow keys to navigate.',
    es: '{count} resultado disponible. Usa las flechas para navegar.'
  },
  'shared.countResultsAvailableUseArrowKeys': {
    en: '{count} results available. Use arrow keys to navigate.',
    es: '{count} resultados disponibles. Usa las flechas para navegar.'
  },
  'shared.current': { en: 'Current', es: 'Actual' },
  'shared.discussARole': { en: 'Discuss a role', es: 'Hablemos de un rol' },
  'shared.elsewhere': { en: 'Elsewhere', es: 'En otros lugares' },
  'shared.emailAddress': { en: 'Email address', es: 'Correo electrónico' },
  'shared.engineerMakerAlwaysCurious': {
    en: 'Engineer. Maker. Always curious.',
    es: 'Ingeniero. Creador. Siempre curioso.'
  },
  'shared.enter': { en: 'Enter', es: 'Intro' },
  'shared.enterAtLeast2CharactersTo': {
    en: 'Enter at least 2 characters to find posts, projects, and community work.',
    es: 'Escribe al menos 2 caracteres para encontrar artículos, proyectos y trabajo comunitario.'
  },
  'shared.enterAtLeastTwoCharacters': { en: 'Enter at least two characters', es: 'Escribe al menos dos caracteres' },
  'shared.experience': { en: 'Experience', es: 'Experiencia' },
  'shared.explore': { en: 'Explore', es: 'Explora' },
  'shared.fitImage': { en: 'Fit image', es: 'Ajustar imagen' },
  'shared.footerNavigation': { en: 'Footer navigation', es: 'Navegación del pie de página' },
  'shared.fullDetailScrollOrUseArrow': {
    en: 'Full detail · scroll or use arrow keys',
    es: 'Detalle completo · desplázate o usa las flechas'
  },
  'shared.fullTextSearchIsUnavailableTitle': {
    en: 'Full-text search is unavailable. Title and tag results are still available.',
    es: 'La búsqueda en el texto no está disponible. Puedes seguir buscando por títulos y etiquetas.'
  },
  'shared.getNewPosts': { en: 'Get new posts', es: 'Recibir artículos' },
  'shared.goodThingsStartWithAConversation': {
    en: 'Good things start with a conversation',
    es: 'Las buenas ideas empiezan conversando'
  },
  'shared.hideDiscussion': { en: 'Hide discussion', es: 'Ocultar conversación' },
  'shared.imageTitle': { en: 'Image: {title}', es: 'Imagen: {title}' },
  'shared.inspectDetail': { en: 'Inspect detail', es: 'Inspeccionar detalle' },
  'shared.inviteMeToGiveATalk': {
    en: 'Invite me to give a talk, tell me about an engineering role, or let’s grow your team with better code quality and practical AI.',
    es: 'Invítame a dar una charla, cuéntame sobre un rol de ingeniería o hagamos crecer tu equipo con mejor calidad de código e IA práctica.'
  },
  'shared.joinTheConversation': { en: 'Join the conversation.', es: 'Súmate a la conversación.' },
  'shared.keepUpWithNewWriting': { en: 'Keep up with new writing.', es: 'Recibe los nuevos artículos.' },
  'shared.letSBuild': { en: 'Let’s build ', es: 'Construyamos ' },
  'shared.letSTalk': { en: 'Let’s talk', es: 'Hablemos' },
  'shared.letSTalk7': { en: "Let's talk", es: 'Hablemos' },
  'shared.like': { en: 'like', es: 'me gusta' },
  'shared.likes': { en: 'likes', es: 'me gusta' },
  'shared.linkCopied': { en: 'Link copied!', es: '¡Enlace copiado!' },
  'shared.loadingDiscussion': { en: 'Loading discussion…', es: 'Cargando conversación…' },
  'shared.zoomIn': { en: 'Zoom in', es: 'Acercar' },
  'shared.zoomOut': { en: 'Zoom out', es: 'Alejar' },
  'shared.panLeft': { en: 'Pan left', es: 'Mover a la izquierda' },
  'shared.panRight': { en: 'Pan right', es: 'Mover a la derecha' },
  'shared.panUp': { en: 'Pan up', es: 'Mover hacia arriba' },
  'shared.panDown': { en: 'Pan down', es: 'Mover hacia abajo' },
  'shared.imageViewportHelp': {
    en: 'Focus the image to use + and − to zoom, arrow keys to pan, or Home to fit. You can also drag a zoomed image.',
    es: 'Enfoca la imagen para usar + y − para ampliar, las flechas para mover o Inicio para ajustar. También puedes arrastrar una imagen ampliada.'
  },
  'shared.imagePreviewFailed': {
    en: 'The preview could not load. Retry or open the original image.',
    es: 'No se pudo cargar la vista previa. Reintenta o abre la imagen original.'
  },
  'shared.loadingImage': { en: 'Loading image…', es: 'Cargando imagen…' },
  'shared.loadingSearchIndex': { en: 'Loading search index…', es: 'Cargando el índice de búsqueda…' },
  'shared.loadingSearchIndex7': { en: 'Loading search index.', es: 'Cargando el índice de búsqueda.' },
  'shared.mainMenu': { en: 'Main menu', es: 'Menú principal' },
  'shared.mentionedIn': { en: 'Mentioned in', es: 'Mencionado en' },
  'shared.menu': { en: 'Menu', es: 'Menú' },
  'shared.monthlyAtMostUnsubscribeAnytime': {
    en: 'Monthly at most. Unsubscribe anytime.',
    es: 'Como máximo una vez al mes. Cancela cuando quieras.'
  },
  'shared.move': { en: 'Move', es: 'Mover' },
  'shared.navigation': { en: 'navigation', es: 'de navegación' },
  'shared.noMatchingResultsForQueryTry': {
    en: 'No matching results for {query}. Try different keywords.',
    es: 'No se encontraron resultados para {query}. Prueba otras palabras.'
  },
  'shared.noResultsFound': { en: 'No results found', es: 'No se encontraron resultados' },
  'shared.open': { en: 'Open', es: 'Abrir' },
  'shared.openDiscussion': { en: 'Open discussion', es: 'Abrir conversación' },
  'shared.openOriginalImage': { en: 'Open original image', es: 'Abrir imagen original' },
  'shared.openSiteSearch': { en: 'Open site search', es: 'Abrir búsqueda del sitio' },
  'shared.openSiteSearchCtrlK': { en: 'Open site search (Ctrl/⌘ K)', es: 'Buscar (Ctrl/⌘ K)' },
  'shared.page': { en: 'Page', es: 'Página' },
  'shared.passItOn': { en: 'Pass it on.', es: 'Compártelo.' },
  'shared.pickATopicAndMessageMe': {
    en: 'Pick a topic and message me on WhatsApp',
    es: 'Elige un tema y escríbeme por WhatsApp'
  },
  'shared.popularTopics': { en: 'Popular topics', es: 'Temas populares' },
  'shared.post': { en: 'Post', es: 'Artículo' },
  'shared.postsProjectsAndCommunity': {
    en: 'Posts, projects, and community.',
    es: 'Artículos, proyectos y comunidad.'
  },
  'shared.preferEmail': { en: 'Prefer email?', es: '¿Prefieres el correo?' },
  'shared.printArticle': { en: 'Print article', es: 'Imprimir artículo' },
  'shared.privacy': { en: 'Privacy', es: 'Privacidad' },
  'shared.project': { en: 'Project', es: 'Proyecto' },
  'shared.ratherTalkFirst': { en: 'Rather talk first?', es: '¿Prefieres hablar primero?' },
  'shared.readOnMedium': { en: 'Read on Medium', es: 'Leer en Medium' },
  'shared.readRepliesAskAQuestionOr': {
    en: 'Read replies, ask a question, or share another perspective.',
    es: 'Lee las respuestas, haz una pregunta o comparte otra perspectiva.'
  },
  'shared.recentSearches': { en: 'Recent searches', es: 'Búsquedas recientes' },
  'shared.reportAnIssue': { en: 'Report an issue', es: 'Reportar un problema' },
  'shared.retry': { en: 'Retry', es: 'Reintentar' },
  'shared.scrollBackToTop': { en: 'Scroll back to top', es: 'Volver arriba, al inicio de la página' },
  'shared.searchingArticleText': { en: 'Searching article text…', es: 'Buscando en el texto de los artículos…' },
  'shared.searchingArticleText7': { en: 'Searching article text.', es: 'Buscando en el texto de los artículos.' },
  'shared.searchIsTemporarilyUnavailable': {
    en: 'Search is temporarily unavailable.',
    es: 'La búsqueda no está disponible temporalmente.'
  },
  'shared.searchPostsProjectsAndCommunityWork': {
    en: 'Search posts, projects, and community work',
    es: 'Buscar artículos, proyectos y trabajo comunitario'
  },
  'shared.searchTheSite': { en: 'Search the site…', es: 'Buscar en el sitio…' },
  'shared.searchUnavailable': { en: 'Search unavailable', es: 'Búsqueda no disponible' },
  'shared.selectAndCopyTheAddress': { en: 'Select and copy the address', es: 'Selecciona y copia la dirección' },
  'shared.selectCode': { en: 'Select code', es: 'Seleccionar código' },
  'shared.selectTheCodeAndCopyIt': {
    en: 'Select the code and copy it manually.',
    es: 'Selecciona el código y cópialo manualmente.'
  },
  'shared.share': { en: 'Share', es: 'Compartir' },
  'shared.shareLink': { en: 'Share link', es: 'Compartir enlace' },
  'shared.shareOnLinkedin': { en: 'Share on LinkedIn', es: 'Compartir en LinkedIn' },
  'shared.shareOnWhatsapp': { en: 'Share on WhatsApp', es: 'Compartir por WhatsApp' },
  'shared.shareOnX': { en: 'Share on X', es: 'Compartir en X' },
  'shared.shareThisPiece': { en: 'Share this piece', es: 'Comparte este artículo' },
  'shared.siteIndex': { en: 'Site index', es: 'Índice del sitio' },
  'shared.siteInformation': { en: 'Site information', es: 'Información del sitio' },
  'shared.skipToContent': { en: 'Skip to content', es: 'Saltar al contenido' },
  'shared.someone': { en: 'Someone', es: 'Alguien' },
  'shared.somethingUseful': { en: 'something useful.', es: 'algo útil.' },
  'shared.startAConversationOnWhatsapp': {
    en: 'Start a conversation on WhatsApp',
    es: 'Inicia una conversación por WhatsApp'
  },
  'shared.startTypingToSearch': { en: 'Start typing to search', es: 'Escribe para buscar' },
  'shared.subscribe': { en: 'Subscribe', es: 'Suscribirme' },
  'shared.switchTheme': { en: 'Switch theme', es: 'Cambiar tema' },
  'shared.switchToDarkTheme': { en: 'Switch to dark theme', es: 'Cambiar al tema oscuro' },
  'shared.switchToLightTheme': { en: 'Switch to light theme', es: 'Cambiar al tema claro' },
  'shared.talks': { en: 'Talks', es: 'Charlas' },
  'shared.tellMeAboutAnEngineeringRole': {
    en: 'Tell me about an engineering role, a product collaboration, or a speaking invitation.',
    es: 'Cuéntame sobre un rol de ingeniería, una colaboración de producto o una invitación a dar una charla.'
  },
  'shared.terms': { en: 'Terms', es: 'Términos' },
  'shared.thePreviewCouldNotLoadOpen': {
    en: 'The preview could not load. Open the original image to try again.',
    es: 'No se pudo cargar la vista previa. Abre la imagen original para intentarlo de nuevo.'
  },
  'shared.titlePositionOfTotal': { en: '{title}, {position} of {total}', es: '{title}, {position} de {total}' },
  'shared.top': { en: 'Top', es: 'Arriba' },
  'shared.tryAgain': { en: 'Try again', es: 'Intentar de nuevo' },
  'shared.tryDifferentKeywordsOrBrowseThe': {
    en: 'Try different keywords or browse the blog and projects.',
    es: 'Prueba otras palabras o explora el blog y los proyectos.'
  },
  'shared.tryDifferentKeywordsOrCheckYour': {
    en: 'Try different keywords or check your spelling.',
    es: 'Prueba otras palabras o revisa la ortografía.'
  },
  'shared.typeAtLeastTwoCharactersTo': {
    en: 'Type at least two characters to search.',
    es: 'Escribe al menos dos caracteres para buscar.'
  },
  'shared.viewLarger': { en: 'View larger', es: 'Ampliar imagen' },
  'shared.viewLargerTitle': { en: 'View larger: {title}', es: 'Ampliar imagen: {title}' },
  'shared.viewResume': { en: 'View resume', es: 'Ver currículum' },
  'shared.websiteHistory': { en: 'Website history', es: 'Historia del sitio' },
  'search.loadFailure': { en: "We couldn't load the search index.", es: 'No pudimos cargar el índice de búsqueda.' },
  'shared.workWithMe': { en: 'Work with me', es: 'Trabajemos juntos' },
  'carousel.showingOne': { en: 'Showing {start} of {total}', es: 'Mostrando {start} de {total}' },
  'carousel.showingRange': { en: 'Showing {start}–{end} of {total}', es: 'Mostrando {start}–{end} de {total}' },
  'travel.closed': { en: 'Country details closed.', es: 'Detalles del país cerrados.' },
  'travel.choose': {
    en: 'Choose a highlighted country to explore the places I have visited.',
    es: 'Elige un país destacado para explorar los lugares que he visitado.'
  },
  'travel.discover': { en: 'More places to discover', es: 'Más lugares por descubrir' },
  'travel.beyond': { en: 'Beyond the notebook', es: 'Más allá del cuaderno' },
  'travel.home': { en: 'Where my story begins', es: 'Donde empieza mi historia' },
  'travel.noEntry': { en: 'No entry in my travel journal', es: 'Sin entrada en mi diario de viajes' },
  'travel.previous': { en: 'Previous country', es: 'País anterior' },
  'travel.residence': { en: 'Country of residence', es: 'País de residencia' },
  'travel.story': { en: 'A place in my story', es: 'Un lugar en mi historia' },
  'travel.visit': { en: 'visit', es: 'visita' },
  'travel.visits': { en: 'visits', es: 'visitas' },
  'travel.from': {
    en: 'I’m from Colombia. This is where my story begins.',
    es: 'Soy de Colombia. Aquí empieza mi historia.'
  },
  'travel.homeCountry': { en: 'Home country', es: 'País de origen' },
  'travel.placeholder': { en: 'Choose…', es: 'Elige…' },
  'travel.notebook': { en: 'My notebook', es: 'Mi cuaderno' },
  'travel.remaining': { en: 'More countries to discover', es: 'Más países por descubrir' },
  'intake.namedCompany': {
    en: 'Hi Santiago, I’m {name} from {company}.',
    es: 'Hola Santiago, soy {name} de {company}.'
  },
  'intake.named': { en: 'Hi Santiago, I’m {name}.', es: 'Hola Santiago, soy {name}.' },
  'intake.company': {
    en: 'Hi Santiago, I’m reaching out from {company}.',
    es: 'Hola Santiago, te escribo desde {company}.'
  },
  'intake.greeting': { en: 'Hi Santiago.', es: 'Hola Santiago.' },
  'intake.status': {
    en: 'Your message is ready. Review it in WhatsApp, then press send.',
    es: 'Tu mensaje está listo. Revísalo en WhatsApp y pulsa enviar.'
  },
  'intake.direct': {
    en: 'Hi Santiago, I found your website and I’d like to talk about',
    es: 'Hola Santiago, vi tu sitio web y me gustaría hablar sobre'
  }
} as const satisfies MessageCatalog
