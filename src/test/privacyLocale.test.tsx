import { describe, it, expect, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { render, screen, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { PrivacyPolicyPage } from '@/pages/PrivacyPolicyPage'
import { Footer } from '@/components/layout/Footer'
import { Topbar } from '@/components/layout/Topbar'
import { privacyContentEn } from '@/content/privacyContent'
import { privacyContentEs } from '@/content/privacyContent.es'
import { getPageMeta, SITE_ORIGIN } from '@/lib/seo'
import { renderHeadTags } from '@/lib/edgeMeta'
import { hasSpanishRoute } from '@/lib/localeRoutes'
import { spanishStaticPaths } from '@/lib/spanishRoutes'

afterEach(cleanup)

const at = (path: string, el: React.ReactElement) =>
  render(<MemoryRouter initialEntries={[path]}>{el}</MemoryRouter>)

/** every key path in an object, with array lengths, so two content files can be compared by shape */
const shape = (value: unknown, path = ''): string[] => {
  if (Array.isArray(value)) {
    return [`${path}[${value.length}]`, ...value.flatMap((v, i) => shape(v, `${path}[${i}]`))]
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => shape(v, path ? `${path}.${k}` : k))
  }
  return [path]
}

describe('Spanish privacy policy content', () => {
  it('has the same sections, fields and list lengths as the English policy', () => {
    expect(shape(privacyContentEs)).toEqual(shape(privacyContentEn))
  })

  it('has no empty strings', () => {
    const empties = shape(privacyContentEs).filter((p) => !p.endsWith(']'))
    const text = JSON.stringify(privacyContentEs)
    expect(empties.length).toBeGreaterThan(0)
    expect(text).not.toContain('""')
    // hostingAfterLink is the one field that is legitimately just punctuation
    expect(privacyContentEs.thirdParty.hostingAfterLink.trim()).not.toBe('')
  })

  it('keeps what must be identical in every language', () => {
    expect(privacyContentEs.lastUpdated).toMatch(/2026/)
    // the keys the policy tells people to look for are real identifiers, never translated, and
    // must be the ones the app really writes (the policy is wrong if this drifts)
    const used = /STORAGE_PREFIX = '([^']+)'/.exec(
      readFileSync(join(process.cwd(), 'src/components/guide/useProgress.ts'), 'utf-8')
    )?.[1]
    expect(used).toBeTruthy()
    const stored = privacyContentEs.storage.stored.join(' ')
    expect(stored).toContain(`${used}iphone`)
    expect(privacyContentEn.storage.stored.join(' ')).toContain(`${used}iphone`)
    expect(JSON.stringify(privacyContentEs)).toContain('localStorage')
    // the browsers are listed in the same order as the English policy
    expect(privacyContentEs.clear.browsers.map((b) => b.browser)).toEqual(
      privacyContentEn.clear.browsers.map((b) => b.browser)
    )
  })
})

