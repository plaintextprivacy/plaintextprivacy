import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, cleanup } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import type { PostMeta } from '@/lib/frontmatter'

const POST: PostMeta = {
  slug: 'why-sms-fails',
  title: 'Why SMS codes fail </script><b>',
  description: 'Text-message codes can be stolen. Here is how, and what to use instead.',
  date: '2026-12-14',
  updated: '2027-01-03',
  tags: ['mfa', 'sim swapping'],
  draft: false,
  readingMinutes: 4
}

vi.mock('@/lib/blog', () => ({
  getPost: (slug: string) => (slug === POST.slug ? POST : undefined)
}))

import { getPageMeta, SITE_ORIGIN } from '@/lib/seo'
import { renderHeadTags, REPLACED_SELECTORS } from '@/lib/edgeMeta'
import { articleJsonLd, serializeJsonLd } from '@/lib/jsonLd'
import { usePageMeta } from '@/lib/usePageMeta'

describe('getPageMeta for the blog', () => {
  it('describes the blog index like any other English-only page', () => {
    const m = getPageMeta('/blog')!
    expect(m.canonical).toBe(`${SITE_ORIGIN}/blog`)
    expect(m.title).toContain('Plaintext Privacy')
    expect(m.noindex).toBe(false)
    expect(m.alternates).toEqual([])
    expect(m.article).toBeUndefined()
  })

  it('describes a post with its own title, description and article details', () => {
    const m = getPageMeta('/blog/why-sms-fails')!
    expect(m.title).toBe(`${POST.title} | Plaintext Privacy`)
    expect(m.description).toBe(POST.description)
    expect(m.canonical).toBe(`${SITE_ORIGIN}/blog/why-sms-fails`)
    expect(m.noindex).toBe(false)
    expect(m.alternates).toEqual([])
    expect(m.article).toEqual({
      headline: POST.title,
      published: '2026-12-14',
      modified: '2027-01-03',
      tags: ['mfa', 'sim swapping']
    })
  })

  it('shortens a long description to search-result size', () => {
    const long = 'word '.repeat(80).trim()
    POST.description = long
    expect(getPageMeta('/blog/why-sms-fails')!.description.length).toBeLessThanOrEqual(160)
    POST.description = 'Text-message codes can be stolen. Here is how, and what to use instead.'
  })

  it('has nothing for a post that does not exist, and ignores a trailing slash', () => {
    expect(getPageMeta('/blog/nope')).toBeNull()
    expect(getPageMeta('/blog/why-sms-fails/')!.canonical).toBe(`${SITE_ORIGIN}/blog/why-sms-fails`)
  })

  it('treats the /es/ url of a post as a noindex copy of the English one', () => {
    const m = getPageMeta('/es/blog/why-sms-fails')!
    expect(m.noindex).toBe(true)
    expect(m.canonical).toBe(`${SITE_ORIGIN}/blog/why-sms-fails`)
    expect(m.locale).toBe('en')
  })
})

describe('structured data', () => {
  it('describes a post as a BlogPosting', () => {
    const ld = articleJsonLd(getPageMeta('/blog/why-sms-fails')!)!
    expect(ld).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: POST.title,
      datePublished: '2026-12-14',
      dateModified: '2027-01-03',
      url: `${SITE_ORIGIN}/blog/why-sms-fails`,
      keywords: 'mfa, sim swapping'
    })
  })

  it('falls back to the publish date and leaves out empty keywords', () => {
    const meta = getPageMeta('/blog/why-sms-fails')!
    const ld = articleJsonLd({
      ...meta,
      article: { ...meta.article!, modified: undefined, tags: [] }
    })!
    expect(ld.dateModified).toBe('2026-12-14')
    expect('keywords' in ld).toBe(false)
  })

  it('is null for pages that are not posts', () => {
    expect(articleJsonLd(getPageMeta('/blog')!)).toBeNull()
  })

  it('cannot close its own script tag', () => {
    const json = serializeJsonLd(articleJsonLd(getPageMeta('/blog/why-sms-fails')!)!)
    expect(json).not.toContain('</script>')
    expect(json).not.toContain('<')
    expect(JSON.parse(json).headline).toBe(POST.title)
  })
})

describe('renderHeadTags', () => {
  it('adds article tags, an article og:type and the JSON-LD for a post', () => {
    const html = renderHeadTags(getPageMeta('/blog/why-sms-fails')!)
    expect(html).toContain('<meta property="og:type" content="article" />')
    expect(html).toContain(
      '<meta property="article:published_time" content="2026-12-14" data-seo />'
    )
    expect(html).toContain(
      '<meta property="article:modified_time" content="2027-01-03" data-seo />'
    )
    expect(html).toContain('<meta property="article:tag" content="sim swapping" data-seo />')
    expect(html).toContain('<script type="application/ld+json" data-seo>')
    // the title's markup is escaped in both the tags and the JSON
    expect(html).not.toContain('</script><b>')
    expect(html.match(/<\/script>/g)).toHaveLength(1)
  })

  it('says website, with no article tags, for every other page', () => {
    for (const path of ['/', '/blog', '/about']) {
      const html = renderHeadTags(getPageMeta(path)!)
      expect(html, path).toContain('<meta property="og:type" content="website" />')
      expect(html, path).not.toContain('article:')
      expect(html, path).not.toContain('ld+json')
    }
  })

  it('replaces the og:type already in index.html', () => {
    expect(REPLACED_SELECTORS).toContain('meta[property="og:type"]')
  })
})

describe('usePageMeta on blog pages', () => {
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
  const q = (sel: string) => document.head.querySelectorAll(sel)

  it('writes article tags and structured data for a post', () => {
    at('/blog/why-sms-fails')
    expect(q('meta[property="og:type"]')[0].getAttribute('content')).toBe('article')
    expect(q('meta[property="article:tag"]')).toHaveLength(2)
    const script = q('script[type="application/ld+json"]')
    expect(script).toHaveLength(1)
    expect(JSON.parse(script[0].textContent!).headline).toBe(POST.title)
  })

  it('removes them again on the next page and goes back to og:type website', () => {
    at('/blog/why-sms-fails', '/about')
    expect(q('meta[property^="article:"]')).toHaveLength(0)
    expect(q('script[type="application/ld+json"]')).toHaveLength(0)
    expect(q('meta[property="og:type"]')).toHaveLength(1)
    expect(q('meta[property="og:type"]')[0].getAttribute('content')).toBe('website')
  })

  it('takes over the tags the edge Worker already put in the page without duplicating them', () => {
    document.head.innerHTML = [
      '<meta property="og:type" content="article" />',
      '<meta property="article:tag" content="mfa" data-seo />',
      '<script type="application/ld+json" data-seo>{}</script>'
    ].join('')
    at('/blog/why-sms-fails')
    expect(q('meta[property="og:type"]')).toHaveLength(1)
    expect(q('meta[property="article:tag"]')).toHaveLength(2)
    expect(q('script[type="application/ld+json"]')).toHaveLength(1)
  })
})
