/**
 * Seeds one page from scripts/seed-pages/<slug>.js.
 *
 *   node scripts/seed-page.mjs scripts/seed-pages/faq.js            (dry run)
 *   node scripts/seed-page.mjs scripts/seed-pages/faq.js --write    (saves a draft if the content changed)
 *   node scripts/seed-page.mjs scripts/seed-pages/faq.js --write --publish
 *
 * Running it again with the same content saves nothing new.
 */
import 'dotenv/config'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { eq } from 'drizzle-orm'
import { getDb } from '../src/lib/db.server.js'
import { pages, users } from '../src/db/schema.js'
import { validateSections } from '../src/lib/pages/section-schemas.js'
import { getPageBySlug, createPage, createDraft, listVersions, publishVersion } from '../src/lib/pages.server.js'

const [file, ...flags] = process.argv.slice(2)
if (!file) { console.error('usage: node scripts/seed-page.mjs <seed file> [--write] [--publish]'); process.exit(1) }
const write = flags.includes('--write')
const publish = flags.includes('--publish')
const { slug, title, seo = {}, sections } = await import(pathToFileURL(resolve(file)).href)

const errors = validateSections(sections)
if (errors.length) { console.log('NOT seeded. Validation errors:'); errors.forEach((e) => console.log('  - ' + e)); process.exit(2) }
console.log(`page: ${slug} (${sections.length} sections)`)

const db = await getDb()
const [admin] = await db.select().from(users).where(eq(users.role, 'admin')).limit(1)
const userId = admin?.id ?? null

let page = await getPageBySlug(slug)
const versions = page ? await listVersions(page.id) : []
const latest = versions[0]
// Postgres reorders JSON keys, so compare with keys in a fixed order.
const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x))
  ? Object.fromEntries(Object.keys(x).sort().map((key) => [key, x[key]])) : x)
const same = latest && latest.source === 'migration'
  && canon(latest.sections) === canon(sections)
  && (latest.seoTitle ?? null) === (seo.seoTitle ?? null)
  && (latest.seoDescription ?? null) === (seo.seoDescription ?? null)

if (same) console.log(`unchanged: draft v${latest.versionNo} already has this content`)
else console.log(latest ? 'changed: will save a new draft' : 'new page: will create it with a first draft')

if (!write) { console.log('dry run only. Add --write to save.'); process.exit(0) }

if (!page) page = await createPage({ slug, title, userId })
let draft = latest
if (!same) draft = await createDraft(page.id, sections, seo, 'migration', userId)
if (!same) console.log(`draft v${draft.versionNo} saved`)

if (publish) {
  if (page.publishedVersionId === draft.id) console.log(`v${draft.versionNo} is already live`)
  else { await publishVersion(draft.id, userId); console.log(`published v${draft.versionNo}`) }
}
process.exit(0)
