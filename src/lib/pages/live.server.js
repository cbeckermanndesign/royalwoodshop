/**
 * The live version of a page, for routes that serve database content.
 * Returns null when the page is not published, so the route can fall back to
 * its code version.
 */
import { getPublishedPage } from '../pages.server.js'

export async function getLivePage(slug) {
  const row = await getPublishedPage(slug)
  if (!row) return null
  return {
    title: row.page.title,
    sections: row.version.sections,
    seoTitle: row.version.seoTitle,
    seoDescription: row.version.seoDescription,
  }
}
