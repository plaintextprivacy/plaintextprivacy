import { useLocation } from 'react-router-dom'

export type Locale = 'en' | 'es'

/**
 * Derives the active locale from the url. This keeps language state
 * in the url, so a Spanish page is an indexable route (/es/guides/iphone)
 */
export const localeFromPath = (pathname: string): Locale =>
    /^\/es(\/|$)/.test(pathname) ? 'es' : 'en'

export const useLocale = (): Locale => {
  const { pathname } = useLocation()
  return localeFromPath(pathname)
}

/**
 * Converts a path to its equivalent under the given locale
 *   localizePath('/guides/iphone', 'es') → '/es/guides/iphone'
 *   localizePath('/es/guides/iphone', 'en') → '/guides/iphone'
 *   localizePath('/', 'es') → '/es'
 * Used for internal links (so a Spanish page's "browse all guides" link
 * stays on /es/*) and for the language toggle itself
 */
export const localizePath = (path: string, locale: Locale): string => {
  const withoutEsPrefix = path.replace(/^\/es(?=\/|$)/, '') || '/'
  if (locale === 'en') return withoutEsPrefix
  return withoutEsPrefix === '/' ? '/es' : `/es${withoutEsPrefix}`
}