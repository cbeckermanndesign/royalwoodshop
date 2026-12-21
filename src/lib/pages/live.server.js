/**
 * Reads a page's live version from the database. Returns null when the page has
 * no live version, so the route can fall back to its code version.
 */
import { eq, and } from 'drizzle-orm'
import { getDb } from '../db.server.js'
import { pages, pageVersions } from '../../db/schema.js'

export async function getLivePage(slug) {
  const db = await getDb()
  const [row] = await db
    .select({ title: pages.title, seoTitle: pages.seoTitle, seoDescription: pages.seoDescription, sections: pageVersions.sections })
    .from(pages)
    .innerJoin(pageVersions, eq(pageVersions.id, pages.liveVersionId))
    .where(and(eq(pages.slug, slug), eq(pages.status, 'published')))
    .limit(1)
  return row ?? null
}
