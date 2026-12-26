---
title: "Workscene: cambiar de contexto a nivel de ventana"
description: "Por qué construí Workscene, una aplicación nativa para macOS que organiza ventanas individuales en espacios de trabajo por proyecto con API públicas, distribuciones adaptables y automatización que respeta la privacidad."
seoDescription: "Por qué construí Workscene, una app nativa para macOS que organiza ventanas en espacios de trabajo por proyecto con API públicas y automatización privada."
coverImage:
  alt: "Un montón desordenado de mosaicos con forma de ventana en tres tonos junto a tres bandejas, cada una con un mosaico de cada tono, y un contorno cian alrededor de la bandeja más cercana"
sourceHash: "244bd4a8a667"
---

La mayor parte de mi trabajo ocurre dentro de un pequeño conjunto de aplicaciones.

El contexto cambia constantemente.

Safari puede tener ventanas de navegación personal, de un cliente, de documentación y de un producto que estoy construyendo. Lo mismo ocurre con terminales, editores, Finder y herramientas de IA. Cambiar entre aplicaciones no permite distinguir esos contextos.

Por eso construí [Workscene](https://workscene.santi020k.com/), una aplicación nativa para macOS que organiza ventanas individuales en espacios de trabajo por proyecto y luego recupera las ventanas, aplicaciones y distribuciones correctas cada vez que cambio de contexto.

Un espacio de trabajo puede ser Personal, Trabajo o un proyecto. Dentro de él, escenas opcionales como Navegador, Código e IA reúnen distribuciones enfocadas de las ventanas que corresponden. La aplicación recuerda las asignaciones y las distribuciones, y luego restaura el contexto pertinente desde la aplicación, la barra de menús, el teclado, el trackpad, Atajos, comandos URL o una CLI.

La unidad de organización es la ventana.

## Las API públicas definen el límite del producto

Workscene no usa API privadas de Spaces de macOS.

Detecta ventanas estándar mediante la API pública de Accesibilidad, las mueve y redimensiona con capacidades admitidas del sistema y usa AppKit para ocultar aplicaciones cuando ninguna de sus ventanas pertenece al contexto activo.

Eso crea algunas restricciones.

macOS controla Spaces, el orden de los escritorios y Stage Manager. Una aplicación de terceros no puede recrear esos sistemas de forma segura mediante API públicas. En cambio, Workscene ofrece su propio modelo de contextos sobre las ventanas que puede detectar y controlar.

El motor predeterminado se llama **Managed windows**. Mantiene los contextos de cada proyecto en el escritorio actual y solo restaura las ventanas que macOS confirma que están allí. Un ajuste experimental puede vincular un espacio de trabajo con un atajo de Mission Control que la persona ya haya activado, pero Workscene no afirma identificar, crear ni reordenar escritorios de macOS.

Una herramienta nativa de productividad debería explicar dónde el sistema operativo sigue al mando.

## Las aplicaciones compartidas necesitan reglas por ventana

Ocultar una aplicación es fácil cuando todas sus ventanas pertenecen al mismo contexto. El problema interesante aparece cuando una aplicación se comparte entre contextos.

Si una ventana de Safari pertenece a Trabajo y otra a Personal, el cambio no puede ocultar Safari por completo. Workscene lleva al frente las ventanas de destino y deja detrás las ventanas inactivas de esa aplicación compartida. Las aplicaciones sin ventanas en el contexto activo se ocultan en lugar de minimizarse, así que cambiar de contexto no acumula ventanas en el Dock.

La aplicación reconoce perfiles de Safari cuando Safari expone los controles y las etiquetas pertinentes. Usa la interfaz pública de Automatización de Safari únicamente para los identificadores y nombres de las ventanas. Los perfiles de Chrome, Edge, Brave, Vivaldi, Chromium y Firefox se identifican en la medida de lo posible a partir de metadatos de las ventanas.

El producto almacena el nombre del perfil cuando es útil, no el título completo ni la URL.

Ese límite de privacidad todavía permite que una regla distinga entre «perfil personal del navegador» y «perfil del navegador del cliente».

## Las distribuciones deben sobrevivir a los cambios de pantallas

Un rectángulo guardado no es un modelo completo de distribución.

Trabajar solo con el portátil, conectar un monitor externo o cambiar la disposición del escritorio puede alterar el espacio de coordenadas. Restaurar las mismas posiciones absolutas puede dejar ventanas fuera de la pantalla o apiladas de forma inadecuada.

Workscene guarda perfiles de distribución relativos a las pantallas y los transforma cuando cambia la disposición de las pantallas conectadas. Las distribuciones de respaldo o aprendidas con grandes superposiciones se organizan automáticamente en mosaico. Elegir **Save Layout** conserva una superposición intencional.

La aplicación puede limitar la activación a todas las pantallas o solo a la que está bajo el puntero. Cambiar por pantalla nunca oculta una aplicación completa, porque eso alteraría sus ventanas en otra pantalla.

Para distribuciones puntuales, el ajuste de ventanas coloca ventanas individuales en mitades, cuartos, tercios o una pantalla contigua sin asignarlas a un espacio de trabajo, y **Restore** devuelve el marco anterior.

El modelo de distribución sigue al contexto y respeta el hardware actual.

## Retomar un proyecto es más que mostrar ventanas

Cambiar entre contextos activos es un problema. Volver a un proyecto al día siguiente es otro.

**Save & Close** captura primero las distribuciones de un espacio de trabajo principal, pide a sus aplicaciones dedicadas que se cierren, cierra solo las ventanas del perfil de Safari seleccionado y minimiza las ventanas de aplicaciones que otros contextos siguen usando. Al retomarlo, reconstruye el conjunto de aplicaciones guardado antes de restaurar las distribuciones que coinciden.

Cuando la recuperación es parcial, la aplicación muestra cuántas ventanas se restauraron frente a las esperadas y permite volver a intentarlo. Los documentos exactos y las pestañas del navegador siguen dependiendo de la restauración propia de cada aplicación en macOS, y la aplicación lo dice.

Las escenas también pueden incluir elementos de inicio, como aplicaciones, archivos y enlaces, que se abren cuando una escena se activa sin ventanas. Un espacio de trabajo puede reconstruirse después de reiniciar en lugar de esperar a que vuelva a abrir todo a mano.

## Smart Assist hace que las sugerencias se puedan explicar

La acción inicial **Organize My Mac** crea una estructura de espacios de trabajo que se puede deshacer justo después de aprobar el permiso de Accesibilidad, con las asignaciones y las distribuciones actuales ya guardadas. El plan de organización editable sigue disponible para cambios posteriores.

Para las ventanas que aparecen después, la aplicación sugiere un destino a partir de evidencia local.

Cada sugerencia puede explicar por qué coincide. La persona puede aceptarla, cambiar el destino, descartarla o reparar una regla de coincidencia guardada que haya quedado desactualizada.

Los cambios aplicados se pueden deshacer, incluso después de volver a abrir la aplicación, cuando la estructura del espacio de trabajo todavía coincide con la operación registrada.

La aplicación puede aprender de elecciones aceptadas repetidamente y, de forma opcional, asignar un destino de alta confianza después de aceptar la misma elección tres veces seguidas. La asignación automática sigue siendo visible, se puede deshacer con un clic y se puede desactivar por aplicación.

Este es un mejor modelo de inteligencia local que un botón de «organizar todo» sin explicación:

- mostrar el plan
- mostrar la evidencia
- permitir que la persona lo edite
- registrar el cambio
- permitir deshacerlo

## Cambiar de contexto necesita más de una interfaz

Distintas transiciones necesitan distintos controles.

Una aplicación visual es útil para definir espacios de trabajo, asignar ventanas o revisar una distribución. Un selector en la barra de menús es más rápido para cambios habituales. Los atajos numerados funcionan cuando el orden de las escenas resulta familiar. Un selector de uso reciente centrado en el contexto, con `Control-Shift-Space`, vuelve a la última escena usada de un espacio de trabajo, y `Control-Shift-Return` regresa al contexto anterior. Un buscador de ventanas, con `Control-Shift-F`, ayuda cuando recuerdo la aplicación o el título, pero no el contexto asignado.

Workscene también admite:

- atajos configurables de enfoque de ventanas, direccionales y secuenciales
- navegación hacia atrás y adelante entre escenas
- un gesto opcional de trackpad
- atajos globales fijados a una escena o un espacio de trabajo concretos
- selectores en la muesca y en el borde superior
- horarios y activadores por disposición de pantallas
- App Intents y acciones nativas de Atajos
- un esquema URL `workscene://` validado
- una CLI `workscene` incluida que respeta la privacidad

No son distintas maneras de mostrar la misma pantalla. Cubren distintas distancias entre la intención y la acción.

## La automatización no debería exponer el espacio de trabajo

La CLI puede listar los contextos configurados, consultar el contexto activo, abrir un espacio de trabajo o una escena y transmitir eventos de cambio de contexto.

No expone títulos de ventanas, URL ni metadatos de documentos.

El esquema URL acepta un conjunto definido de comandos validados. Las acciones nativas de Atajos usan selectores dinámicos de espacios de trabajo y escenas. El modelo de lenguaje de Apple que se ejecuta en el dispositivo puede ayudar a interpretar comandos admitidos del espacio de trabajo cuando está disponible; en los demás casos se usa coincidencia local.

La automatización recibe suficiente información para actuar sin convertir la aplicación en una exportación de todo lo visible en el escritorio.

## Priorizar lo local también requiere una estrategia de sincronización

Los datos de los espacios de trabajo permanecen locales por defecto.

Las personas pueden exportar un documento JSON versionado e importarlo en otro Mac, combinando o reemplazando los datos. La importación crea primero una copia de seguridad.

La sincronización opcional mediante iCloud Drive usa un documento completo filtrado para proteger la privacidad, con la regla de que prevalece la última escritura. Los datos de aprendizaje de Smart Assist no se sincronizan.

Esto es deliberadamente más sencillo que un servicio propio de sincronización. La aplicación usa la relación de almacenamiento privado que la persona ya tiene con la plataforma y mantiene los datos sensibles de aprendizaje en el Mac de origen.

## El producto incluye su sistema de distribución

Workscene es una aplicación nativa, pero el producto completo también incluye:

- un sitio de producto y registro de cambios hecho con Astro
- un flujo de publicación que firma y notariza la aplicación a partir de una etiqueta de versión
- una prueba local completa de 14 días y activación de una licencia de pago único
- actualizaciones con Sparkle para descargas directas, verificadas con un appcast firmado con EdDSA
- instalación y actualizaciones mediante un cask de Homebrew
- pruebas de accesibilidad y de navegador para el sitio web
- diagnósticos que respetan la privacidad

La descarga directa y el cask de Homebrew instalan la misma aplicación completa. Diseñé las actualizaciones para que dependieran del método de instalación: Sparkle para instalaciones directas y Homebrew para instalaciones mediante cask.

Ese detalle servía para evitar que dos sistemas de actualización compitieran por la misma copia.

Archivé Workscene en diciembre de 2026 y publiqué la aplicación terminada como [descarga gratuita](https://workscene.santi020k.com/#download). Tiene todas las funciones desbloqueadas y no incluye la prueba, la activación de licencias, la sincronización con iCloud ni las actualizaciones con Sparkle, porque no habrá más versiones.

## El contexto es más útil que la identidad de la aplicación

La idea central de Workscene es pequeña:

El nombre de una aplicación no aporta suficiente información para decidir si una ventana pertenece a la tarea actual.

Cuando el sistema reconoce ventanas individuales, puede recordar grupos significativos, restaurar su geometría, cambiar de contexto y automatizar transiciones sin tratar cada ventana de Safari o del editor como si fuera intercambiable.

La implementación es nativa, prioriza lo local y se limita a API admitidas. Esas restricciones hacen que el producto sea más honesto y duradero.

Puedes [visitar Workscene](https://workscene.santi020k.com/) o leer el [caso de estudio resumido del portafolio](/es/portfolio/workscene/).
