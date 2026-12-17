/**
 * TODO This file must stay free of imports: vite/markdownPosts.ts reads it while
 * vite.config.ts is being evaluated, before the '@' alias exists
 */
export const BLOG_INFO = {
  title: 'Blog',
  feedTitle: 'Plaintext Privacy Blog',
  tagline: 'Stories and essays on digital privacy.',
  feedPath: '/rss.xml',
  postsDir: 'src/content/blog'
} as const
