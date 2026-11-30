import { useParams, Navigate } from 'react-router-dom'
import type { AnyGuide } from '@/types/guide'
import { ChecklistLayout } from '@/components/guide/ChecklistLayout'
import { PageLayout } from '@/components/layout/PageLayout'
import { useLocale, localizePath } from '@/lib/useLocale'

/**
 * eager import all guide JSON files, one glob per locale
 * the key is the slug used in the url: /guides/[slug] or /es/guides/[slug]
 */
const guideModulesEn = import.meta.glob<{ default: AnyGuide }>('../data/guides/*.json', {
  eager: true
})
const guideModulesEs = import.meta.glob<{ default: AnyGuide }>('../data/guides-es/*.json', {
  eager: true
})

const buildGuideMap = (
    modules: Record<string, { default: AnyGuide }>,
    dir: string
): Record<string, AnyGuide> => {
  const map: Record<string, AnyGuide> = {}
  for (const [path, mod] of Object.entries(modules)) {
    const slug = path.replace(dir, '').replace('.json', '')
    map[slug] = mod.default
  }
  return map
}

const guideMapEn = buildGuideMap(guideModulesEn, '../data/guides/')
const guideMapEs = buildGuideMap(guideModulesEs, '../data/guides-es/')

export const GuidePage = () => {
  const { slug = '' } = useParams<{ slug: string }>()
  const locale = useLocale()

  // prefer the Spanish guide when it exists, otherwise fall back to English
  const spanishGuide = locale === 'es' ? guideMapEs[slug] : undefined
  const guide = spanishGuide ?? guideMapEn[slug]
  // an /es/ url showing the English guide: mark the guide body as English
  const contentLang = locale === 'es' && !spanishGuide ? 'en' : undefined

  if (!guide) return <Navigate to={localizePath('/guides', locale)} replace />

  return (
      <PageLayout>
        <ChecklistLayout guide={guide} contentLang={contentLang} />
      </PageLayout>
  )
}