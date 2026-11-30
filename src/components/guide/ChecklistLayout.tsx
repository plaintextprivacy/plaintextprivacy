import { Link } from 'react-router-dom'
import type { ChecklistGuide, GuidesIndex } from '@/types/guide'
import { Sidebar } from '@/components/layout/Sidebar'
import { ProgressBar } from './ProgressBar'
import { ContextBox } from './ContextBox'
import { ChecklistItem } from './ChecklistItem'
import { useActiveSection } from './useActiveSection'
import { useProgress } from './useProgress'
import { getCategoryIcon, formatDuration } from '@/lib/iconMap'
import indexDataEn from '@/data/index.json'
import indexDataEs from '@/data/index.es.json'
import { useUi } from '@/lib/useUi'
import type { Locale } from '@/lib/useLocale'
import { Download } from 'lucide-react'
import { getGuideDates, formatMonthYear } from '@/lib/guideMeta'
import { ComparisonTable } from './ComparisonTable'

const CATEGORIES_BY_LOCALE = {
  en: (indexDataEn as GuidesIndex).categories,
  es: (indexDataEs as GuidesIndex).categories
}

const getRelatedGuides = (
    locale: Locale,
    slug: string,
    category: string,
    toLink: (path: string) => string
) => {
  const cat = CATEGORIES_BY_LOCALE[locale].find((c) => c.id === category)
  if (!cat) return []
  return cat.guides
      .filter((g) => g.slug !== slug && g.status === 'published')
      .map((g) => ({ label: g.title, href: toLink(`/guides/${g.slug}`) }))
}

