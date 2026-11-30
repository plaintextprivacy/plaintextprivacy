import { describe, it, expect } from 'vitest'
import { getPageMeta } from '@/lib/seo'
import { renderHeadTags, REPLACED_SELECTORS } from '@/lib/edgeMeta'
import worker, { rewriteHtml } from '../../worker/index'
import type { Env } from '../../worker/index'

describe('renderHeadTags', () => {
  it('renders hreflang alternates, canonical and og tags for a translated page', () => {
    const html = renderHeadTags(getPageMeta('/es/about')!)
    expect(html).toContain('<link rel="canonical" href="https://plaintextprivacy.org/es/about" />')
    expect(html).toContain('hreflang="es" href="https://plaintextprivacy.org/es/about"')
    expect(html).toContain('hreflang="x-default" href="https://plaintextprivacy.org/about"')
    expect(html).toContain('<meta property="og:locale" content="es_LA" />')
    expect(html).toContain('og:locale:alternate" content="en_US"')
    expect(html).not.toContain('noindex')
  })

  it('marks per-route tags data-seo so the app can take them over', () => {
    const html = renderHeadTags(getPageMeta('/')!)
    const alternates = html.split('\n').filter((l) => l.includes('rel="alternate"'))
    expect(alternates).toHaveLength(3)
    alternates.forEach((l) => expect(l).toContain('data-seo'))
  })

  it('adds noindex and no alternates for a page that falls back to English', () => {
    const meta = { ...getPageMeta('/guides/iphone')!, alternates: [], noindex: true }
    const html = renderHeadTags(meta)
    expect(html).toContain('<meta name="robots" content="noindex, follow" data-seo />')
    expect(html).not.toContain('hreflang')
  })

  it('escapes quotes and angle brackets', () => {
    const meta = { ...getPageMeta('/')!, description: 'a "b" <c> & d' }
    expect(renderHeadTags(meta)).toContain('content="a &quot;b&quot; &lt;c&gt; &amp; d"')
  })

  it('lists every tag it provides as replaceable', () => {
    expect(REPLACED_SELECTORS).toContain('meta[name="description"]')
    expect(REPLACED_SELECTORS).toContain('meta[property="og:url"]')
  })
})

// a tiny stand in for Cloudflare's HTMLRewriter that records what was registered
type Handler = { element?: (el: unknown) => void }
class FakeRewriter {
  static last: FakeRewriter
  handlers: Array<[string, Handler]> = []
  constructor() {
    FakeRewriter.last = this
  }
  on(selector: string, handler: Handler) {
    this.handlers.push([selector, handler])
    return this
  }
  transform(response: Response) {
    return response
  }
}
;(globalThis as unknown as { HTMLRewriter: unknown }).HTMLRewriter = FakeRewriter

const runHandlers = (selector: string) => {
  const calls: string[] = []
  const el = {
    remove: () => calls.push('remove'),
    setAttribute: (n: string, v: string) => calls.push(`attr ${n}=${v}`),
    setInnerContent: (c: string) => calls.push(`inner ${c}`),
    append: (c: string) => calls.push(`append ${c}`)
  }
  FakeRewriter.last.handlers.filter(([s]) => s === selector).forEach(([, h]) => h.element?.(el))
  return calls
}

const html = (body = '<html></html>') =>
  new Response(body, { headers: { 'content-type': 'text/html; charset=utf-8' } })

describe('rewriteHtml', () => {
  it('sets lang, title, removes replaced tags and appends the new head tags', () => {
    rewriteHtml(html(), '/es/guides/iphone')
    expect(runHandlers('html')).toEqual(['attr lang=es'])
    expect(runHandlers('title')[0]).toMatch(/^inner .*Plaintext Privacy/)
    for (const selector of REPLACED_SELECTORS) expect(runHandlers(selector)).toEqual(['remove'])
    const appended = runHandlers('head')[0]
    expect(appended).toContain(
      'rel="canonical" href="https://plaintextprivacy.org/es/guides/iphone"'
    )
  })

  it('uses lang=en for an /es/ guide that is not translated yet', () => {
    rewriteHtml(html(), '/es/guides/linux')
    // only meaningful while linux has no Spanish file; skip the check otherwise
    const m = getPageMeta('/es/guides/linux')
    if (m?.noindex) {
      expect(runHandlers('html')).toEqual(['attr lang=en'])
      expect(runHandlers('head')[0]).toContain('noindex')
    }
  })

  it('leaves the response alone when the path is not a known page', () => {
    const res = html()
    expect(rewriteHtml(res, '/nope')).toBe(res)
  })
})

describe('worker fetch', () => {
  const env = (res: Response): Env => ({ ASSETS: { fetch: async () => res } })

  it('rewrites html responses for GET', async () => {
    FakeRewriter.last = undefined as never
    await worker.fetch(new Request('https://plaintextprivacy.org/about'), env(html()))
    expect(FakeRewriter.last).toBeDefined()
  })

  it('passes non-html responses and non-GET requests through untouched', async () => {
    FakeRewriter.last = undefined as never
    const js = new Response('x', { headers: { 'content-type': 'text/javascript' } })
    expect(await worker.fetch(new Request('https://plaintextprivacy.org/about'), env(js))).toBe(js)
    const page = html()
    expect(
      await worker.fetch(
        new Request('https://plaintextprivacy.org/about', { method: 'POST' }),
        env(page)
      )
    ).toBe(page)
    expect(FakeRewriter.last).toBeUndefined()
  })
})
