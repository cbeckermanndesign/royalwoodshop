/**
 * Pages and their versions. Every change is a new version; nothing is edited
 * in place, and nothing is deleted. Publishing and undo each run in one
 * transaction, including the activity log row.
 *
 * Sections are flat, as in section-schemas.js: { type, ...fields }.
 */
import { eq, and, desc, sql } from 'drizzle-orm'
import { getDb } from './db.server.js'
import { pages, pageVersions, activityLog, users } from '../db/schema.js'
import { validateSections } from './pages/section-schemas.js'
import { levelFor } from './activity.server.js'

const SOURCES = ['migration', 'chip', 'manual']

async function emailOf(tx, userId) {
  if (!userId) return null
  const [u] = await tx.select({ email: users.email }).from(users).where(eq(users.id, userId))
  return u?.email ?? null
}

/** Activity row, written on the same connection as the change. */
async function logIn(tx, userId, action, { entityId, entityLabel, details }) {
  await tx.insert(activityLog).values({
    userId: userId ?? null,
    userEmail: await emailOf(tx, userId),
    action,
    level: levelFor(action),
    entityType: 'page',
    entityId: entityId ?? null,
    entityLabel: entityLabel ? String(entityLabel).slice(0, 300) : null,
    details: details ? JSON.stringify(details) : null,
  })
}

/** Published page and its version, or null if the page is not live. */
export async function getPublishedPage(slug) {
  const db = await getDb()
  const [row] = await db
    .select({ page: pages, version: pageVersions })
    .from(pages)
    .innerJoin(pageVersions, eq(pageVersions.id, pages.publishedVersionId))
    .where(and(eq(pages.slug, slug), eq(pages.status, 'published')))
    .limit(1)
  return row ?? null
}

export async function getVersion(id) {
  const db = await getDb()
  const [row] = await db.select().from(pageVersions).where(eq(pageVersions.id, id))
  return row ?? null
}

/** Every version of a page, newest first. */
export async function listVersions(pageId) {
  const db = await getDb()
  return db.select().from(pageVersions)
    .where(eq(pageVersions.pageId, pageId))
    .orderBy(desc(pageVersions.versionNo))
}

export async function getPageBySlug(slug) {
  const db = await getDb()
  const [row] = await db.select().from(pages).where(eq(pages.slug, slug))
  return row ?? null
}

/** The page's newest draft, if it has one. A page has at most one open draft at a time in the editor. */
export async function getOpenDraft(pageId) {
  const db = await getDb()
  const [v] = await db.select().from(pageVersions)
    .where(and(eq(pageVersions.pageId, pageId), eq(pageVersions.status, 'draft')))
    .orderBy(desc(pageVersions.versionNo)).limit(1)
  return v ?? null
}

export async function createPage({ slug, title, userId }) {
  const db = await getDb()
  return db.transaction(async (tx) => {
    const [page] = await tx.insert(pages).values({ slug, title, status: 'draft' }).returning()
    await logIn(tx, userId, 'page.created', { entityId: page.id, entityLabel: title, details: { slug } })
    return page
  })
}

async function insertDraft(tx, pageId, sections, { seoTitle = null, seoDescription = null, linkName = null, note = null }, source, userId, chipConversationId) {
  const errors = validateSections(sections)
  if (errors.length) throw new Error(`Sections are not valid: ${errors.join('; ')}`)
  if (!SOURCES.includes(source)) throw new Error(`Unknown source: ${source}`)
  const [{ next }] = await tx.select({ next: sql`coalesce(max(${pageVersions.versionNo}), 0) + 1`.mapWith(Number) })
    .from(pageVersions).where(eq(pageVersions.pageId, pageId))
  // A version without its own link name takes the page's current one.
  const [page] = await tx.select({ title: pages.title }).from(pages).where(eq(pages.id, pageId))
  const [v] = await tx.insert(pageVersions).values({
    pageId, versionNo: next, sections, seoTitle, seoDescription, linkName: linkName ?? page.title, status: 'draft', source,
    chipConversationId, note, createdBy: await emailOf(tx, userId),
  }).returning()
  return v
}

/** Saves a new draft version. Does not change what visitors see. */
export async function createDraft(pageId, sections, seo = {}, source = 'manual', userId = null, chipConversationId = null) {
  const db = await getDb()
  return db.transaction(async (tx) => {
    const [page] = await tx.select().from(pages).where(eq(pages.id, pageId)).for('update')
    if (!page) throw new Error('No such page')
    if (page.status === 'archived') throw new Error('Archived pages cannot be edited')
    const v = await insertDraft(tx, pageId, sections, {
      seoTitle: seo.seoTitle ?? null, seoDescription: seo.seoDescription ?? null,
      linkName: seo.linkName ?? null, note: seo.note ?? null,
    }, source, userId, chipConversationId)
    await logIn(tx, userId, 'page.draft_created', { entityId: pageId, entityLabel: page.title, details: { version: v.versionNo, source } })
    return v
  })
}

