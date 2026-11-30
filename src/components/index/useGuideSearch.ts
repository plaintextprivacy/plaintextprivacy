import { useMemo, useState } from 'react'
import Fuse, { type IFuseOptions } from 'fuse.js'
import type { IndexGuideCard, IndexCategory } from '@/types/guide'
import { getDuration } from '@/lib/guideItemCounts'

interface FlatCard extends IndexGuideCard {
  categoryId: string
  // accent-stripped copies used only for matching, so "contrasenas" finds "contraseñas"
  _title: string
  _description: string
  _tags: string[]
}

const fold = (s: string): string => s.normalize('NFD').replace(/\p{Diacritic}/gu, '')

const fuseOptions: IFuseOptions<FlatCard> = {
  keys: [
    { name: '_title', weight: 0.5 },
    { name: '_description', weight: 0.3 },
    { name: '_tags', weight: 0.2 }
  ],
  threshold: 0.35,
  includeScore: false,
  ignoreLocation: true,
  minMatchCharLength: 2
}

export const useGuideSearch = (categories: IndexCategory[]) => {
  const [query, setQuery] = useState('')
  const [activeCategory, setCategory] = useState('all')

  const allCards: FlatCard[] = useMemo(
    () =>
      categories.flatMap(({ id, guides }) =>
        guides.map((guide) => ({
          ...guide,
          categoryId: id,
          _title: fold(guide.title),
          _description: fold(guide.description),
          _tags: (guide.tags ?? []).map(fold)
        }))
      ),
    [categories]
  )

  const fuse = useMemo(() => new Fuse(allCards, fuseOptions), [allCards])

  const results: FlatCard[] = useMemo(() => {
    const searched: FlatCard[] =
      query.trim().length >= 2 ? fuse.search(fold(query)).map(({ item }) => item) : allCards

    return activeCategory === 'all'
      ? searched
      : searched.filter(({ categoryId }) => categoryId === activeCategory)
  }, [query, activeCategory, allCards, fuse])

  const grouped: IndexCategory[] = useMemo(() => {
    const resultSlugs = new Set(results.map(({ slug }) => slug))

    return categories
      .map((cat) => ({
        ...cat,
        guides: cat.guides.filter(({ slug }) => resultSlugs.has(slug))
      }))
      .filter(({ guides }) => guides.length > 0)
  }, [results, categories])

  const publishedCount = allCards.filter(({ status }) => status === 'published').length
  const totalCount = allCards.length
  const criticalCount = allCards.filter(
    ({ status, risk }) => status === 'published' && risk === 'critical'
  ).length
  const totalMinutes = allCards
    .filter(({ status }) => status === 'published')
    .reduce((sum, { slug }) => sum + (getDuration(slug) ?? 0), 0)

  return {
    query,
    setQuery,
    activeCategory,
    setCategory,
    grouped,
    publishedCount,
    totalCount,
    criticalCount,
    totalMinutes,
    hasResults: grouped.length > 0
  }
}
