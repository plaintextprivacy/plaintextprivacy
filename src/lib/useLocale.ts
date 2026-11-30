import { useLocation } from 'react-router-dom'
import { localeFromPath } from '@/lib/localePath'
import type { Locale } from '@/lib/localePath'

export type { Locale }
export { localeFromPath, localizePath } from '@/lib/localePath'

/**
 * Derives the active locale from the url. This keeps language state
 * in the url, so a Spanish page is an indexable route (/es/guides/iphone)
 */
export const useLocale = (): Locale => {
  const { pathname } = useLocation()
  return localeFromPath(pathname)
}
