import { useLocale, localizePath } from '@/lib/useLocale'
import type { Locale } from '@/lib/useLocale'
import { hasSpanishRoute } from '@/lib/localeRoutes'
import { uiEn } from '@/content/ui'
import type { UiStrings } from '@/content/ui'
import { uiEs } from '@/content/ui.es'

const UI_BY_LOCALE: Record<Locale, UiStrings> = { en: uiEn, es: uiEs }

/**
 * One hook for everything a shared component needs to be locale-aware:
 *   t        the ui strings for the current locale
 *   lp       builds an internal link; stays in Spanish only when that page
 *            has a Spanish route (see localeRoutes.ts)
 *   locale   the current locale
 */
export const useUi = () => {
  const locale = useLocale()

  const lp = (path: string): string =>
    locale === 'es' && hasSpanishRoute(path) ? localizePath(path, 'es') : localizePath(path, 'en')

  return { locale, t: UI_BY_LOCALE[locale], lp }
}
