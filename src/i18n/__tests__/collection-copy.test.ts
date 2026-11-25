import type { CollectionEntry } from 'astro:content'

import { describe, expect, test } from 'vitest'

import { collectionTranslator, localizeCollectionSource } from '../collection-copy'

const roleTranslations = {
  'Technical Lead': 'Líder técnico',
  'Full Stack': 'Desarrollo full stack',
  'Front-End Lead': 'Líder de frontend',
  'Front End Developer': 'Desarrollador de frontend',
  'Technology Coordinator': 'Coordinador de tecnología',
  'Volunteer Technology Coordinator': 'Coordinador voluntario de tecnología',
  'Senior Front End Developer': 'Desarrollador sénior de frontend',
  'Senior Full Stack Engineer': 'Desarrollador sénior full stack',
  'Junior Full Stack Developer': 'Desarrollador júnior full stack',
  'Full Stack Developer': 'Desarrollador full stack',
  'CTO & Co-Founder': 'Director de tecnología y cofundador',
  Creator: 'Creador',
  'Co-Organizer': 'Coorganizador'
} satisfies Record<NonNullable<CollectionEntry<'project'>['data']['role']>, string>

describe('Spanish collection UI', () => {
  test('keeps the visible chapter overview label in its accessible name', () => {
    for (const locale of ['en', 'es'] as const) {
      const t = collectionTranslator(locale)

      expect(t('reading.chapterOverview', { title: 'Lumen UI' })).toBe(`${t('collection.chapterOverview')}: Lumen UI`)
    }
  })

  test.each(Object.entries(roleTranslations))(
    'localizes the %s role while preserving its English source',
    (source, translation) => {
      expect(localizeCollectionSource('es', source)).toBe(translation)
      expect(localizeCollectionSource('en', source)).toBe(source)
    }
  )

  test('uses complete singular and plural portfolio totals in each interface language', () => {
    const english = collectionTranslator()
    const spanish = collectionTranslator('es')

    expect(english('portfolio.selectedCaseStudy', { count: 1 })).toBe('1 selected case study')
    expect(english('portfolio.selectedCaseStudies', { count: 4 })).toBe('4 selected case studies')
    expect(spanish('portfolio.selectedCaseStudy', { count: 1 })).toBe('1 caso de estudio seleccionado')
    expect(spanish('portfolio.selectedCaseStudies', { count: 4 })).toBe('4 casos de estudio seleccionados')
  })

  test('translates the archive close while retaining localized count labels', () => {
    const t = collectionTranslator('es')
    const english = collectionTranslator()

    expect(t('topic.closeEyebrow')).toBe('Más allá de este tema')
    expect(t('collection.keepExploring')).toBe('Sigue explorando')
    expect(t('topic.closeDescription')).toBe('Sigue otro tema o vuelve al archivo completo de artículos.')
    expect(t('topic.readAllWriting')).toBe('Leer todos los artículos')
    expect(t('collection.topics7')).toBe('temas')
    expect(t('collection.posts7')).toBe('artículos')
    expect(english('topic.closeEyebrow')).toBe('Beyond this topic')
    expect(english('topic.closeDescription')).toBe('Follow another topic or return to the full writing archive.')
    expect(english('topic.readAllWriting')).toBe('Read all writing')
  })
  test('translates related topic navigation and destination totals', () => {
    const spanish = collectionTranslator('es')
    const english = collectionTranslator()

    expect(spanish('topic.related')).toBe('Temas relacionados')
    expect(spanish('topic.all', { total: 112 })).toBe('Los 112 temas')
    expect(spanish('topic.allSingular', { total: 1 })).toBe('El 1 tema')
    expect(english('topic.related')).toBe('Related topics')
    expect(english('topic.all', { total: 112 })).toBe('All 112 topics')
    expect(english('topic.allSingular', { total: 1 })).toBe('All 1 topic')
  })
  test('translates archive reading captions and actual page ranges', () => {
    expect(localizeCollectionSource('es', 'Latest writing')).toBe('Artículos recientes')
    expect(localizeCollectionSource('es', 'Earlier writing')).toBe('Artículos anteriores')
    expect(localizeCollectionSource('es', 'Posts 1–12 of 16')).toBe('Artículos 1–12 de 16')
    expect(localizeCollectionSource('es', 'Posts 13–16 of 16')).toBe('Artículos 13–16 de 16')
    expect(localizeCollectionSource('es', 'post')).toBe('artículo')
  })

  test('translates topic evidence captions while retaining authored topic names', () => {
    expect(localizeCollectionSource('es', 'Topics to explore')).toBe('Temas para explorar')
    expect(localizeCollectionSource('es', 'Posts in the archive')).toBe('Artículos en el archivo')
    expect(localizeCollectionSource('es', 'Most written about')).toBe('El tema más explorado')
    expect(localizeCollectionSource('es', 'Return to topic search')).toBe('Volver a buscar temas')
    expect(localizeCollectionSource('es', 'Browse all writing')).toBe('Ver todos los artículos')
    expect(localizeCollectionSource('es', 'CI/CD is the most explored topic.')).toBe('CI/CD es el tema más explorado.')
  })

  test('translates controls without changing authored entry names', () => {
    expect(localizeCollectionSource('es', 'Next page')).toBe('Página siguiente')
    expect(localizeCollectionSource('es', 'Read the case study: Lumen UI')).toBe('Leer el caso de estudio: Lumen UI')
    expect(localizeCollectionSource('es', 'Posts about TypeScript')).toBe('Artículos sobre TypeScript')
    expect(localizeCollectionSource('es', 'My authored English article title')).toBe(
      'My authored English article title'
    )
  })

  test('translates page metadata and numbered labels', () => {
    expect(localizeCollectionSource('es', 'Page 2 of 8')).toBe('Página 2 de 8')
    expect(localizeCollectionSource('es', 'Blog · Page 2 of 8 — Santiago Molina')).toBe(
      'Blog · Página 2 de 8 — Santiago Molina'
    )
    expect(localizeCollectionSource('es', 'Older writing from page 2 of 8, ordered newest first.')).toBe(
      'Artículos anteriores de la página 2 de 8, de los más recientes a los más antiguos.'
    )
    expect(localizeCollectionSource('es', '12 min read')).toBe('12 min de lectura')
    expect(localizeCollectionSource('es', 'Part 03')).toBe('Parte 03')
  })

  test('localizes destination actions while retaining product names', () => {
    expect(localizeCollectionSource('es', 'Visit Lumen UI')).toBe('Visitar Lumen UI')
    expect(localizeCollectionSource('es', 'View santi020k archive')).toBe('Ver el archivo de santi020k')
    expect(localizeCollectionSource('es', 'Explore the source')).toBe('Explora el código fuente')
    expect(localizeCollectionSource('es', 'More technologies')).toBe('Más tecnologías')
    expect(localizeCollectionSource('es', 'Case Study')).toBe('Caso de estudio')
  })

  test('keeps names intact in technology descriptions', () => {
    expect(localizeCollectionSource('es', 'Explore where Node.js shaped the work.')).toBe(
      'Explora dónde Node.js dio forma al trabajo.'
    )
    expect(localizeCollectionSource('es', 'Node.js · Technology')).toBe('Node.js · Tecnología')
    expect(localizeCollectionSource('es', 'Articles, guides, and personal notes about CI/CD.')).toBe(
      'Artículos, guías y notas personales sobre CI/CD.'
    )
  })
})