// english keeps using formatMonthYear as is; other locales format with Intl
const formatUpdated = (isoDate: string, locale: Locale): string => {
  if (locale === 'en') return formatMonthYear(isoDate)
  const [year, month] = isoDate.split('-').map(Number)
  return new Date(year, month - 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' })
}

interface ChecklistLayoutProps {
  guide: ChecklistGuide
  /** set when the guide text is in a different language than the page chrome */
  contentLang?: Locale
}

const sectionRiskColor: Record<string, string> = {
  critical: 'text-risk-critical',
  high: 'text-risk-high',
  medium: 'text-risk-medium',
  low: 'text-risk-low'
}

export const ChecklistLayout = ({ guide, contentLang }: ChecklistLayoutProps) => {
  const { title, subtitle, meta, context, warning, sections } = guide
  const dates = getGuideDates(guide.slug)
  const { t, lp, locale } = useUi()

  const allItems = sections.flatMap(({ items }) => items)
  const total = allItems.length

  const { checkedIds, isChecked, setChecked } = useProgress(guide.slug)

  const sectionIds = sections.map(({ id }) => id)
  const activeSectionId = useActiveSection(sectionIds)

  const handleCheck = (id: string, checked: boolean) => {
    setChecked(id, checked)
  }

  const sidebarLinks = sections.map(({ id, label, risk }) => ({ id, label, risk }))

  const scrollToSection = (id: string) => {
    document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
      <div className='mx-auto w-full max-w-6xl'>
        <div className='flex min-h-[calc(100vh-48px)] items-start'>
          <Sidebar
              links={sidebarLinks}
              activeId={activeSectionId}
              relatedLinks={getRelatedGuides(locale, guide.slug, guide.category, lp)}
              onLinkClick={scrollToSection}
          />

          <main className='flex-1 min-w-0 px-4 sm:px-8 pb-16 pt-8' lang={contentLang}>
            <div className='w-full max-w-[700px] mx-auto'>
              <Link
                  to={lp('/guides')}
                  className='mb-4 inline-flex items-center gap-1 text-micro text-text-secondary hover:text-accent transition-colors'
              >
                {t.guide.allGuides}
              </Link>

              {/* mobile nav — hidden on lg+ where sidebar is visible */}
              {sidebarLinks.length > 0 && (
                  <div className='lg:hidden mb-6 overflow-x-auto'>
                    <div className='flex gap-2 pb-2'>
                      {sidebarLinks.map(({ id, label, risk }) => (
                          <button
                              key={id}
                              onClick={() => scrollToSection(id)}
                              className={[
                                'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-caption transition-all',
                                activeSectionId === id
                                    ? 'border-accent bg-accent-muted text-accent'
                                    : 'border-default text-text-secondary hover:border-accent hover:text-accent'
                              ].join(' ')}
                          >
                      <span
                          className={`h-[5px] w-[5px] rounded-full bg-${risk === 'critical' ? 'risk-critical' : risk === 'high' ? 'risk-high' : risk === 'medium' ? 'accent' : 'risk-low'}`}
                      />
                            {label}
                          </button>
                      ))}
                    </div>
                  </div>
              )}

              <div className='mb-8 border-b border-default pb-6'>
              <span className='mb-3 inline-flex items-center gap-1.5 rounded-full bg-accent-muted px-2.5 py-1 text-caption font-medium text-accent'>
                {getCategoryIcon(guide.category)}{' '}
                {t.guide.categoryNames[guide.category] ??
                    guide.category.charAt(0).toUpperCase() + guide.category.slice(1)}
              </span>
                <h1 className='mb-2.5 text-heading-sm font-medium text-text-primary'>{title}</h1>
                <p className='mb-4 text-label leading-relaxed text-text-secondary'>{subtitle}</p>
                <div className='flex flex-wrap items-center gap-x-2 gap-y-1 text-micro text-text-primary'>
                  {/* TODO PDFs are only generated in English for now */}
                  {locale === 'en' && (
                      <a
                          href={`/pdfs/${guide.slug}.pdf`}
                          download
                          className='inline-flex items-center gap-1.5 rounded-lg border border-border-default px-3 py-1.5 text-caption transition-colors hover:border-accent hover:text-accent'
                      >
                        <Download size={13} />
                        {t.guide.downloadPdf}
                      </a>
                  )}
                  {meta.timeMinutes && <span>{formatDuration(meta.timeMinutes, locale)}</span>}
                  {total > 0 && (
                      <>
                        <span aria-hidden='true'>·</span>
                        <span>{t.guide.itemCount(total)}</span>
                      </>
                  )}
                  {dates?.updated && (
                      <>
                        <span aria-hidden='true'>·</span>
                        <span>{t.guide.updated(formatUpdated(dates.updated, locale))}</span>
                      </>
                  )}
                  {meta.platforms?.map((p) => (
                      <span key={p} className='flex items-center gap-2'>
                    <span aria-hidden='true'>·</span>
                    <span>{p}</span>
                  </span>
                  ))}
                </div>
              </div>

              <ProgressBar completed={checkedIds.size} total={total} />

              {context && (
                  <ContextBox title={context.title} body={context.body} body2={context.body2} />
              )}
              {warning && (
                  <ContextBox title={t.guide.important} body={warning.body} variant='warning' />
              )}

              {guide.comparisonTable && <ComparisonTable table={guide.comparisonTable} />}

              {sections.map(({ id, label, risk, items }) => (
                  <section key={id} id={`section-${id}`} className='mb-7'>
                    <div className='mb-2.5 flex items-center gap-2'>
                  <span
                      className={`text-body font-medium uppercase tracking-wide ${sectionRiskColor[risk]}`}
                  >
                    ●
                  </span>
                      <h2 className='text-body font-medium uppercase tracking-wide text-text-secondary'>
                        {label}
                      </h2>
                      <div className='h-px flex-1 bg-border-default' />
                    </div>

                    {items.map((item) => (
                        <ChecklistItem
                            key={item.id}
                            item={item}
                            initialChecked={isChecked(item.id)}
                            onChange={(checked) => handleCheck(item.id, checked)}
                            labels={t.checklistItem}
                            riskLabels={t.risk}
                        />
                    ))}
                  </section>
              ))}
            </div>
          </main>
        </div>
      </div>
  )
}