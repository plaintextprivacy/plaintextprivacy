import { describe, it, expect, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { render, cleanup } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { getPageMeta, truncateDescription, translatedGuideSlugs, SITE_ORIGIN } from '@/lib/seo'
import { usePageMeta } from '@/lib/usePageMeta'
import { SPANISH_ROUTES, spanishStaticPaths } from '@/lib/spanishRoutes'

const englishSlugs = Object.keys(import.meta.glob('../data/guides/*.json')).map((p) =>
    p.slice(p.lastIndexOf('/') + 1).replace('.json', '')
)

describe('getPageMeta', () => {
  it('english home has hreflang alternates and is indexable', () => {
    const m = getPageMeta('/')!
    expect(m.canonical).toBe(`${SITE_ORIGIN}/`)
    expect(m.noindex).toBe(false)
    expect(m.alternates).toEqual([
      { hreflang: 'en', href: `${SITE_ORIGIN}/` },
      { hreflang: 'es', href: `${SITE_ORIGIN}/es` },
      { hreflang: 'x-default', href: `${SITE_ORIGIN}/` }
    ])
    expect(m.title).toContain('Plaintext Privacy')
  })

  it('spanish home is its own canonical, in Spanish, with the same alternates', () => {
    const m = getPageMeta('/es')!
    expect(m.canonical).toBe(`${SITE_ORIGIN}/es`)
    expect(m.locale).toBe('es')
    expect(m.title).toContain('Guías')
    expect(m.alternates.map((a) => a.hreflang)).toEqual(['en', 'es', 'x-default'])
    expect(m.ogLocale).toBe('es_LA')
  })

  it('an English guide with no Spanish twin has no alternates and stays indexable', () => {
    const slug = englishSlugs.find((s) => !translatedGuideSlugs().includes(s))
    if (!slug) return // every guide is translated
    const m = getPageMeta(`/guides/${slug}`)!
    expect(m.alternates).toEqual([])
    expect(m.noindex).toBe(false)
  })

  it('translated guides are alternates of each other', () => {
    const slug = translatedGuideSlugs()[0]
    expect(slug).toBeTruthy()
    const en = getPageMeta(`/guides/${slug}`)!
    expect(en.alternates.find((a) => a.hreflang === 'es')?.href).toBe(
        `${SITE_ORIGIN}/es/guides/${slug}`
    )
    const es = getPageMeta(`/es/guides/${slug}`)!
    expect(es.noindex).toBe(false)
    expect(es.canonical).toBe(`${SITE_ORIGIN}/es/guides/${slug}`)
    expect(es.locale).toBe('es')
    expect(es.description.length).toBeLessThanOrEqual(160)
  })

  it('an untranslated /es/ guide is noindex, canonical to English, described in English', () => {
    const slug = englishSlugs.find((s) => !translatedGuideSlugs().includes(s))
    if (!slug) return // every guide is translated
    const m = getPageMeta(`/es/guides/${slug}`)!
    expect(m.noindex).toBe(true)
    expect(m.canonical).toBe(`${SITE_ORIGIN}/guides/${slug}`)
    expect(m.alternates).toEqual([])
    expect(m.locale).toBe('en')
  })

  it('the English-only blog has no Spanish twin: /es/blog is noindex and canonical to English', () => {
    const m = getPageMeta('/es/blog')!
    expect(m.noindex).toBe(true)
    expect(m.canonical).toBe(`${SITE_ORIGIN}/blog`)
    expect(m.alternates).toEqual([])
    expect(m.locale).toBe('en')
  })

  it('ignores trailing slashes and unknown routes', () => {
    expect(getPageMeta('/guides/')!.canonical).toBe(`${SITE_ORIGIN}/guides`)
    expect(getPageMeta('/nope')).toBeNull()
    expect(getPageMeta('/guides/does-not-exist')).toBeNull()
  })
})

describe('truncateDescription', () => {
  it('leaves short text alone and cuts long text at a word boundary', () => {
    expect(truncateDescription('short text')).toBe('short text')
    const long = 'word '.repeat(60)
    const out = truncateDescription(long)
    expect(out.length).toBeLessThanOrEqual(160)
    expect(out.endsWith('…')).toBe(true)
    expect(out).not.toMatch(/wor…$/)
  })
})

describe('Spanish routes stay in sync with App.tsx', () => {
  it('every Spanish static route has a live /es/ <Route>', () => {
    const app = readFileSync(join(__dirname, '../App.tsx'), 'utf-8')
    const live = app.replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    for (const path of spanishStaticPaths()) {
      expect(live, `missing <Route path='${path}'>`).toContain(`path='${path}'`)
    }
    if (SPANISH_ROUTES.some((r) => r === '/guides/')) {
      expect(live).toContain("path='/es/guides/:slug'")
    }
  })
})

describe('usePageMeta', () => {
  afterEach(() => {
    cleanup()
    document.head.innerHTML = ''
  })

  const Probe = ({ then }: { then?: string }) => {
    usePageMeta()
    const navigate = useNavigate()
    useEffect(() => {
      if (then) navigate(then)
    }, [then, navigate])
    return null
  }
  const at = (path: string, then?: string) =>
      render(
          <MemoryRouter initialEntries={[path]}>
            <Probe then={then} />
          </MemoryRouter>
      )
  const q = (sel: string) => document.head.querySelector(sel)

  it('writes title, description, canonical, hreflang and og tags', () => {
    at('/es/about')
    expect(document.title).toContain('Acerca de')
    expect(q('meta[name="description"]')?.getAttribute('content')).toBeTruthy()
    expect(q('link[rel="canonical"]')?.getAttribute('href')).toBe(`${SITE_ORIGIN}/es/about`)
    expect(document.head.querySelectorAll('link[rel="alternate"][hreflang]')).toHaveLength(3)
    expect(q('meta[property="og:locale"]')?.getAttribute('content')).toBe('es_LA')
    expect(q('meta[name="robots"]')).toBeNull()
  })

  it('adds noindex for fallback pages and removes it (and hreflang) on the next route', () => {
    const slug = englishSlugs.find((s) => !translatedGuideSlugs().includes(s))
    if (!slug) return
    at(`/es/guides/${slug}`, '/about')
    expect(q('meta[name="robots"]')).toBeNull()
    expect(q('link[rel="canonical"]')?.getAttribute('href')).toBe(`${SITE_ORIGIN}/about`)
    expect(document.head.querySelectorAll('link[rel="alternate"][hreflang]')).toHaveLength(3)
  })

  it('updates tags that already exist in index.html instead of duplicating them', () => {
    document.head.innerHTML =
        '<meta name="description" content="old"><link rel="canonical" href="x">'
    at('/guides')
    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1)
    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1)
    expect(q('meta[name="description"]')?.getAttribute('content')).not.toBe('old')
  })
})