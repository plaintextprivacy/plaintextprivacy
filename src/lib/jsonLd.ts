import { SITE_ORIGIN } from '@/lib/seo'
import type { PageMeta } from '@/lib/seo'

/**
 * schema.org structured data for a blog post, so search engines can show its date and headline
 * Returns null for pages that aren't posts
 */
export const articleJsonLd = (meta: PageMeta): Record<string, unknown> | null => {
  const { article } = meta
  if (!article) return null

  const publisher = {
    '@type': 'Organization',
    name: 'Plaintext Privacy',
    url: SITE_ORIGIN
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.headline,
    description: meta.description,
    url: meta.canonical,
    mainEntityOfPage: { '@type': 'WebPage', '@id': meta.canonical },
    datePublished: article.published,
    dateModified: article.modified ?? article.published,
    inLanguage: 'en',
    ...(article.tags.length > 0 ? { keywords: article.tags.join(', ') } : {}),
    author: publisher,
    publisher
  }
}

/** JSON that is safe inside a <script> element: "<" is escaped so a title can't close the tag */
export const serializeJsonLd = (data: Record<string, unknown>): string =>
  JSON.stringify(data).replace(/</g, '\\u003c')
