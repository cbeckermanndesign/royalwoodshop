/**
 * Old addresses that have no new page and never will. They answer 410 Gone,
 * so search engines drop them instead of retrying a 404 for years.
 *
 * Each pattern is matched against the decoded, lower-case path with no
 * trailing slash (see redirectKey). Add a pattern only for an address family
 * with no real match; anything that could have a new page is a redirect.
 */
export const GONE_PATTERNS = [
  // Old spam and coupon pages: .asp and .aspx addresses on a site that has none,
  // including ones with stray words after the extension, such as .aspxair.
  /\.aspx?/,
  // WordPress date archives, by day or by month, such as /2019/09/16/ or /2019/10/.
  /^\/\d{4}\/\d{2}(\/\d{2})?$/,
  // The literal placeholder address /*.
  /^\/\*$/,
  // Files that lived under WordPress's wp-content folder.
  /^\/wp-content\//,
  // WordPress scripts and author pages.
  /^\/wp-[^/]+\.php$/,
  /^\/author\//,
  // Paged WordPress category lists, such as /upcp-product-category/x/page/4.
  /\/page\/\d+$/,
  // Old WordPress pages with no replacement on the new site.
  /^\/(news\-and\-reviews|royal\-wood\-work\-brochure|why\-aria\-fittes\-vents\-are\-the\-perfect\-finishing\-touch\-for\-modern\-interiors|home\-new|trim\-lite\-door\-brochure|why\-spring\-is\-the\-best\-time\-to\-renovate|alexandria\-moulding\-canada|become\-a\-royal\-contractor|benefits\-of\-exterior\-and\-interior\-columns\-for\-your\-home|gallery|how\-are\-mouldings\-manufactured|mouldings\-price|the\-moulding\-maze\-how\-to\-shop\-for\-trim)$/,
  // WordPress admin addresses, feeds, and tag and category archives. None of
  // these has a page on the new site; real redirects are checked first.
  /^\/wp-admin(\/|$)/,
  /\/feed$/,
  /^\/tag\//,
  /^\/category\//,
]

/** True if an old address has no new page and should answer 410. */
export function isGone(key) {
  return GONE_PATTERNS.some((p) => p.test(key))
}
