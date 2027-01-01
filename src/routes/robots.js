import { BASE, INDEXING_ENABLED } from '../seo'

/** Pages no search or AI crawler should fetch. */
const PRIVATE = ['/quotation', '/admin']

/** Crawlers named on their own, so each one reads the same open rules. */
const NAMED = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot']

const group = (agent) => [`User-agent: ${agent}`, 'Allow: /', ...PRIVATE.map((p) => `Disallow: ${p}`), '']

/**
 * Crawling is off unless switched on deliberately.
 *
 * A temporary address that gets indexed becomes a duplicate of the real site
 * that is awkward to remove. Requiring an explicit VITE_SEARCH_INDEXING=on
 * means no deploy can start inviting crawlers by accident.
 */
export function loader() {
  const body = INDEXING_ENABLED
    ? [
        ...group('*'),
        ...NAMED.flatMap(group),
        `Sitemap: ${BASE}/sitemap.xml`,
        '',
      ].join('\n')
    : `# Indexing is switched off for this deploy.
# Set VITE_SEARCH_INDEXING=on, on the final domain only, to allow crawling.
User-agent: *
Disallow: /
`

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain',
      'X-Robots-Tag': INDEXING_ENABLED ? 'all' : 'noindex, nofollow',
    },
  })
}
