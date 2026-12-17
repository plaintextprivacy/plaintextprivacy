import { describe, it, expect } from 'vitest'
import { createPostSearch } from '@/lib/searchPosts'
import type { PostMeta } from '@/lib/frontmatter'

const post = (slug: string, extra: Partial<PostMeta> = {}): PostMeta => ({
  slug,
  title: `Title of ${slug}`,
  description: `About ${slug}`,
  date: '2026-01-01',
  tags: [],
  draft: false,
  readingMinutes: 3,
  ...extra
})

const posts = [
  post('sms', { title: 'Why text-message codes fail', tags: ['mfa', 'sim-swapping'] }),
  post('vpn', {
    title: 'Do you need a VPN?',
    description: 'What a VPN hides',
    tags: ['networking']
  }),
  post('cafe', { title: 'Café Wi-Fi', description: 'Is it safe?' })
]
const slugs = (found: PostMeta[]) => found.map((p) => p.slug)

describe('createPostSearch', () => {
  const search = createPostSearch(posts)

  it('returns every post, in order, for an empty or one-letter query', () => {
    expect(slugs(search(''))).toEqual(['sms', 'vpn', 'cafe'])
    expect(slugs(search('  '))).toEqual(['sms', 'vpn', 'cafe'])
    expect(slugs(search('v'))).toEqual(['sms', 'vpn', 'cafe'])
  })

  it('matches titles, descriptions and tags', () => {
    expect(slugs(search('text-message'))).toContain('sms')
    expect(slugs(search('hides'))).toEqual(['vpn'])
    expect(slugs(search('networking'))).toEqual(['vpn'])
    expect(slugs(search('sim-swapping'))).toEqual(['sms'])
  })

  it('forgives accents and capitals', () => {
    expect(slugs(search('CAFE'))).toEqual(['cafe'])
    expect(slugs(search('café'))).toEqual(['cafe'])
  })

  it('returns nothing when nothing matches', () => {
    expect(search('zzzzzz')).toEqual([])
  })

  it('handles an empty blog', () => {
    expect(createPostSearch([])('anything')).toEqual([])
  })
})
