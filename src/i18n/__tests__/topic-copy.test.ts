import { describe, expect, test } from 'vitest'

import { blogTopicIds, retiredBlogTopics } from '@/data/blog-topics'

import { topicNoteMessages } from '../catalogs/topic-notes'
import { getBlogTopicNote } from '../topic-copy'

describe('Topic notes', () => {
  test('keeps English primary and resolves Spanish from the same archive identifier', () => {
    expect(getBlogTopicNote('hardware')).toBe(
      'Hands-on work with e-reader firmware and the safety boundaries of Mac fan control.'
    )
    expect(getBlogTopicNote('hardware', 'en')).toBe(getBlogTopicNote('hardware'))
    expect(getBlogTopicNote('hardware', 'es')).toBe(
      'Experiencias con firmware de lectores electrónicos y los límites de seguridad del control de ventiladores en Mac.'
    )
  })

  test('covers exactly the topic vocabulary', () => {
    expect(Object.keys(topicNoteMessages).sort()).toEqual([...blogTopicIds].sort())
  })

  test.each(Object.keys(retiredBlogTopics))('has no note for the retired %s tag', tag => {
    expect(getBlogTopicNote(tag)).toBeUndefined()
  })

  test.each(['future-topic', '', 'constructor', '__proto__', 'toString'])('leaves %s to the page fallback', tag => {
    expect(getBlogTopicNote(tag)).toBeUndefined()
    expect(getBlogTopicNote(tag, 'es')).toBeUndefined()
  })

  test.each(Object.entries(topicNoteMessages))('%s has complete localized prose for its canonical tag', (tag, note) => {
    expect(tag).toMatch(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u)
    expect(note.en.trim()).not.toBe('')
    expect(note.es.trim()).not.toBe('')
    expect(note.es).not.toBe(note.en)
    expect(note.en).not.toMatch(/[{}<>]/u)
    expect(note.es).not.toMatch(/[{}<>]/u)
    expect(getBlogTopicNote(tag)).toBe(note.en)
    expect(getBlogTopicNote(tag, 'es')).toBe(note.es)
  })
})
