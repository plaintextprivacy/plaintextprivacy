import { Link } from 'react-router-dom'
import { Sparkles, RefreshCw } from 'lucide-react'
import { getFeaturedGuide } from '@/lib/guideMeta'
import { formatMonthYearLocale } from '@/lib/formatDate'
import indexDataEn from '@/data/index.json'
import indexDataEs from '@/data/index.es.json'
import type { GuidesIndex, IndexGuideCard } from '@/types/guide'
import { useUi } from '@/lib/useUi'
import { homeContentEn } from '@/content/homeContent'
import { homeContentEs } from '@/content/homeContent.es'

const content = { en: homeContentEn, es: homeContentEs }
const indexByLocale = { en: indexDataEn as GuidesIndex, es: indexDataEs as GuidesIndex }

export const FeaturedGuideBlurb = () => {
  const { locale, lp } = useUi()
  const { blurb } = content[locale]
  const featured = getFeaturedGuide()
  if (!featured) return null

  const card: IndexGuideCard | undefined = indexByLocale[locale].categories
    .flatMap((c) => c.guides)
    .find((g) => g.slug === featured.slug)
  if (!card) return null

  const Icon = featured.type === 'new' ? Sparkles : RefreshCw
  const label =
    featured.type === 'new'
      ? blurb.newGuide
      : blurb.updated(formatMonthYearLocale(featured.date, locale))

  return (
    <Link
      to={lp(`/guides/${card.slug}`)}
      className='mx-auto mt-6 flex items-start justify-center gap-2 text-center text-body text-text-secondary transition-colors hover:text-accent'
    >
      <Icon size={13} className='mt-[3px] shrink-0 text-accent' />
      <span>
        <span className='font-medium text-text-primary'>{label}:</span>{' '}
        <span className='font-medium'>{card.title}</span>
        {' - '}
        {card.description}
      </span>
    </Link>
  )
}
