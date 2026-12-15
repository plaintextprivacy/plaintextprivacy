import { Link } from 'react-router-dom'
import type { IndexGuideCard } from '@/types/guide'
import { RiskBadge } from '@/components/guide/RiskBadge'
import { getIcon, formatDuration } from '@/lib/iconMap'
import { getItemCount, getDuration } from '@/lib/guideItemCounts'
import { useUi } from '@/lib/useUi'

interface GuideCardProps {
  card: IndexGuideCard
}

export const GuideCard = ({ card }: GuideCardProps) => {
  const { locale, t, lp } = useUi()
  const { slug, title, description, icon, risk, status } = card
  const isPublished = status === 'published'
  // pending cards are dimmed, except the "coming soon" badge which has to stay easy to see
  const dim = isPublished ? '' : 'opacity-60'

  const Inner = () => (
    <div
      className={`flex h-full flex-col gap-2.5 rounded-[10px] border p-4 transition-all ${
        isPublished
          ? 'border-border-default bg-bg-secondary hover:border-accent hover:-translate-y-px cursor-pointer'
          : 'border-border-default bg-bg-secondary cursor-default'
      }`}
    >
      <div className='flex items-start justify-between gap-2'>
        <span className={`flex w-6 items-center justify-center ${dim}`}>
          {getIcon(icon, { size: 18 })}
        </span>
        <p className={`grow text-sm font-medium leading-snug text-text-primary ${dim}`}>{title}</p>
        <div className='flex flex-wrap justify-end gap-1.5'>
          {isPublished ? (
            <RiskBadge risk={risk} label={t.risk[risk]} />
          ) : (
            <span className='rounded bg-pending-bg px-1.5 py-[3px] text-micro font-medium text-pending'>
              {t.index.status.comingSoon}
            </span>
          )}
        </div>
      </div>

      <p className={`flex-1 text-label leading-relaxed text-text-secondary ${dim}`}>
        {description}
      </p>

      <div className='flex items-center justify-between'>
        <span className={`text-caption text-text-tertiary ${dim}`}>
          {getItemCount(slug) !== undefined
            ? t.guide.itemCount(getItemCount(slug)!)
            : getDuration(slug) !== undefined
              ? formatDuration(getDuration(slug)!, locale)
              : ''}
        </span>
        {isPublished && (
          <span className='text-micro text-accent opacity-0 transition-opacity group-hover:opacity-100'>
            →
          </span>
        )}
      </div>
    </div>
  )

  if (!isPublished)
    return (
      <div>
        <Inner />
      </div>
    )

  return (
    <Link to={lp(`/guides/${slug}`)} className='group block h-full'>
      <Inner />
    </Link>
  )
}
