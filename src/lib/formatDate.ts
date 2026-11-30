import { formatMonthYear } from '@/lib/guideMeta'
import type { Locale } from '@/lib/useLocale'

/**
 * "YYYY-MM-DD" -> month and year for the given locale.
 * English keeps using formatMonthYear so its output never changes.
 */
export const formatMonthYearLocale = (isoDate: string, locale: Locale): string => {
  if (locale === 'en') return formatMonthYear(isoDate)
  const [year, month] = isoDate.split('-').map(Number)
  return new Date(year, month - 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' })
}
