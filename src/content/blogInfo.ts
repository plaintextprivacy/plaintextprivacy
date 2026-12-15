/**
 * Facts about the blog that the page, the RSS feed and the search tags all share
 *
 * This file must stay free of imports: vite/markdownPosts.ts reads it while
 * vite.config.ts is being evaluated, before the '@' alias exists
 */
export const BLOG_INFO = {
  title: 'Blog',
  /** the feed's title, shown in feed readers */
  feedTitle: 'Plaintext Privacy Blog',
  tagline: 'Essays and notes on digital privacy and security.',
  /** where the built feed is served from */
  feedPath: '/rss.xml',
  /** the folder that holds the posts, relative to the project root */
  postsDir: 'src/content/blog'
} as const
