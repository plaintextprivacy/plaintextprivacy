import type { Locale } from '@/lib/useLocale'

interface Stat {
  value: string | number
  label: string
  valueColor: string
}

export interface StatsLabels {
  critical: string
  toComplete: string
}

interface StatsStripProps {
  totalMinutes: number
  criticalCount: number
  labels?: StatsLabels
  locale?: Locale
}

const defaultLabels: StatsLabels = {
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
  totalMinutes,
  criticalCount,
  labels = defaultLabels,
  locale = 'en'
}: StatsStripProps) => {
  // no boxes: the numbers carry the emphasis, in color and size
  const stats: Stat[] = [
    { value: criticalCount, label: labels.critical, valueColor: 'text-risk-critical' },
    { value: formatTime(totalMinutes, locale), label: labels.toComplete, valueColor: 'text-accent' }
  ]

  return (
    <div className='mb-8 flex flex-wrap gap-x-14 gap-y-5'>
      {stats.map(({ value, label, valueColor }) => (
        <div key={label}>
          <p className={`text-title-sm font-medium ${valueColor}`}>{value}</p>
          <p className='mt-0.5 text-caption text-text-secondary'>{label}</p>
        </div>
      ))}
    </div>
  )
}