describe('PrivacyPolicyPage', () => {
  it('shows the English policy at /privacy', () => {
    at('/privacy', <PrivacyPolicyPage />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      privacyContentEn.pageHeader.title
    )
    expect(document.documentElement.lang).toBe('en')
    expect(screen.queryByText(privacyContentEs.pageHeader.title)).toBeNull()
  })

  it('shows the Spanish policy at /es/privacy and sets the page language', () => {
    at('/es/privacy', <PrivacyPolicyPage />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      privacyContentEs.pageHeader.title
    )
    expect(document.documentElement.lang).toBe('es')
    expect(screen.queryByText(privacyContentEn.pageHeader.title)).toBeNull()
  })

  it('renders every Spanish section heading and the Cloudflare link', () => {
    at('/es/privacy', <PrivacyPolicyPage />)
    for (const title of [
      privacyContentEs.collect.title,
      privacyContentEs.cookies.title,
      privacyContentEs.storage.title,
      privacyContentEs.clear.title,
      privacyContentEs.thirdParty.title,
      privacyContentEs.externalLinks.title,
      privacyContentEs.changes.title
    ]) {
      expect(screen.getByRole('heading', { level: 2, name: title })).toBeInTheDocument()
    }
    const link = screen.getByRole('link', { name: 'cloudflare.com/privacypolicy' })
    expect(link).toHaveAttribute('href', 'https://www.cloudflare.com/privacypolicy/')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('lists each browser once, with its menu path in the page language', () => {
    at('/es/privacy', <PrivacyPolicyPage />)
    for (const { browser, steps } of privacyContentEs.clear.browsers) {
      expect(screen.getByText(browser)).toBeInTheDocument()
      expect(screen.getByText(steps)).toBeInTheDocument()
    }
    // the Spanish menu paths are Spanish, so none of them may be marked as English
    const paths = privacyContentEs.clear.browsers.map((b) => screen.getByText(b.steps))
    paths.forEach((p) => expect(p).not.toHaveAttribute('lang'))
  })

  it('renders all of the stored-data bullets', () => {
    at('/es/privacy', <PrivacyPolicyPage />)
    for (const item of privacyContentEs.storage.stored) {
      expect(screen.getByText(item)).toBeInTheDocument()
    }
  })
})

describe('/es/privacy routing and navigation', () => {
  it('is a Spanish route', () => {
    expect(hasSpanishRoute('/privacy')).toBe(true)
    expect(hasSpanishRoute('/es/privacy')).toBe(true)
    expect(spanishStaticPaths()).toContain('/es/privacy')
  })

  it('footer links to the Spanish policy on Spanish pages and the English one on English pages', () => {
    at('/es/about', <Footer />)
    expect(screen.getByText('Política de privacidad').closest('a')).toHaveAttribute(
      'href',
      '/es/privacy'
    )
    cleanup()
    at('/about', <Footer />)
    expect(screen.getByText('Privacy policy').closest('a')).toHaveAttribute('href', '/privacy')
  })

  it('the language toggle switches between the two versions of the policy', () => {
    at('/privacy', <Topbar />)
    expect(screen.getAllByText('Español')[0].closest('a')).toHaveAttribute('href', '/es/privacy')
    cleanup()
    at('/es/privacy', <Topbar />)
    expect(screen.getAllByText('English')[0].closest('a')).toHaveAttribute('href', '/privacy')
  })
})

describe('/es/privacy search metadata', () => {
  it('is indexable, canonical to itself, in Spanish', () => {
    const m = getPageMeta('/es/privacy')!
    expect(m.canonical).toBe(`${SITE_ORIGIN}/es/privacy`)
    expect(m.noindex).toBe(false)
    expect(m.locale).toBe('es')
    expect(m.ogLocale).toBe('es_LA')
    expect(m.title).toContain('Política de privacidad')
    expect(m.description.length).toBeGreaterThan(0)
  })

  it('English and Spanish versions point at each other', () => {
    const expected = [
      { hreflang: 'en', href: `${SITE_ORIGIN}/privacy` },
      { hreflang: 'es', href: `${SITE_ORIGIN}/es/privacy` },
      { hreflang: 'x-default', href: `${SITE_ORIGIN}/privacy` }
    ]
    expect(getPageMeta('/privacy')!.alternates).toEqual(expected)
    expect(getPageMeta('/es/privacy')!.alternates).toEqual(expected)
    expect(getPageMeta('/privacy')!.noindex).toBe(false)
  })

  it('the edge Worker tags for /es/privacy are indexable and list both versions', () => {
    const html = renderHeadTags(getPageMeta('/es/privacy')!)
    expect(html).toContain(`<link rel="canonical" href="${SITE_ORIGIN}/es/privacy" />`)
    expect(html).toContain(`hreflang="en" href="${SITE_ORIGIN}/privacy"`)
    expect(html).toContain(`hreflang="es" href="${SITE_ORIGIN}/es/privacy"`)
    expect(html).not.toContain('noindex')
  })
})
