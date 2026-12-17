import { describe, it, expect } from 'vitest'
import { POSTS, adjacentPosts, formatPostDate, getPost, loadPostBody, sortPosts } from '@/lib/blog'
import type { PostMeta } from '@/lib/frontmatter'

const meta = (slug: string, date: string, title = slug): PostMeta => ({
  slug,
  title,
  description: 'd',
  date,
  tags: [],
  draft: false,
  readingMinutes: 1
})

describe('sortPosts', () => {
  it('puts the newest first and breaks same-day ties by title', () => {
    const sorted = sortPosts([
      meta('old', '2026-01-01'),
      meta('b', '2026-06-01', 'B post'),
      meta('a', '2026-06-01', 'A post'),
      meta('newest', '2026-12-01')
    ])
    expect(sorted.map((p) => p.slug)).toEqual(['newest', 'a', 'b', 'old'])
  })

  it('does not change the list it was given', () => {
    const input = [meta('a', '2026-01-01'), meta('b', '2026-02-01')]
    sortPosts(input)
    expect(input.map((p) => p.slug)).toEqual(['a', 'b'])
  })
})

describe('adjacentPosts', () => {
  const list = [meta('c', '2026-03-01'), meta('b', '2026-02-01'), meta('a', '2026-01-01')]

  it('finds the newer and older neighbors', () => {
    expect(adjacentPosts(list, 'b')).toEqual({
      newer: list[0],
      older: list[2]
    })
  })

  it('has no newer post for the latest and no older post for the first', () => {
    expect(adjacentPosts(list, 'c')).toEqual({
      newer: undefined,
      older: list[1]
    })
    expect(adjacentPosts(list, 'a')).toEqual({
      newer: list[1],
      older: undefined
    })
  })

  it('returns nothing for an unknown slug', () => {
    expect(adjacentPosts(list, 'nope')).toEqual({})
  })
})

describe('formatPostDate', () => {
  it('writes the date out and never shifts it by a time zone', () => {
    expect(formatPostDate('2026-12-14')).toBe('December 14, 2026')
    expect(formatPostDate('2027-01-01')).toBe('January 1, 2027')
  })
})

describe('the posts in src/content/blog', () => {
  it('are sorted, have unique slugs, and every body loads', async () => {
    const slugs = POSTS.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(POSTS).toEqual(sortPosts(POSTS))
    for (const post of POSTS) {
      const body = await loadPostBody(post.slug)
      expect(body, post.slug).toMatch(/\S/)
      expect(getPost(post.slug)).toBe(post)
    }
  })

  it('loadPostBody gives null for a post that does not exist', async () => {
    expect(await loadPostBody('definitely-not-a-post')).toBeNull()
  })
})
