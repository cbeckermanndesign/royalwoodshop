/**
 * Checks for the quick edit fields: link name, meta title and meta description.
 * Plain text only, with the same length limits the database holds. Returns a problem or null.
 */
export const QUICK_LIMITS = { linkName: 200, seoTitle: 200, seoDescription: 400 }

const HTML = /<\/?[a-zA-Z!?]/

export function quickEditProblem({ linkName = '', seoTitle = '', seoDescription = '' }) {
  if (linkName.trim().length === 0) return 'The link name cannot be empty.'
  if (linkName.length > QUICK_LIMITS.linkName) return `The link name must be ${QUICK_LIMITS.linkName} characters or fewer.`
  if (seoTitle.length > QUICK_LIMITS.seoTitle) return `The meta title must be ${QUICK_LIMITS.seoTitle} characters or fewer.`
  if (seoDescription.length > QUICK_LIMITS.seoDescription) return `The meta description must be ${QUICK_LIMITS.seoDescription} characters or fewer.`
  if (HTML.test(linkName) || HTML.test(seoTitle) || HTML.test(seoDescription)) return 'These fields are plain text: no HTML tags.'
  return null
}
