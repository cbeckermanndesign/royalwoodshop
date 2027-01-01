/**
 * Stops a deploy from going out with the wrong search settings.
 *
 *   live (Railway "production"):  VITE_SEARCH_INDEXING=on and
 *                                 VITE_SITE_URL=https://www.royalwoodshop.com
 *   staging (Railway "staging"):  VITE_SEARCH_INDEXING must not be "on"
 *
 * Runs first in `npm run build`. Any other build (a laptop, a preview) is not
 * checked, because it is not one of the two sites.
 */
import 'dotenv/config'

const LIVE_URL = 'https://www.royalwoodshop.com'
const target = process.env.RAILWAY_ENVIRONMENT_NAME
const indexing = process.env.VITE_SEARCH_INDEXING
const siteUrl = (process.env.VITE_SITE_URL || '').replace(/\/+$/, '')

const problems = []
if (target === 'production') {
  if (indexing !== 'on') problems.push('VITE_SEARCH_INDEXING must be "on" on the live site (it is "' + (indexing ?? 'unset') + '").')
  if (siteUrl !== LIVE_URL) problems.push(`VITE_SITE_URL must be ${LIVE_URL} on the live site (it is "${siteUrl || 'unset'}").`)
}
if (target === 'staging' && indexing === 'on') {
  problems.push('VITE_SEARCH_INDEXING must not be "on" on staging. Search engines must stay out.')
}

if (problems.length) {
  console.error('\nSEO build check FAILED:\n  - ' + problems.join('\n  - ') + '\n')
  process.exit(1)
}
console.log(target ? `SEO build check passed for "${target}".` : 'SEO build check skipped (not a Railway deploy).')
