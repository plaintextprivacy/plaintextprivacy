/**
 * Locale helpers that don't touch React or the router, so the edge Worker can
 * import them. useLocale.ts re-exports everything here
 */
export type Locale = 'en' | 'es'

/** the locale a url pathname belongs to: /es and /es/... are Spanish */
export const localeFromPath = (pathname: string): Locale =>
  /^\/es(\/|$)/.test(pathname) ? 'es' : 'en'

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
