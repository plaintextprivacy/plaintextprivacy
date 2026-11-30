import { localizePath } from '@/lib/useLocale'
import { matchesSpanishRoute } from '@/lib/spanishRoutes'

/**
 * The list of routes with a Spanish twin lives in spanishRoutes.ts
 *
 * This list is what lets the site go Spanish one page at a time without
 * dead-ending anyone: links on a Spanish page only point at /es/... when the
 * target route is listed there, otherwise they fall back to the English page,
 * and the language toggle is only offered on pages that are listed
 */
export { SPANISH_ROUTES } from '@/lib/spanishRoutes'

export const hasSpanishRoute = (path: string): boolean =>
    matchesSpanishRoute(localizePath(path, 'en'))