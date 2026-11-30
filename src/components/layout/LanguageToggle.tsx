import { Link, useLocation } from 'react-router-dom'
import { Languages } from 'lucide-react'
import { useLocale, localizePath } from '@/lib/useLocale'
import type { Locale } from '@/lib/useLocale'
import { hasSpanishRoute } from '@/lib/localeRoutes'

const LANGUAGE_NAMES: Record<Locale, string> = { en: 'English', es: 'Español' }

interface LanguageToggleProps {
  onNavigate?: () => void
}

export const LanguageToggle = ({ onNavigate }: LanguageToggleProps) => {
  const { pathname, search, hash } = useLocation()
  const locale = useLocale()
  const target: Locale = locale === 'es' ? 'en' : 'es'

  // only offer Spanish on pages that have a Spanish route
  if (target === 'es' && !hasSpanishRoute(pathname)) return null

  return (
    <Link
      to={`${localizePath(pathname, target)}${search}${hash}`}
      lang={target}
      hrefLang={target}
      onClick={onNavigate}
      className='inline-flex items-center gap-1.5 text-body-md text-text-secondary transition-colors hover:text-text-primary'
    >
      <Languages size={14} aria-hidden='true' />
      {LANGUAGE_NAMES[target]}
    </Link>
  )
}
