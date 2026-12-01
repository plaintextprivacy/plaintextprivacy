import { describe, it, expect } from 'vitest'
import {
  spanishTwin,
  findOutOfSync,
  buildComment,
  COMMENT_MARKER,
  SKIP_LABEL
} from '../../scripts/translationCheck.mjs'

const has =
  (...files: string[]) =>
  (p: string) =>
    files.includes(p)

describe('spanishTwin', () => {
  it('maps guides, the guide list and resources to their Spanish files', () => {
    expect(spanishTwin('src/data/guides/iphone.json')).toBe('src/data/guides-es/iphone.json')
    expect(spanishTwin('src/data/index.json')).toBe('src/data/index.es.json')
    expect(spanishTwin('src/data/resources.json')).toBe('src/data/resources.es.json')
  })

  it('has no twin for anything else, including the Spanish files themselves', () => {
    expect(spanishTwin('src/data/guides-es/iphone.json')).toBeNull()
    expect(spanishTwin('src/App.tsx')).toBeNull()
    expect(spanishTwin('src/data/guides/sub/x.json')).toBeNull()
  })
})

describe('findOutOfSync', () => {
  const es = 'src/data/guides-es/iphone.json'
  const en = 'src/data/guides/iphone.json'

  it('flags an edited english guide whose Spanish twin exists but did not change', () => {
    expect(findOutOfSync([{ status: 'M', path: en }], has(es))).toEqual([
      { english: en, spanish: es }
    ])
  })

  it('passes when the Spanish file changed in the same PR', () => {
    expect(
      findOutOfSync(
        [
          { status: 'M', path: en },
          { status: 'M', path: es }
        ],
        has(es)
      )
    ).toEqual([])
  })

  it('ignores guides that have no Spanish version yet', () => {
    expect(findOutOfSync([{ status: 'M', path: 'src/data/guides/vpns.json' }], has(es))).toEqual([])
  })

  it('ignores new and deleted english files', () => {
    expect(findOutOfSync([{ status: 'A', path: en }], has(es))).toEqual([])
    expect(findOutOfSync([{ status: 'D', path: en }], has(es))).toEqual([])
  })

  it('ignores unrelated files', () => {
    expect(findOutOfSync([{ status: 'M', path: 'README.md' }], has(es))).toEqual([])
  })

  it('covers the guide list and resources', () => {
    const changed = [
      { status: 'M', path: 'src/data/index.json' },
      { status: 'M', path: 'src/data/resources.json' }
    ]
    const found = findOutOfSync(
      changed,
      has('src/data/index.es.json', 'src/data/resources.es.json')
    )
    expect(found.map((f) => f.spanish)).toEqual([
      'src/data/index.es.json',
      'src/data/resources.es.json'
    ])
  })
})

describe('buildComment', () => {
  const oos = [
    { english: 'src/data/guides/iphone.json', spanish: 'src/data/guides-es/iphone.json' }
  ]

  it('starts with the marker used to find and update the comment', () => {
    expect(buildComment(oos, false).startsWith(COMMENT_MARKER)).toBe(true)
  })

  it('lists each file and explains how to override when blocking', () => {
    const body = buildComment(oos, false)
    expect(body).toContain('`src/data/guides-es/iphone.json`')
    expect(body).toContain(SKIP_LABEL)
  })

  it('says the merge is not blocked when the label is set', () => {
    expect(buildComment(oos, true)).toContain("won't block the merge")
  })
})
