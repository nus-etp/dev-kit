import type { NextRequest } from 'next/server'

import { NextResponse } from 'next/server'

import { hasMarkdownVersion, prefersMarkdown } from '~/lib/markdown-for-agents'

type CspDirective =
  | 'default-src'
  | 'script-src'
  | 'style-src'
  | 'font-src'
  | 'object-src'
  | 'base-uri'
  | 'img-src'
  | 'form-action'
  | 'frame-src'
  | 'frame-ancestors'
  | 'connect-src'

type CspPolicy = Partial<Record<CspDirective, string[]>>

const WHITESPACE_RUNS = /\s{2,}/gu

/**
 * Merges multiple security policies into a single policy string.
 */
const generateCspHeader = (policies: CspPolicy[]): string => {
  const sourcesByDirective = new Map<string, string[]>()

  for (const policy of policies) {
    for (const [directive, sources] of Object.entries(policy)) {
      sourcesByDirective.set(directive, [
        ...(sourcesByDirective.get(directive) ?? []),
        ...sources,
      ])
    }
  }

  const baseDirectives = Array.from(
    sourcesByDirective,
    ([directive, sources]) =>
      `${directive} ${[...new Set(sources)].toSorted().join(' ')}`
  )

  return [...baseDirectives, 'upgrade-insecure-requests'].join('; ')
}

const defaultPolicy: CspPolicy = {
  'default-src': ["'self'"],
  'script-src': ["'self'"],
  'connect-src': ["'self'"],
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'blob:'],
  'font-src': ["'self'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
  'frame-src': ["'self'"],
}

const vercelLivePolicy = {
  'connect-src': [
    'https://vercel.live',
    'https://*.pusher.com',
    'wss://*.pusher.com',
  ],
  'img-src': ['https://vercel.com'],
  'script-src': ['https://vercel.live'],
  'style-src': ['https://vercel.live'],
  'font-src': ['https://vercel.live'],
  'frame-src': ['https://vercel.live'],
}

export const proxy = (request: NextRequest) => {
  const { pathname } = request.nextUrl

  const markdownEnabled =
    request.method === 'GET' && hasMarkdownVersion(pathname)

  // Markdown for Agents: when a client negotiates `Accept: text/markdown`,
  // rewrite to the markdown route handler. Browsers keep getting HTML.
  if (markdownEnabled && prefersMarkdown(request.headers.get('accept'))) {
    const url = request.nextUrl.clone()
    url.pathname = '/api/markdown'
    url.searchParams.set('path', pathname)

    return NextResponse.rewrite(url)
  }

  const isVercelPreview = process.env.VERCEL_ENV === 'preview'

  const isDev =
    process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test'

  // Read more on how to use this nonce with custom scripts:
  // https://nextjs.org/docs/app/guides/content-security-policy#reading-the-nonce
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')

  // Update the headers as required, e.g. to allow Datadog RUM, Vercel Insights, Google Analytics, etc.
  const cspHeader = generateCspHeader([
    defaultPolicy,
    { 'script-src': [`'nonce-${nonce}'`] },
    isVercelPreview ? vercelLivePolicy : {},
    isDev ? { 'script-src': ["'unsafe-eval'"] } : {},
  ])

  // Replace newline characters and spaces
  const contentSecurityPolicyHeaderValue = cspHeader
    .replaceAll(WHITESPACE_RUNS, ' ')
    .trim()

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)

  requestHeaders.set(
    'Content-Security-Policy',
    contentSecurityPolicyHeaderValue
  )

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })

  response.headers.set(
    'Content-Security-Policy',
    contentSecurityPolicyHeaderValue
  )

  // This path can serve either HTML or markdown depending on `Accept`, so tell
  // caches the response varies by it.
  if (markdownEnabled) {
    response.headers.append('Vary', 'Accept')
  }

  return response
}

// This config plus `proxyClientMaxBodySize` in `next.config.js` will ensure that spammy large requests are blocked.
// If you require a larger body size, increase `proxyClientMaxBodySize` accordingly.
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    {
      source: '/((?!_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
    // Not combined with the above rule to avoid proxy bypassing for API requests with specific headers
    '/(api)(.*)',
  ],
}
