/**
 * Checks the page versioning rules on the local database:
 *   npm run pages:test
 * Creates a test page, publishes two versions, undoes to the first, and checks
 * the history. The test page is archived at the end (pages are never deleted).
 */
import 'dotenv/config'
import { getDb } from '../src/lib/db.server.js'
import { users } from '../src/db/schema.js'
import { createPage, createDraft, publishVersion, undoToVersion, listVersions, getPublishedPage, archivePage } from '../src/lib/pages.server.js'

const db = await getDb()
const [user] = await db.select().from(users).limit(1)
const slug = `s1-test-${Date.now()}`
const text = (heading) => [{ type: 'text', heading, paragraphs: [`${heading} body.`] }]
const results = []
const check = (label, ok) => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`) }

const page = await createPage({ slug, title: 'Versioning test', userId: user?.id })
const v1 = await createDraft(page.id, text('Version one'), {}, 'manual', user?.id)
await publishVersion(v1.id, user?.id)
const v2 = await createDraft(page.id, text('Version two'), {}, 'manual', user?.id)
await publishVersion(v2.id, user?.id)
const undone = await undoToVersion(page.id, v1.id, user?.id)

const history = await listVersions(page.id)
const byNo = Object.fromEntries(history.map((v) => [v.versionNo, v.status]))
console.log('history:', history.map((v) => `v${v.versionNo} ${v.status}`).join(', '))
check('three versions in history', history.length === 3)
check('version 1 superseded', byNo[1] === 'superseded')
check('version 2 superseded', byNo[2] === 'superseded')
check('version 3 (undo copy) published', byNo[3] === 'published' && undone.versionNo === 3)
const live = await getPublishedPage(slug)
check('live page shows version one content', live?.version.sections[0].heading === 'Version one')
check('live pointer is the undo copy', live?.version.id === undone.id)

let rejected = false
try { await createDraft(page.id, [{ type: 'text', paragraphs: ['<b>no html</b>'] }], {}, 'manual', user?.id) } catch { rejected = true }
check('HTML in text is rejected', rejected)

await archivePage(page.id, user?.id)
check('archived page is not served', (await getPublishedPage(slug)) === null)

console.log(`\n${results.filter(Boolean).length}/${results.length} checks passed`)
process.exit(results.every(Boolean) ? 0 : 1)
