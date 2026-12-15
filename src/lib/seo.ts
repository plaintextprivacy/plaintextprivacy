import { localeFromPath, localizePath } from '@/lib/localePath'
import type { Locale } from '@/lib/localePath'
import { matchesSpanishRoute } from '@/lib/spanishRoutes'
import { getPost } from '@/lib/blog'
import { seoContentEn } from '@/content/seoContent'
import { seoContentEs } from '@/content/seoContent.es'
import type { SeoContent } from '@/content/seoContent'

export const SITE_ORIGIN = 'https://plaintextprivacy.org'

interface GuideText {
  title?: string
  subtitle?: string
}

// Only the title and subtitle are pulled out of each guide, because this
// module is also bundled into the edge worker, which shouldn't carry every step of every guide
const titlesEn = import.meta.glob<string>('../data/guides/*.json', { eager: true, import: 'title' })
const subtitlesEn = import.meta.glob<string>('../data/guides/*.json', {
  eager: true,
  import: 'subtitle'
})
const titlesEs = import.meta.glob<string>('../data/guides-es/*.json', {
  eager: true,
  import: 'title'
})
const subtitlesEs = import.meta.glob<string>('../data/guides-es/*.json', {
  eager: true,
  import: 'subtitle'
})

const slugOf = (path: string): string => path.slice(path.lastIndexOf('/') + 1).replace('.json', '')

const slugMap = (
  titles: Record<string, string>,
  subtitles: Record<string, string>
): Record<string, GuideText> =>
  Object.fromEntries(
    Object.entries(titles).map(([path, title]) => [
      slugOf(path),
      { title, subtitle: subtitles[path] }
    ])
  )

const guideTextEn = slugMap(titlesEn, subtitlesEn)
const guideTextEs = slugMap(titlesEs, subtitlesEs)

/** slugs that have a Spanish translation file */
export const translatedGuideSlugs = (): string[] => Object.keys(guideTextEs)

const CONTENT: Record<Locale, SeoContent> = { en: seoContentEn, es: seoContentEs }

export interface PageMeta {
  title: string
  description: string
  canonical: string
  alternates: Array<{ hreflang: string; href: string }>
  noindex: boolean
  locale: Locale
  ogLocale: string
  ogAlternateLocale?: string
  /** set for blog posts: what the page is, for Open Graph and structured data */
  article?: ArticleMeta
}

export interface ArticleMeta {
  headline: string
  /** YYYY-MM-DD */
  published: string
  /** YYYY-MM-DD */
  modified?: string
  tags: string[]
}

/** shorten to a search-result-sized description without cutting a word in half */
export const truncateDescription = (text: string, max = 160): string => {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

const normalize = (pathname: string): string =>
  pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname

const url = (path: string): string => `${SITE_ORIGIN}${path === '/' ? '/' : path}`

const OG_LOCALE: Record<Locale, string> = { en: 'en_US', es: 'es_LA' }

/**
 * Everything the <head> needs for a url, or null for urls that aren't pages
 *
 * The rules for search:
 *  - a page with a Spanish twin lists both versions as hreflang alternates
 *    (plus x-default pointing at English)
 *  - an /es/ url that falls back to English content is noindex and points its
 *    canonical at the English page, so it can't compete with or duplicate the English one
 */
export const getPageMeta = (rawPathname: string): PageMeta | null => {
  const pathname = normalize(rawPathname)
  const locale = localeFromPath(pathname)
  const basePath = localizePath(pathname, 'en')
  const esPath = localizePath(basePath, 'es')

  let translated: boolean
  let text: { title: string; description: string }
  let textLocale: Locale = locale
  let article: ArticleMeta | undefined

  const guideMatch = basePath.match(/^\/guides\/([^/]+)$/)
  const postMatch = basePath.match(/^\/blog\/([^/]+)$/)
  if (postMatch) {
    // blog posts are English only, so an /es/ url for one gets the same noindex fallback as any
    // other page without a Spanish twin
    const post = getPost(postMatch[1])
    if (!post) return null
    translated = false
    textLocale = 'en'
    text = { title: post.title, description: truncateDescription(post.description) }
    article = {
      headline: post.title,
      published: post.date,
      modified: post.updated,
      tags: post.tags
    }
  } else if (guideMatch) {
    const slug = guideMatch[1]
    const en = guideTextEn[slug]
    if (!en) return null
    translated = slug in guideTextEs
    // an untranslated /es/ guide shows English content, so describe it in English
    textLocale = locale === 'es' && translated ? 'es' : 'en'
    const source = textLocale === 'es' ? guideTextEs[slug] : en
    const content = CONTENT[textLocale]
    text = {
      title: content.guideTitle(source.title ?? slug),
      description: truncateDescription(source.subtitle ?? '')
    }
  } else {
    const page = CONTENT.en.pages[basePath]
    if (!page) return null
    translated = matchesSpanishRoute(basePath)
    textLocale = locale === 'es' && translated ? 'es' : 'en'
    text = CONTENT[textLocale].pages[basePath]
  }

  const siteName = CONTENT[textLocale].siteName
  const title = basePath === '/' ? `${siteName}: ${text.title}` : `${text.title} | ${siteName}`

  const fallbackOnSpanishUrl = locale === 'es' && !translated

  const selfPath = fallbackOnSpanishUrl ? basePath : pathname
  const alternates =
    translated && !fallbackOnSpanishUrl
      ? [
          { hreflang: 'en', href: url(basePath) },
          { hreflang: 'es', href: url(esPath) },
          { hreflang: 'x-default', href: url(basePath) }
        ]
      : []

  return {
    title,
    description: text.description,
    canonical: url(selfPath),
    alternates,
    noindex: fallbackOnSpanishUrl,
    locale: textLocale,
    ogLocale: OG_LOCALE[textLocale],
    ogAlternateLocale:
      alternates.length > 0 ? OG_LOCALE[textLocale === 'en' ? 'es' : 'en'] : undefined,
    ...(article ? { article } : {})
  }
}
