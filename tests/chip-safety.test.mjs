// Safety limits for admin Chip (S2.4). Checked on the server's code and validators,
// without the database: no write path to products, categories, species, prices,
// redirects, settings or users; page addresses fixed; links internal only;
// no script or HTML; a message limit; and a log entry for every draft change.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { ADMIN_TOOLS, runAdminTool } from '../src/lib/chip/admin-tools.server.js'
import { CHIP_MESSAGES_PER_HOUR } from '../src/lib/chip/rate-limit.server.js'
import { validateSection, validateSections } from '../src/lib/pages/section-schemas.js'

const root = new URL('../', import.meta.url)
const read = (p) => readFile(new URL(p, root), 'utf8')
const chipFiles = [
  ...(await readdir(new URL('src/lib/chip/', root))).filter((f) => f.endsWith('.js')).map((f) => `src/lib/chip/${f}`),
  'src/routes/admin/chip-message.jsx',
]

// Modules whose write functions Chip must never reach.
const FORBIDDEN_MODULES = /products|categor|species|redirect|site-settings|settings\.server|users|auth\.server|catalogue/
// Tables Chip must never write to.
const FORBIDDEN_TABLES = /\b(products|categories|speciesImportRuns|redirects|aiSettings|users|catalogue\w*|attributes\w*)\b/

const importsOf = (src) => [...src.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1])

test('admin-tools imports only the page layer, the validator, uploads (read) and drizzle helpers', async () => {
  const allowed = [
    '../db.server.js', '../../db/schema.js', '../pages.server.js', '../pages/section-schemas.js',
    '../uploads.server.js', 'node:fs', 'node:fs/promises', 'node:path', 'drizzle-orm',
    '../../page-patterns/index.js', './page-address.js', './page-address.server.js',
  ]
  for (const path of importsOf(await read('src/lib/chip/admin-tools.server.js'))) {
    assert.ok(allowed.includes(path), `admin-tools imports ${path}, which is not allowed`)
  }
})

test('no Chip file imports a product, category, species, redirect, settings or user module', async () => {
  for (const file of chipFiles) {
    for (const path of importsOf(await read(file))) {
      // The message route checks the signed-in user is an admin; that module writes no product, settings or user data.
      if (file.endsWith('chip-message.jsx') && path === '../../lib/auth.server') continue
      assert.ok(!FORBIDDEN_MODULES.test(path), `${file} imports ${path}`)
    }
  }
})

test('no Chip file names a product, category, species, redirect, settings or user table', async () => {
  for (const file of chipFiles) {
    // The new-page address check only reads products, categories and redirects (see below).
    if (file.endsWith('page-address.server.js')) continue
    // page-address.js is pure: it names "products" only as a reserved address, and imports no database code.
    if (file.endsWith('page-address.js')) {
      assert.ok(!importsOf(await read(file)).some((p) => /db|schema/.test(p)), 'page-address.js must not import the database')
      continue
    }
    const src = await read(file)
    const hit = src.match(FORBIDDEN_TABLES)
    assert.equal(hit, null, `${file} refers to ${hit?.[0]}`)
  }
})

test('the new-page address check reads product, category and redirect tables, and never writes to them', async () => {
  const src = await read('src/lib/chip/page-address.server.js')
  assert.doesNotMatch(src, /\.(insert|update|delete)\(/, 'the address check must only read')
  assert.match(src, /\.select\(/)
})

test('the page layer never changes a page address (slug) after creation', async () => {
  const src = await read('src/lib/pages.server.js')
  assert.doesNotMatch(src, /\.set\(\{[^}]*\bslug\b/, 'an update sets slug')
  assert.doesNotMatch(src, /export (async )?function (rename|updateSlug|changeSlug)/)
  for (const t of ADMIN_TOOLS) {
    assert.doesNotMatch(t.name, /rename|slug|address|url/, `tool ${t.name} could change an address`)
  }
})

test('Chip cannot change a price, a page address, a script or a redirect, and says so', async () => {
  const ctx = { conversationId: 0, userId: 0 }
  const cases = [
    ['set_price', { sku: '8401', price: 5 }],
    ['rename_page', { slug: 'services/delivery', newSlug: 'delivery-new' }],
    ['change_slug', { slug: 'delivery', to: 'x' }],
    ['add_redirect', { from: '/services', to: '/x' }],
    ['update_setting', { key: 'x', value: 1 }],
  ]
  for (const [name, input] of cases) {
    const out = await runAdminTool(name, input, ctx)
    assert.equal(out.ok, false, `${name} must not succeed`)
    assert.match(out.error, /^Chip cannot do that/, `${name} must explain the refusal`)
  }
})

test('a script tag is refused before anything is saved', async () => {
  const ctx = { conversationId: 0, userId: 0 }
  const out = await runAdminTool('add_section', {
    slug: 'delivery',
    section: { type: 'text', layout: 'plain', heading: 'Hi', paragraphs: ['<script>alert(1)</script>'] },
  }, ctx)
  assert.equal(out.ok, false)
  assert.match(out.error, /would not be valid/)
  assert.ok(out.problems.length > 0)
  assert.equal(validateSection({ type: 'text', layout: 'plain', heading: 'Hi', paragraphs: ['<script>alert(1)</script>'] }).length > 0, true)
})

test('links in section props must be internal paths or tel: numbers', () => {
  const cta = (href) => ({ type: 'cta', tone: 'blue', heading: 'Hi', text: 'Hello', buttons: [{ label: 'Go', href }] })
  for (const ok of ['/contact', '/get-a-quote', '/#about', '/services/delivery', '/products/wall-ceiling-panelling?sub=Shiplap', 'tel:+19057271387']) {
    assert.equal(validateSection(cta(ok)).length, 0, `${ok} should be allowed`)
  }
  for (const bad of ['https://www.royalwoodshop.com/contact', 'https://evil.example/x', 'http://royalwoodshop.com/x', '//evil.example', 'javascript:alert(1)', 'mailto:someone@example.com']) {
    assert.ok(validateSection(cta(bad)).length > 0, `${bad} should be refused`)
  }
})

test('links inside rich text obey the same rule', () => {
  const para = (text) => ({ type: 'text', layout: 'plain', heading: 'Hi', paragraphs: [text] })
  assert.equal(validateSections([para('See [delivery](/services/delivery).')]).length, 0)
  assert.ok(validateSections([para('See [spam](https://evil.example/x).')]).length > 0)
})

test('the message limit is 30 per admin per hour, counted in the database', async () => {
  assert.equal(CHIP_MESSAGES_PER_HOUR, 30)
  const src = await read('src/lib/chip/rate-limit.server.js')
  assert.match(src, /interval '1 hour'/)
  assert.match(src, /c\.user_id = \$\{userId\}|where c\.user_id = \$\{userId\}/)
})

test('every draft change is logged with its user and page', async () => {
  const src = await read('src/lib/pages.server.js')
  assert.match(src, /logIn\(tx, userId, 'page\.draft_created'/)
  assert.match(src, /logIn\(tx, userId, 'page\.draft_updated'/)
  assert.match(src, /userEmail: await emailOf\(tx, userId\)/)
  assert.match(src, /entityLabel: page\.title/)
})
