import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getPageMeta } from '@/lib/seo'
import { articleJsonLd, serializeJsonLd } from '@/lib/jsonLd'
import type { PageMeta } from '@/lib/seo'

const MANAGED = 'data-seo'

const upsert = (doc: Document, selector: string, create: () => HTMLElement): HTMLElement => {
  let el = doc.head.querySelector<HTMLElement>(selector)
  if (!el) {
    el = create()
    el.setAttribute(MANAGED, '')
    doc.head.appendChild(el)
  }
  return el
}

const setMeta = (doc: Document, attr: 'name' | 'property', key: string, content: string) => {
  const el = upsert(doc, `meta[${attr}="${key}"]`, () => {
    const m = doc.createElement('meta')
    m.setAttribute(attr, key)
    return m
  })
  el.setAttribute('content', content)
}

/**
 * Writes a page's title, description, canonical, hreflang, robots and
 * Open Graph tags into <head>. Tags this creates are marked data-seo so they
 * can be cleaned up when the route changes; tags already in index.html are
 * updated in place instead of duplicated
 */
export const applyPageMeta = (meta: PageMeta, doc: Document = document): void => {
  doc.title = meta.title

  // per-route tags are rebuilt every time
  doc.head
    .querySelectorAll(
      `link[rel="alternate"][hreflang][${MANAGED}], meta[name="robots"][${MANAGED}]`
    )
    .forEach((el) => el.remove())
  doc.head
    .querySelectorAll(`meta[property="og:locale:alternate"][${MANAGED}]`)
    .forEach((el) => el.remove())
  doc.head
    .querySelectorAll(
      `meta[property^="article:"][${MANAGED}], script[type="application/ld+json"][${MANAGED}]`
    )
    .forEach((el) => el.remove())

  setMeta(doc, 'name', 'description', meta.description)

  const canonical = upsert(doc, 'link[rel="canonical"]', () => {
    const l = doc.createElement('link')
    l.setAttribute('rel', 'canonical')
    return l
  })
  canonical.setAttribute('href', meta.canonical)

  for (const { hreflang, href } of meta.alternates) {
    const link = doc.createElement('link')
    link.setAttribute('rel', 'alternate')
    link.setAttribute('hreflang', hreflang)
    link.setAttribute('href', href)
    link.setAttribute(MANAGED, '')
    doc.head.appendChild(link)
  }

  if (meta.noindex) {
    const robots = doc.createElement('meta')
    robots.setAttribute('name', 'robots')
    robots.setAttribute('content', 'noindex, follow')
    robots.setAttribute(MANAGED, '')
    doc.head.appendChild(robots)
  }

  setMeta(doc, 'property', 'og:title', meta.title)
  setMeta(doc, 'property', 'og:description', meta.description)
  setMeta(doc, 'property', 'og:url', meta.canonical)
  setMeta(doc, 'property', 'og:locale', meta.ogLocale)
  setMeta(doc, 'property', 'og:type', meta.article ? 'article' : 'website')
  setMeta(doc, 'name', 'twitter:title', meta.title)
  setMeta(doc, 'name', 'twitter:description', meta.description)
  if (meta.article) {
    const addMeta = (property: string, content: string) => {
      const el = doc.createElement('meta')
      el.setAttribute('property', property)
      el.setAttribute('content', content)
      el.setAttribute(MANAGED, '')
      doc.head.appendChild(el)
    }
    addMeta('article:published_time', meta.article.published)
    if (meta.article.modified) addMeta('article:modified_time', meta.article.modified)
    meta.article.tags.forEach((tag) => addMeta('article:tag', tag))

    const jsonLd = articleJsonLd(meta)
    if (jsonLd) {
      const script = doc.createElement('script')
      script.setAttribute('type', 'application/ld+json')
      script.setAttribute(MANAGED, '')
      script.textContent = serializeJsonLd(jsonLd)
      doc.head.appendChild(script)
    }
  }
  if (meta.ogAlternateLocale) {
    const alt = doc.createElement('meta')
    alt.setAttribute('property', 'og:locale:alternate')
    alt.setAttribute('content', meta.ogAlternateLocale)
    alt.setAttribute(MANAGED, '')
    doc.head.appendChild(alt)
  }
}

/** keeps <head> in sync with the current route; called once from PageLayout */
export const usePageMeta = (): void => {
  const { pathname } = useLocation()

  useEffect(() => {
    const meta = getPageMeta(pathname)
    if (meta) applyPageMeta(meta)
  }, [pathname])
}
