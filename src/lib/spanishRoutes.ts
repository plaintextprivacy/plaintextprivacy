/**
 * Routes that have a Spanish (/es/...) twin in App.tsx.
 *
 * This file must stay free of imports: vite.config.ts reads it to build the
 * sitemap, and the config is loaded before the '@' alias exists.
 *
 * An entry ending in '/' matches everything beneath it ('/guides/' covers
 * /guides/:slug). Add a route here at the same time as you add its /es/ twin
 * to App.tsx. Leave '/privacy' off until the Spanish policy has been reviewed.
 */
export const SPANISH_ROUTES = [
  '/privacy',
  '/risk-profile',
  '/guides/',
  '/about',
  '/help',
  '/resources',
  '/guides',
  '/'
] as const

const isPrefixRoute = (route: string): boolean => route.length > 1 && route.endsWith('/')

/** true when `path` (english form, no /es prefix) has a Spanish twin */
export const matchesSpanishRoute = (path: string): boolean =>
  SPANISH_ROUTES.some((route) => (isPrefixRoute(route) ? path.startsWith(route) : path === route))

/** the fixed pages (not prefix entries) as their /es/... urls, e.g. '/es', '/es/about' */
export const spanishStaticPaths = (): string[] =>
  SPANISH_ROUTES.filter((route) => !isPrefixRoute(route)).map((route) =>
    route === '/' ? '/es' : `/es${route}`
  )
