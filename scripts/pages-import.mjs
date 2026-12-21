/**
 * Imports one page's sections as a DRAFT version. Never sets a live version.
 *
 *   node scripts/pages-import.mjs src/lib/pages/migrations/core-values.js           (dry run: validates only)
 *   node scripts/pages-import.mjs src/lib/pages/migrations/core-values.js --write   (writes a draft version)
 *
 * Re-running with --write adds another draft version; it does not replace older ones.
 */
import 'dotenv/config'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { eq, desc, sql } from 'drizzle-orm'
import { getDb } from '../src/lib/db.server.js'
import { pages, pageVersions } from '../src/db/schema.js'
import { validateSections } from '../src/lib/pages/section-schemas.js'

const [file, flag] = process.argv.slice(2)
if (!file) { console.error('usage: node scripts/pages-import.mjs <module> [--write]'); process.exit(1) }
const mod = await import(pathToFileURL(resolve(file)).href)
const { slug, title, sections } = mod

const errors = validateSections(sections)
console.log(`page: ${slug} (${sections.length} sections)`)
if (errors.length) {
  console.log('NOT imported. Validation errors:')
  for (const e of errors) console.log(`  - ${e}`)
  process.exit(2)
}
console.log('validation: ok')

if (flag !== '--write') { console.log('dry run only. Add --write to save a draft version.'); process.exit(0) }

const db = await getDb()
await db.insert(pages).values({ slug, title, status: 'draft' }).onConflictDoNothing({ target: pages.slug })
const [page] = await db.select().from(pages).where(eq(pages.slug, slug))
const [last] = await db.select({ n: pageVersions.versionNo }).from(pageVersions)
  .where(eq(pageVersions.pageId, page.id)).orderBy(desc(pageVersions.versionNo)).limit(1)
const versionNo = (last?.n ?? 0) + 1
await db.insert(pageVersions).values({
  pageId: page.id, versionNo, sections, status: 'draft', source: 'migration',
  note: `Imported draft from ${file}`, createdBy: 'import script',
})
await db.update(pages).set({ updatedAt: sql`now()` }).where(eq(pages.id, page.id))
console.log(`saved draft version ${versionNo} of ${slug}. Live version unchanged.`)
process.exit(0)
