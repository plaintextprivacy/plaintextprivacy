import type { PageMeta } from '@/lib/seo'
import { articleJsonLd, serializeJsonLd } from '@/lib/jsonLd'

/**
 * Pure helpers for the edge Worker: turn a page's meta into the <head> tags
 * to inject, and list the tags in index.html that the injected ones replace
 *
 * Injected tags that change per route carry data-seo, the same marker
 * usePageMeta uses, so once the app boots it takes them over (rebuilds them on
 * navigation) instead of adding duplicates
 */

const esc = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** tags already in index.html that renderHeadTags provides again */
export const REPLACED_SELECTORS = [
  'meta[name="description"]',
  'link[rel="canonical"]',
  'meta[name="robots"]',
  'meta[property="og:title"]',
  'meta[property="og:description"]',
  'meta[property="og:url"]',
  'meta[property="og:locale"]',
  'meta[property="og:type"]',
  'meta[name="twitter:title"]',
  'meta[name="twitter:description"]'
] as const

export const renderHeadTags = (meta: PageMeta): string => {
  const tags: string[] = [
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<link rel="canonical" href="${esc(meta.canonical)}" />`
  ]
  for (const { hreflang, href } of meta.alternates) {
    tags.push(`<link rel="alternate" hreflang="${esc(hreflang)}" href="${esc(href)}" data-seo />`)
  }
  if (meta.noindex) tags.push('<meta name="robots" content="noindex, follow" data-seo />')
  tags.push(
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${esc(meta.canonical)}" />`,
    `<meta property="og:locale" content="${esc(meta.ogLocale)}" />`,
    `<meta property="og:type" content="${meta.article ? 'article' : 'website'}" />`
  )
  if (meta.ogAlternateLocale) {
    tags.push(
      `<meta property="og:locale:alternate" content="${esc(meta.ogAlternateLocale)}" data-seo />`
    )
  }
  tags.push(
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`
  )
  const { article } = meta
  if (article) {
    tags.push(
      `<meta property="article:published_time" content="${esc(article.published)}" data-seo />`
    )
    if (article.modified) {
      tags.push(
        `<meta property="article:modified_time" content="${esc(article.modified)}" data-seo />`
      )
    }
    for (const tag of article.tags) {
      tags.push(`<meta property="article:tag" content="${esc(tag)}" data-seo />`)
    }
    const jsonLd = articleJsonLd(meta)
    if (jsonLd) {
      tags.push(`<script type="application/ld+json" data-seo>${serializeJsonLd(jsonLd)}</script>`)
    }
  }
  return tags.join('\n  ')
}