/**
 * Changes a draft in place. Only a draft can be changed: published and superseded
 * versions are never edited. Used by Chip, which keeps one draft per conversation.
 */
export async function saveDraftSections(versionId, sections, seo = {}, userId = null) {
  const errors = validateSections(sections)
  if (errors.length) throw new Error(`Sections are not valid: ${errors.join('; ')}`)
  const db = await getDb()
  return db.transaction(async (tx) => {
    const [v] = await tx.select().from(pageVersions).where(eq(pageVersions.id, versionId)).for('update')
    if (!v) throw new Error('No such version')
    if (v.status !== 'draft') throw new Error(`Only a draft can be changed (this one is ${v.status})`)
    const [page] = await tx.select().from(pages).where(eq(pages.id, v.pageId))
    // An empty string clears a field; a field left out keeps its value.
    const [updated] = await tx.update(pageVersions).set({
      sections,
      seoTitle: seo.seoTitle !== undefined ? seo.seoTitle : v.seoTitle,
      seoDescription: seo.seoDescription !== undefined ? seo.seoDescription : v.seoDescription,
      linkName: seo.linkName !== undefined ? seo.linkName : v.linkName,
    }).where(eq(pageVersions.id, v.id)).returning()
    await logIn(tx, userId, 'page.draft_updated', { entityId: page.id, entityLabel: page.title, details: { version: v.versionNo } })
    return updated
  })
}

/** Marks a draft discarded. Discarded drafts stay in the history and are never shown. */
export async function discardDraft(versionId, userId) {
  const db = await getDb()
  return db.transaction(async (tx) => {
    const [v] = await tx.select().from(pageVersions).where(eq(pageVersions.id, versionId)).for('update')
    if (!v) throw new Error('No such version')
    if (v.status !== 'draft') throw new Error(`Only a draft can be discarded (this one is ${v.status})`)
    const [page] = await tx.select().from(pages).where(eq(pages.id, v.pageId))
    const [out] = await tx.update(pageVersions).set({ status: 'discarded' }).where(eq(pageVersions.id, v.id)).returning()
    await logIn(tx, userId, 'page.draft_discarded', { entityId: page.id, entityLabel: page.title, details: { version: v.versionNo } })
    return out
  })
}

export async function getPage(pageId) {
  const db = await getDb()
  const [row] = await db.select().from(pages).where(eq(pages.id, pageId))
  return row ?? null
}

async function publishIn(tx, versionId, userId) {
  const [v] = await tx.select().from(pageVersions).where(eq(pageVersions.id, versionId))
  if (!v) throw new Error('No such version')
  if (v.status !== 'draft') throw new Error(`Only a draft can be published (this one is ${v.status})`)
  const [page] = await tx.select().from(pages).where(eq(pages.id, v.pageId)).for('update')
  if (page.status === 'archived') throw new Error('Archived pages cannot be published')
  if (page.publishedVersionId) {
    await tx.update(pageVersions).set({ status: 'superseded' }).where(eq(pageVersions.id, page.publishedVersionId))
  }
  const by = await emailOf(tx, userId)
  const [published] = await tx.update(pageVersions)
    .set({ status: 'published', publishedBy: by, publishedAt: sql`now()` })
    .where(eq(pageVersions.id, v.id)).returning()
  // The link name goes live with the version that carries it, and not before.
  await tx.update(pages)
    .set({ status: 'published', publishedVersionId: v.id, updatedAt: sql`now()`, ...(v.linkName ? { title: v.linkName } : {}) })
    .where(eq(pages.id, page.id))
  await logIn(tx, userId, 'page.published', { entityId: page.id, entityLabel: page.title, details: { version: v.versionNo } })
  return published
}

/** Makes a draft the live version. The old live version becomes 'superseded'. */
export async function publishVersion(versionId, userId) {
  const db = await getDb()
  return db.transaction((tx) => publishIn(tx, versionId, userId))
}

/**
 * Undo: copies an older version into a new draft and publishes it. History is
 * never rewritten, so the copy is the newest version.
 */
export async function undoToVersion(pageId, versionId, userId) {
  const db = await getDb()
  return db.transaction(async (tx) => {
    const [target] = await tx.select().from(pageVersions)
      .where(and(eq(pageVersions.id, versionId), eq(pageVersions.pageId, pageId)))
    if (!target) throw new Error('That version does not belong to this page')
    const draft = await insertDraft(tx, pageId, target.sections, {
      seoTitle: target.seoTitle, seoDescription: target.seoDescription, linkName: target.linkName,
      note: `Undo to version ${target.versionNo}`,
    }, 'manual', userId, null)
    return publishIn(tx, draft.id, userId)
  })
}

export async function archivePage(pageId, userId) {
  const db = await getDb()
  return db.transaction(async (tx) => {
    const [page] = await tx.update(pages)
      .set({ status: 'archived', updatedAt: sql`now()` })
      .where(eq(pages.id, pageId)).returning()
    if (!page) throw new Error('No such page')
    await logIn(tx, userId, 'page.archived', { entityId: page.id, entityLabel: page.title })
    return page
  })
}
