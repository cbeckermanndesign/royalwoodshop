/**
 * Rules for the address (slug) of a new page, and for an outline. Pure: no database.
 * The database checks are in page-address.server.js.
 */
import routes from '../../routes.js'

export const ADDRESS_RE = /^[a-z0-9-]{3,60}$/
/** First parts of addresses that belong to the site's own sections. */
const RESERVED_PREFIXES = ['products', 'admin']

/** The first part of every fixed route (for example "contact", "blog", "services"). */
export const ROUTE_SEGMENTS = (() => {
  const out = new Set()
  const walk = (list) => {
    for (const r of list) {
      if (typeof r.path === 'string') {
        const first = r.path.replace(/^\//, '').split('/')[0]
        if (first && !first.startsWith(':') && !first.startsWith('*')) out.add(first)
      }
      if (r.children) walk(r.children)
    }
  }
  walk(routes)
  return out
})()

/** Null if the address is allowed by the format and site rules, otherwise why not. */
export function addressFormatProblem(slug) {
  if (typeof slug !== 'string' || !ADDRESS_RE.test(slug)) {
    return 'The address must be 3 to 60 characters, using only lowercase letters, numbers and hyphens.'
  }
  if (slug.startsWith('-') || slug.endsWith('-')) return 'The address cannot start or end with a hyphen.'
  if (RESERVED_PREFIXES.includes(slug)) return `"/${slug}" is reserved for the site.`
  if (ROUTE_SEGMENTS.has(slug)) return `"/${slug}" is already used by the site.`
  return null
}

/**
 * Checks an outline's sections against its pattern: every section type must be in the
 * pattern, in the pattern's order, and every required section must be present.
 * Outline sections carry no layout, so they are matched by type.
 */
export function outlineProblem(pattern, sections) {
  const order = pattern.sections
  let at = 0
  for (const s of sections) {
    const i = order.findIndex((p, j) => j >= at && p.type === s.type)
    if (i < 0) return `The section "${s.type}" is not in the ${pattern.label} pattern, or it is out of order.`
    at = i + 1
  }
  const missing = order.filter((p) => p.required && !sections.some((s) => s.type === p.type))
  if (missing.length) return `The ${pattern.label} pattern needs a ${missing[0].type} section.`
  return null
}
