import type { PostMeta } from '@/lib/frontmatter'

/**
 * The blog's posts, read from src/content/blog/*.md
 *
 * Only each post's frontmatter is imported up front (it is small, and the index, the
 * search tags and the edge Worker all need it). The Markdown text is loaded when a post is opened.
 * Both come from vite/markdownPosts.ts, which also strips drafts from production builds
 */
const metaModules = import.meta.glob<PostMeta | null>('../content/blog/*.md', {
  eager: true,
  query: '?meta',
  import: 'default'
})
const bodyLoaders = import.meta.glob<string>('../content/blog/*.md', {
  import: 'default'
})

/** newest first; posts on the same day sort by title so the order never flips between builds */
export const sortPosts = (posts: PostMeta[]): PostMeta[] =>
  [...posts].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))

/**
 * Drafts show while writing (`npm run dev`). In a production build the plugin has already replaced
 * them with null, so they never get this far
 */
export const POSTS: PostMeta[] = sortPosts(
  Object.values(metaModules).filter((meta): meta is PostMeta => meta !== null)
)

export const getPost = (slug: string): PostMeta | undefined => POSTS.find((p) => p.slug === slug)

export const postPath = (slug: string): string => `/blog/${slug}`

/** the Markdown text of a post, or null when there's no such post */
export const loadPostBody = async (slug: string): Promise<string | null> => {
  const loader = bodyLoaders[`../content/blog/${slug}.md`] as (() => Promise<string>) | undefined
  return loader && getPost(slug) ? loader() : null
}

/** the post published just before and just after this one */
export const adjacentPosts = (
  posts: PostMeta[],
  slug: string
): { newer?: PostMeta; older?: PostMeta } => {
  const i = posts.findIndex((p) => p.slug === slug)
  if (i === -1) return {}
  return { newer: i > 0 ? posts[i - 1] : undefined, older: posts[i + 1] }
}

/** "2026-12-14" as "December 14, 2026" in the reader's own calendar day, whatever their time zone */
export const formatPostDate = (isoDate: string): string =>
  new Date(`${isoDate}T12:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  })
