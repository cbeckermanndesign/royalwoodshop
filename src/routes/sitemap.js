import { catalogueProducts } from '../data/catalogue'
import { publishedPosts } from '../data/blog'
import { BASE, INDEXING_ENABLED } from '../seo'
import { STATIC_PAGES as STATIC } from '../data/staticPages'

/** Content pages that are not in STATIC_PAGES: the service pages keep their
 *  WordPress addresses, and the resource pages were added later. Utility
 *  pages (404, design-system, workorder, admin, quotation) are deliberately
 *  left out. */
const MORE_PAGES = [
  '/blog',
  '/consultation',
  '/material-estimate-and-quotation',
  '/services/delivery',
  '/saw-blade-sharpening',
  '/resources',
  '/resources/downloads',
  '/glossary',
  '/faq',
  '/installation-tips',
  '/terms-and-conditions',
  '/privacy-policy',
]

const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : null)
const later = (a, b) => (!a ? b : !b ? a : (new Date(a) > new Date(b) ? a : b))

/**
 * Built per request from the live database, so a product added, moved,
 * hidden or archived in the admin is reflected at once.
 *
 * Lists only what is public: published, visible products; their categories;
 * the standing content pages; and published blog posts. Drafts, archived and
 * hidden products, and hidden categories are left out.
 *
 * Dates are the real last-changed dates from the database. Static pages carry
 * no date rather than an invented one. Falls back to the built snapshot only
 * when there is no database.
 */
export async function loader() {
  // No point publishing a sitemap for a site that disallows crawling.
  if (!INDEXING_ENABLED) {
    return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>', {
      headers: { 'Content-Type': 'application/xml', 'X-Robots-Tag': 'noindex' },
    })
  }

  let products = null
  let hidden = new Set()
  let posts = null
  try {
    const { getDb } = await import('../lib/db.server.js')
    const { getAllProducts, listCategoryTree } = await import('../db/queries.js')
    const { listPublishedForSite } = await import('../lib/posts.server.js')
    const db = await getDb()
    const [rows, tree] = await Promise.all([getAllProducts(db), listCategoryTree(db)])
    products = rows
    hidden = new Set(tree.filter((c) => c.hidden).map((c) => c.slug))
    posts = await listPublishedForSite()
  } catch {}
  if (!products?.length) products = catalogueProducts
  if (!posts) posts = publishedPosts

  // A category's date is the newest change to any product in it.
  const catLastmod = new Map()
  for (const p of products) {
    catLastmod.set(p.categorySlug, later(catLastmod.get(p.categorySlug), p.updatedAt))
  }
  const cats = [...catLastmod.keys()].filter((c) => !hidden.has(c)).sort()

  const urls = [
    ...STATIC.map((p) => ({ loc: p, priority: p === '/' ? '1.0' : '0.8' })),
    ...MORE_PAGES.map((p) => ({ loc: p, priority: '0.6' })),
    ...cats.map((c) => ({ loc: `/products/${c}`, priority: '0.9', lastmod: day(catLastmod.get(c)) })),
    ...products.map((p) => ({
      loc: `/products/${p.categorySlug}/${p.slug}`,
      priority: '0.7',
      lastmod: day(p.updatedAt),
    })),
    // Articles keep their WordPress addresses and are the best-ranking pages.
    ...posts.map((a) => ({
      loc: `/${a.slug}`,
      priority: '0.7',
      lastmod: day(a.updatedAt ?? a.publishedAt),
    })),
  ]

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${xmlEscape(BASE + u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<priority>${u.priority}</priority></url>`).join('\n')}
</urlset>`
  return new Response(body, {
    headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' },
  })
}
