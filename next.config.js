/** @type {import('next').NextConfig} */
// Dormant host commissioning gate. The flag is not visitor consent or a
// provider grant; ECM remains the sole tag owner and must authorize effects.
// Google Analytics without Ads: https://developers.google.com/tag-platform/security/guides/csp
const standardGa4Csp = process.env.ECM_GA4_STANDARD_CSP === 'true'
const ga4Script = standardGa4Csp ? ' https://www.googletagmanager.com' : ''
const ga4Image = standardGa4Csp ? ' https://www.googletagmanager.com https://*.google-analytics.com' : ''
const ga4Connect = standardGa4Csp ? ' https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com' : ''
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.ecm.plus https://ecm.plus https://*.ecm.plus"+ga4Script,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:"+ga4Image,
  "font-src 'self' data:",
  "connect-src 'self' https://www.ecm.plus https://ecm.plus https://*.ecm.plus"+ga4Connect,
  "media-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join('; ')

const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'raw.githubusercontent.com',
        pathname: '/OpenRGD/openrgd/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
        ],
      },
    ]
  },
  poweredByHeader: false,
  async rewrites() {
    return [
      {
        source: '/robots.txt',
        destination: '/api/robots-policy',
      },
      {
        source: '/.well-known/security.txt',
        destination: '/api/security-policy',
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.openrgd.org' }],
        destination: 'https://openrgd.org/:path*',
        permanent: true,
      },
      {
        source: '/blog',
        has: [{ type: 'host', value: 'blog.openrgd.org' }],
        destination: 'https://openrgd.org/blog',
        permanent: true,
      },
      {
        source: '/security.txt',
        destination: 'https://openrgd.org/.well-known/security.txt',
        permanent: true,
      },
      {
        source: '/versions',
        destination: 'https://openrgd.org/releases',
        permanent: true,
      },
      {
        source: '/citation',
        destination: 'https://openrgd.org/cite',
        permanent: true,
      },
      {
        source: '/contribute',
        destination: 'https://openrgd.org/contributing',
        permanent: true,
      },
      {
        source: '/rss.xml',
        destination: 'https://openrgd.org/feed.xml',
        permanent: true,
      },
      {
        source: '/rss',
        destination: 'https://openrgd.org/feed.xml',
        permanent: true,
      },
      {
        source: '/feed',
        destination: 'https://openrgd.org/feed.xml',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig
