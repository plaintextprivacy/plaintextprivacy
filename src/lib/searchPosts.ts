import Fuse from 'fuse.js'
import type { PostMeta } from './frontmatter'

// accent-stripped, lowercase copy used only for matching
const fold = (s: string): string => s.normalize('NFD').replace(/\p{Diacritic}/gu, '')

interface Entry {
  post: PostMeta
  title: string
  description: string
  tags: string[]
}

/** shortest query that filters; a single letter would match nearly everything */
export const MIN_QUERY_LENGTH = 2

/**
 * Builds a filter for the blog's post list. It matches titles, descriptions and the posts' tags,
 * which readers never see on a post but can still find a post by. Matching is forgiving of typos
 * and accents, like the guides search. With no usable query every post comes back, in the
 * original (newest first) order; with a query the best matches come first
 */
export const createPostSearch = (posts: PostMeta[]): ((query: string) => PostMeta[]) => {
  const entries: Entry[] = posts.map((post) => ({
    post,
    title: fold(post.title),
    description: fold(post.description),
    tags: post.tags.map(fold)
  }))
  const fuse = new Fuse(entries, {
    keys: [
      { name: 'title', weight: 0.5 },
      { name: 'description', weight: 0.3 },
      { name: 'tags', weight: 0.2 }
    ],
    threshold: 0.35,
    ignoreLocation: true,
    minMatchCharLength: MIN_QUERY_LENGTH
  })

  return (query) => {
    const q = query.trim()
    if (q.length < MIN_QUERY_LENGTH) return posts
    return fuse.search(fold(q)).map(({ item }) => item.post)
  }
}
