import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { SECURITY_HEADERS, withSecurityHeaders } from '@/lib/securityHeaders'

/** reads the header lines under the `/*` rule in public/_headers */
const readHeadersFile = (): Record<string, string> => {
  const text = readFileSync(join(process.cwd(), 'public/_headers'), 'utf-8')
  const headers: Record<string, string> = {}
  let inRule = false
  for (const line of text.split('\n')) {
    if (line.startsWith('#') || line.trim() === '') continue
    if (!line.startsWith(' ')) {
      inRule = line.trim() === '/*'
      continue
    }
    if (!inRule) continue
    const colon = line.indexOf(':')
    headers[line.slice(0, colon).trim()] = line.slice(colon + 1).trim()
  }
  return headers
}

describe('security headers', () => {
  it('public/_headers matches securityHeaders.ts exactly', () => {
    expect(readHeadersFile()).toEqual(SECURITY_HEADERS)
  })

  it('CSP only allows this origin', () => {
    const csp = SECURITY_HEADERS['Content-Security-Policy']
    expect(csp).not.toMatch(/https?:/)
    expect(csp).not.toContain('unsafe-inline')
    expect(csp).not.toContain('unsafe-eval')
    expect(csp).toContain("frame-ancestors 'none'")
  })

  it('withSecurityHeaders keeps the body, status and existing headers', async () => {
    const original = new Response('<p>hi</p>', {
      status: 404,
      headers: { 'content-type': 'text/html' }
    })
    const secured = withSecurityHeaders(original)
    expect(secured.status).toBe(404)
    expect(secured.headers.get('content-type')).toBe('text/html')
    expect(secured.headers.get('X-Frame-Options')).toBe('DENY')
    expect(await secured.text()).toBe('<p>hi</p>')
  })
})
