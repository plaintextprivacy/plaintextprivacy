import { localizePath } from '@/lib/useLocale'

/**
 * Routes that have a Spanish (/es/...) twin in App.tsx.
 *
 * This list is what lets the site go Spanish one page at a time without
 * dead-ending anyone: links on a Spanish page only point at /es/... when the
 * target route is listed here, otherwise they fall back to the English page,
 * and the language toggle is only offered on pages that are listed.
 *
 * An entry ending in '/' matches everything beneath it
 * ('/guides/' covers /guides/:slug). Add a route here at the same time as
 * you add its /es/ twin to App.tsx.
 *
 * Add these as each page gets translated:
 *   '/', '/guides'
 * TODO Leave '/privacy' off until the Spanish policy has been reviewed.
 */
export const SPANISH_ROUTES = [
  '/risk-profile',
  '/guides/',
  '/about',
  '/help',
  '/resources'
] as const

export const hasSpanishRoute = (path: string): boolean => {
  const base = localizePath(path, 'en')
  return SPANISH_ROUTES.some((route) =>
    route.endsWith('/') ? base.startsWith(route) : base === route
  )
}
