import { useLocation } from 'react-router-dom'

export type Locale = 'en' | 'es'

/**
 * Derives the active locale from the url. This keeps language state
 * entirely in the URL, so a Spanish page is an indexable route (/es/guides/iphone)
 */
export const useLocale = (): Locale => {
  const { pathname } = useLocation()
  return /^\/es(\/|$)/.test(pathname) ? 'es' : 'en'
}

/**
 * Converts a path to its equivalent under the given locale
 *   localizePath('/guides/iphone', 'es') → '/es/guides/iphone'
 *   localizePath('/es/guides/iphone', 'en') → '/guides/iphone'
 *   localizePath('/', 'es') → '/es'
 */
export const localizePath = (path: string, locale: Locale): string => {
  const withoutEsPrefix = path.replace(/^\/es(?=\/|$)/, '') || '/'
  if (locale === 'en') return withoutEsPrefix
  return withoutEsPrefix === '/' ? '/es' : `/es${withoutEsPrefix}`
}
