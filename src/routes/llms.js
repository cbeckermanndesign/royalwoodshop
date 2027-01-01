import { BASE, BUSINESS, INDEXING_ENABLED, SITE } from '../seo'

/** Key pages for AI assistants, with a short label for each. Only pages that
 *  exist in routes.js belong here. */
const KEY_PAGES = [
  ['/products', 'Products'],
  ['/services', 'Services'],
  ['/the-royal-edge', 'The Royal Edge'],
  ['/panelling-surfaces', 'Wall and ceiling panelling'],
  ['/contact', 'Contact'],
  ['/faq', 'Frequently asked questions'],
  ['/installation-tips', 'Installation tips'],
  ['/glossary', 'Glossary'],
  ['/blog', 'Articles'],
]

/**
 * A plain-text summary for AI assistants (see llmstxt.org). It uses the same
 * business facts as the structured data on the site, so the two agree.
 *
 * Off unless indexing is on, like the sitemap: a staging copy must not hand
 * its content to AI tools any more than to search engines.
 */
export function loader() {
  if (!INDEXING_ENABLED) {
    return new Response('# Indexing is switched off for this deploy.\n', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' },
    })
  }

  const a = BUSINESS.address
  const body = `# ${SITE}

> Architectural trim and mouldings, interior doors, wall and ceiling panelling, stairs and railings, and custom millwork. In business since 1982, serving Toronto, the Greater Toronto Area and York Region from our showroom in Sharon, Ontario.

## Contact and hours

- Showroom: ${a.streetAddress}, ${a.addressLocality}, ${a.addressRegion} ${a.postalCode}
- Phone: 905-727-1387
- Email: ${BUSINESS.email}
- Hours: Monday to Friday 7:00am to 5:30pm; Saturday 9:00am to 4:00pm

## Key pages

${KEY_PAGES.map(([path, label]) => `- [${label}](${BASE}${path})`).join('\n')}
`
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  })
}
