import { useMemo, useState, useEffect, useRef } from 'react'
import Fuse from 'fuse.js'
import type { IndexGuideCard, IndexCategory } from '@/types/guide'
import indexEn from '@/data/index.json'
import indexEs from '@/data/index.es.json'
import { useLocale, type Locale } from '@/lib/useLocale'

interface FlatCard extends IndexGuideCard {
  categoryLabel: string
  // accent-stripped copies used only for matching, so "pagina" finds "página"
  _title: string
  _description: string
  _tags: string[]
}

export interface TopbarSearchResult {
  slug: string
  title: string
  description: string
  icon: string
  categoryLabel: string
  status: IndexGuideCard['status']
}

const fold = (s: string): string => s.normalize('NFD').replace(/\p{Diacritic}/gu, '')

const buildFuse = (data: unknown): Fuse<FlatCard> => {
  const { categories } = data as { categories: IndexCategory[] }
  const cards: FlatCard[] = categories
    .flatMap(({ label, guides }) => guides.map((guide) => ({ ...guide, categoryLabel: label })))
    .filter(({ status }) => status === 'published')
    .map((card) => ({
      ...card,
      _title: fold(card.title),
      _description: fold(card.description),
      _tags: card.tags.map(fold)
    }))

  return new Fuse<FlatCard>(cards, {
    keys: [
      { name: '_title', weight: 0.5 },
      { name: '_description', weight: 0.3 },
      { name: '_tags', weight: 0.2 }
    ],
    threshold: 0.35,
    ignoreLocation: true,
    minMatchCharLength: 2
  })
}

const fuses: Record<Locale, Fuse<FlatCard>> = {
  en: buildFuse(indexEn),
  es: buildFuse(indexEs)
}

export const useTopbarSearch = () => {
  const locale = useLocale()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const results: TopbarSearchResult[] = useMemo(() => {
    if (query.trim().length < 2) return []
    return fuses[locale].search(fold(query), { limit: 6 }).map(({ item }) => ({
      slug: item.slug,
      title: item.title,
      description: item.description,
      icon: item.icon,
      categoryLabel: item.categoryLabel,
      status: item.status
    }))
  }, [query, locale])

  // open dropdown when there are results, close when query is cleared
  useEffect(() => {
    setOpen(results.length > 0)
  }, [results])

  // close on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleClear = () => {
    setQuery('')
    setOpen(false)
  }

  const handleResultClick = () => {
    setQuery('')
    setOpen(false)
  }

  return {
    query,
    setQuery,
    results,
    open,
    containerRef,
    handleClear,
    handleResultClick
  }
}
