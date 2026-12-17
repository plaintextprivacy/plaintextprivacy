import { describe, it, expect } from 'vitest'
import {
  isIsoDate,
  isValidSlug,
  parsePost,
  readingMinutes,
  splitFrontmatter
} from '@/lib/frontmatter'

const post = (front: string, body = 'Hello world.') => `---\n${front}\n---\n\n${body}\n`
const OK = 'title: A title\ndescription: A description\ndate: 2026-12-14'

describe('splitFrontmatter', () => {
  it('reads strings, quoted strings, booleans and lists', () => {
    const { data, body } = splitFrontmatter(
      post(
        [
          'title: "Quotes: and a colon"',
          "description: 'it''s fine'",
          'draft: true',
          'tags: [one, "two words", three]'
        ].join('\n'),
        'Body text.'
      )
    )
    expect(data).toEqual({
      title: 'Quotes: and a colon',
      description: "it's fine",
      draft: true,
      tags: ['one', 'two words', 'three']
    })
    expect(body).toBe('Body text.\n')
  })

  it('keeps a comma inside a quoted list item', () => {
    expect(splitFrontmatter(post('tags: ["a, b", c]')).data.tags).toEqual(['a, b', 'c'])
  })

  it('handles Windows line endings and a byte-order mark', () => {
    const raw = '﻿---\r\ntitle: Hi\r\n---\r\n\r\nBody\r\n'
    const { data, body } = splitFrontmatter(raw)
    expect(data.title).toBe('Hi')
    expect(body).toBe('Body\n')
  })

  it('ignores blank lines and # comments inside the block', () => {
    expect(splitFrontmatter(post('# a note\n\ntitle: Hi')).data).toEqual({
      title: 'Hi'
    })
  })

  it('rejects a file with no frontmatter, a bad line, or a repeated key', () => {
    expect(() => splitFrontmatter('Just text')).toThrow(/missing frontmatter/)
    expect(() => splitFrontmatter(post('title Hi'))).toThrow(/line 1/)
    expect(() => splitFrontmatter(post('title: a\ntitle: b'))).toThrow(/twice/)
  })
})

describe('parsePost', () => {
  it('returns the meta with defaults filled in', () => {
    const { meta, body } = parsePost(post(OK, 'one two three'), 'my-post')
    expect(meta).toEqual({
      slug: 'my-post',
      title: 'A title',
      description: 'A description',
      date: '2026-12-14',
      tags: [],
      draft: false,
      readingMinutes: 1
    })
    expect(body).toBe('one two three\n')
  })

  it('reads dated updates in date order, and uses the newest as the updated date', () => {
    const front = `${OK}\nupdates: ["2027-02-01 | Second, with a | bar.", '2027-01-03 | First.']`
    const { meta } = parsePost(post(front), 'my-post')
    expect(meta.updates).toEqual([
      { date: '2027-01-03', text: 'First.' },
      { date: '2027-02-01', text: 'Second, with a | bar.' }
    ])
    expect(meta.updated).toBe('2027-02-01')
  })

  it('keeps an explicit updated date, and leaves updates off when there are none', () => {
    const front = `${OK}\nupdated: 2027-03-01\nupdates: ["2027-01-03 | First."]`
    expect(parsePost(post(front), 'my-post').meta.updated).toBe('2027-03-01')
    expect('updates' in parsePost(post(OK), 'my-post').meta).toBe(false)
  })

  it('rejects a malformed update', () => {
    const bad = (entry: string) => () => parsePost(post(`${OK}\nupdates: ["${entry}"]`), 'my-post')
    expect(bad('Fixed it.')).toThrow(/YYYY-MM-DD \| What changed/)
    expect(bad('2027-01-03 |')).toThrow(/YYYY-MM-DD \| What changed/)
    expect(bad('2027-02-30 | Nope.')).toThrow(/YYYY-MM-DD \| What changed/)
    expect(bad('2026-01-01 | Before the post.')).toThrow(/earlier than "date"/)
    expect(() => parsePost(post(`${OK}\nupdates: nope`), 'my-post')).toThrow(/must be a list/)
  })

  it('keeps updated, tags and draft when given', () => {
    const { meta } = parsePost(
      post(`${OK}\nupdated: 2027-01-03\ntags: [mfa]\ndraft: true`),
      'my-post'
    )
    expect(meta).toMatchObject({
      updated: '2027-01-03',
      tags: ['mfa'],
      draft: true
    })
  })

  it.each([
    ['a missing title', 'description: d\ndate: 2026-12-14', /"title" is required/],
    ['a missing description', 'title: t\ndate: 2026-12-14', /"description" is required/],
    ['a missing date', 'title: t\ndescription: d', /"date" is required/],
    ['an impossible date', 'title: t\ndescription: d\ndate: 2026-02-30', /real date/],
    ['a date in the wrong format', 'title: t\ndescription: d\ndate: 12/14/2026', /YYYY-MM-DD/],
    ['updated before date', `${OK}\nupdated: 2026-01-01`, /earlier than/],
    ['tags that are not a list', `${OK}\ntags: mfa`, /must be a list/],
    ['draft that is not true or false', `${OK}\ndraft: yes`, /true or false/],
    ['a misspelled key', `${OK}\ndiscription: oops`, /unknown frontmatter key.*discription/]
  ])('rejects %s', (_label, front, message) => {
    expect(() => parsePost(post(front), 'my-post')).toThrow(message)
  })

  it('rejects an empty post and a bad file name', () => {
    expect(() => parsePost(post(OK, ''), 'my-post')).toThrow(/no content/)
    expect(() => parsePost(post(OK), 'My Post')).toThrow(/isn't a valid file name/)
  })
})

describe('helpers', () => {
  it('validates slugs', () => {
    expect(isValidSlug('why-sms-fails')).toBe(true)
    expect(isValidSlug('2026-review')).toBe(true)
    for (const bad of ['Upper', 'two--hyphens', '-lead', 'trail-', 'with space', 'a_b', '']) {
      expect(isValidSlug(bad), bad).toBe(false)
    }
  })

  it('validates calendar dates, including leap days', () => {
    expect(isIsoDate('2028-02-29')).toBe(true)
    expect(isIsoDate('2027-02-29')).toBe(false)
    expect(isIsoDate('2026-13-01')).toBe(false)
    expect(isIsoDate('2026-1-1')).toBe(false)
  })

  it('estimates reading time at 200 words a minute, minimum one', () => {
    expect(readingMinutes('word '.repeat(10))).toBe(1)
    expect(readingMinutes('word '.repeat(200))).toBe(1)
    expect(readingMinutes('word '.repeat(201))).toBe(2)
    expect(readingMinutes('word '.repeat(1000))).toBe(5)
  })
})
