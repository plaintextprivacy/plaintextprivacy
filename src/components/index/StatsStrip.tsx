import type { Locale } from '@/lib/useLocale'

interface Stat {
  value: string | number
  label: string
  accent?: boolean
}

export interface StatsLabels {
  published: string
  inProgress: string
  critical: string
  toComplete: string
}

interface StatsStripProps {
  published: number
  total: number
  totalMinutes: number
  criticalCount: number
  labels?: StatsLabels
  locale?: Locale
}

const defaultLabels: StatsLabels = {
  published: 'Guides published',
  inProgress: 'In progress',
  critical: 'Critical priority guides',
  toComplete: 'To complete all published'
}

const formatTime = (minutes: number, locale: Locale): string => {
  if (minutes === 0) return '—'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (locale === 'es') {
    if (h === 0) return `~${m} min`
    if (m === 0) return `~${h} h`
    return `~${h} h ${m} min`
  }
  if (h === 0) return `~${m}m`
  if (m === 0) return `~${h}h`
  return `~${h}h ${m}m`
}

export const StatsStrip = ({
  published,
  total,
  totalMinutes,
  criticalCount,
  labels = defaultLabels,
  locale = 'en'
}: StatsStripProps) => {
  const inProgress = total - published

  const stats: Stat[] = [
    { value: published, label: labels.published, accent: true },
    { value: inProgress, label: labels.inProgress },
    { value: criticalCount, label: labels.critical },
    { value: formatTime(totalMinutes, locale), label: labels.toComplete }
  ]

  return (
    <div className='mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4'>
      {stats.map(({ value, label, accent }) => (
        <div
          key={label}
          className='rounded-lg border border-default bg-bg-secondary px-4 py-3.5 text-center'
        >
          <p
            className={`text-heading-lg font-medium ${accent ? 'text-risk-low' : 'text-text-primary'}`}
          >
            {value}
          </p>
          <p className='mt-0.5 text-caption text-text-secondary'>{label}</p>
        </div>
      ))}
    </div>
  )
}
