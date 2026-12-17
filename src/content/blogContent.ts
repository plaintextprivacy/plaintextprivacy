import { BLOG_INFO } from './blogInfo'

/**
 * The blog's interface text. The blog is English-only for now: its pages have no /es/ twin
 * (see spanishRoutes.ts), so there is no Spanish version of this file yet
 */
export const blogContent = {
  eyebrow: BLOG_INFO.title,
  title: 'Encrypted missives',
  tagline: BLOG_INFO.tagline,
  rss: 'Subscribe via RSS',
  rssAria: 'Subscribe to the blog with an RSS feed',
  noPosts: 'Nothing here yet. The first post is on its way.',
  draft: 'Draft',
  searchLabel: 'Search posts',
  searchPlaceholder: 'Search posts',
  clearSearch: 'Clear search',
  resultCount: (n: number): string => (n === 1 ? '1 post' : `${n} posts`),
  noResults: (query: string): string => `No posts match “${query}”.`,
  allPosts: 'All posts',
  backToPosts: 'Back to all posts',
  readingTime: (minutes: number): string => `${minutes} min read`,
  updated: (date: string): string => `Updated ${date}`,
  updatesTitle: 'Updates and corrections',
  newer: 'Newer',
  older: 'Older',
  moreNav: 'More posts',
  loading: 'Loading…',
  loadError: 'This post couldn’t be loaded. Check your connection and try again.',
  retry: 'Try again',
  footerTitle: 'Follow along',
  footerBody:
    'New posts are published here first. There is no newsletter and no tracking, just an RSS feed you can read with any feed reader.'
} as const
