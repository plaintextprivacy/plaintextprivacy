import { PageLayout } from '@/components/layout/PageLayout'
import { FilterBar } from '@/components/index/FilterBar'
import { SearchInput } from '@/components/index/SearchInput'
import { StatsStrip } from '@/components/index/StatsStrip'
import { CategorySection } from '@/components/index/CategorySection'
import { EmptyState } from '@/components/index/EmptyState'
import { useGuideSearch } from '@/components/index/useGuideSearch'
import indexDataEn from '@/data/index.json'
import indexDataEs from '@/data/index.es.json'
import { useUi } from '@/lib/useUi'
import type { GuidesIndex } from '@/types/guide'
import { PageHeader } from '@/components/layout/PageHeader'

const dataByLocale = {
  en: indexDataEn as GuidesIndex,
  es: indexDataEs as GuidesIndex
}

export const GuidesIndexPage = () => {
  const { locale, t } = useUi()
  const { categories } = dataByLocale[locale]
  const categoryIds = categories.map(({ id }) => id)
  const {
    query,
    setQuery,
    activeCategory,
    setCategory,
    grouped,
    publishedCount,
    totalCount,
    criticalCount,
    totalMinutes,
    hasResults
  } = useGuideSearch(categories)

  return (
    <PageLayout>
      <PageHeader eyebrow={t.index.eyebrow} title={t.index.title} description={t.index.description}>
        <div className='overflow-x-auto -mx-6 px-6'>
          <FilterBar
            categories={categoryIds}
            active={activeCategory}
            allLabel={t.index.allFilter}
            categoryNames={t.guide.categoryNames}
            onChange={(cat) => {
              setCategory(cat)
              if (query) setQuery('')
            }}
          />
        </div>
      </PageHeader>

      <main className='mx-auto max-w-5xl px-6 py-8'>
        <StatsStrip
          published={publishedCount}
          total={totalCount}
          totalMinutes={totalMinutes}
          criticalCount={criticalCount}
          labels={t.index.stats}
          locale={locale}
        />

        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder={t.search.placeholder}
          clearLabel={t.search.clear}
        />

        {hasResults ? (
          grouped.map((category) => <CategorySection key={category.id} category={category} />)
        ) : (
          <EmptyState
            query={query}
            onClear={() => setQuery('')}
            title={t.index.emptyTitle(query)}
            hint={t.index.emptyHint}
            clearLabel={t.search.clear}
          />
        )}
      </main>
    </PageLayout>
  )
}
