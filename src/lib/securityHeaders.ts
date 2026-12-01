/**
 * Security headers for every response the site sends
 *
 * Two places apply them, because Cloudflare treats the two kinds of response
 * differently:
 * - worker/index.ts adds them to the HTML pages it rewrites. Cloudflare does
 *   not apply public/_headers to responses that come out of Worker code
 * - public/_headers adds them to everything served straight from static assets
 *   (JS, CSS, fonts, images, and the SPA fallback for unlisted paths)
 *
 * securityHeaders.test.ts fails if the two drift apart, so edit this file first,
 * then copy the change into public/_headers
 *
 * The CSP allows only this origin. The site loads no third-party scripts, fonts
 * or images, so anything else showing up is a bug or an injection and should be
 * blocked. If you ever add an outside resource, add its origin to the matching
 * directive here and in public/_headers
 */

// replaced with true by vite.config.ts in a production build. The dev server
// and tests leave it undefined in some environments, hence the typeof check
declare const __PTP_PRODUCTION_BUILD__: boolean | undefined

/**
 * Only added in a production build: Vite's dev server injects inline scripts
 * for hot reload, which the CSP would block. `npm run preview:cf` serves the
 * real build, so use that to check the headers locally
 */
export const addSecurityHeaders =
  typeof __PTP_PRODUCTION_BUILD__ !== 'undefined' && __PTP_PRODUCTION_BUILD__ === true

const CSP_DIRECTIVES = [
  "default-src 'self'",
  "script-src 'self'",
  // React sets style={{}} props through the DOM, which CSP allows. FontAwesome's
  // runtime <style> tag is turned off in main.tsx so 'unsafe-inline' isn't needed
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'"
]

export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Content-Security-Policy': CSP_DIRECTIVES.join('; '),
  // only send a referrer to this site's own pages, never to the sources guides link to
  'Referrer-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
  // legacy twin of frame-ancestors for older browsers
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  // one year. If HSTS is already switched on in the Cloudflare dashboard
  // (SSL/TLS > Edge Certificates), remove this line so the two don't disagree
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
}

/** returns a copy of the response with the security headers set */
export const withSecurityHeaders = (response: Response): Response => {
  const secured = new Response(response.body, response)
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    secured.headers.set(name, value)
  }
  return secured
}
