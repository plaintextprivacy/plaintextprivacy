import { getPageMeta } from '@/lib/seo'
import { REPLACED_SELECTORS, renderHeadTags } from '@/lib/edgeMeta'
import { addSecurityHeaders, withSecurityHeaders } from '@/lib/securityHeaders'

/**
 * Edge Worker: serves the static app but rewrites <head> in the HTML it returns
 * so crawlers and link-preview bots that don't run JavaScript see each page's
 * title, description, canonical, hreflang and Open Graph tags. The same
 * getPageMeta() the app uses at runtime decides the values, so the two can't disagree
 *
 * Only the HTML routes listed in wrangler.jsonc reach this worker
 */

// minimal typings so this file type-checks without @cloudflare/workers-types
interface RewriterElement {
  remove(): void
  setAttribute(name: string, value: string): void
  setInnerContent(content: string): void
  append(content: string, options?: { html?: boolean }): void
}
interface RewriterHandlers {
  element?(element: RewriterElement): void
}
interface Rewriter {
  on(selector: string, handlers: RewriterHandlers): Rewriter
  transform(response: Response): Response
}
declare const HTMLRewriter: new () => Rewriter

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
}

export const rewriteHtml = (response: Response, pathname: string): Response => {
  const meta = getPageMeta(pathname)
  if (!meta) return response

  const rewriter = new HTMLRewriter()
      .on('html', { element: (el) => el.setAttribute('lang', meta.locale) })
      .on('title', { element: (el) => el.setInnerContent(meta.title) })
  for (const selector of REPLACED_SELECTORS) {
    rewriter.on(selector, { element: (el) => el.remove() })
  }
  rewriter.on('head', {
    element: (el) => el.append(`\n  ${renderHeadTags(meta)}\n`, { html: true })
  })
  return rewriter.transform(response)
}

const handle = async (request: Request, env: Env): Promise<Response> => {
  const response = await env.ASSETS.fetch(request)
  if (request.method !== 'GET' && request.method !== 'HEAD') return response
  if (!response.headers.get('content-type')?.includes('text/html')) return response
  return rewriteHtml(response, new URL(request.url).pathname)
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const response = await handle(request, env)
    return addSecurityHeaders ? withSecurityHeaders(response) : response
  }
}