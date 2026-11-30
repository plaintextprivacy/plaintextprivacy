import { localeFromPath, localizePath } from '@/lib/useLocale'
import type { Locale } from '@/lib/useLocale'
import { matchesSpanishRoute } from '@/lib/spanishRoutes'
import { seoContentEn } from '@/content/seoContent'
import { seoContentEs } from '@/content/seoContent.es'
import type { SeoContent } from '@/content/seoContent'

export const SITE_ORIGIN = 'https://plaintextprivacy.org'

interface GuideText {
  title?: string
  subtitle?: string
}

const guidesEn = import.meta.glob<GuideText>('../data/guides/*.json', {
  eager: true,
  import: 'default'
})
const guidesEs = import.meta.glob<GuideText>('../data/guides-es/*.json', {
  eager: true,
  import: 'default'
})

const slugMap = (modules: Record<string, GuideText>): Record<string, GuideText> =>
    Object.fromEntries(
        Object.entries(modules).map(([path, guide]) => [
          path.slice(path.lastIndexOf('/') + 1).replace('.json', ''),
          guide
        ])
    )

const guideTextEn = slugMap(guidesEn)
const guideTextEs = slugMap(guidesEs)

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

  const guideMatch = basePath.match(/^\/guides\/([^/]+)$/)
  if (guideMatch) {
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
        alternates.length > 0 ? OG_LOCALE[textLocale === 'en' ? 'es' : 'en'] : undefined
  }
}