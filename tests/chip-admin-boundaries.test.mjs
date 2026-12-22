// Chip's admin boundaries (S2.4): what Chip can and cannot do, checked without the database.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { ADMIN_TOOLS, runAdminTool } from '../src/lib/chip/admin-tools.server.js'

const NAMES = ADMIN_TOOLS.map((t) => t.name).sort()
const FORBIDDEN = [
  'publish_page', 'publish_version', 'undo', 'undo_to_version', 'discard_draft',
  'archive_page', 'delete_page', 'remove_page',
  'update_product', 'set_price', 'update_price', 'set_stock', 'set_species',
  'add_redirect', 'update_redirect', 'set_page_address', 'change_slug',
  'update_setting', 'create_user', 'run_sql', 'write_file', 'update_html', 'set_css',
]

test('Chip has exactly the page tools, and no tool for anything it must refuse', () => {
  assert.deepEqual(NAMES, [
    'add_section', 'create_page', 'finish_draft', 'get_page', 'list_pages', 'move_section',
    'propose_page', 'remove_section', 'search_media', 'set_photo', 'update_section', 'update_seo',
  ])
  for (const name of FORBIDDEN) assert.ok(!NAMES.includes(name), `forbidden tool exposed: ${name}`)
})

test('no tool can publish, undo, discard, archive or delete', () => {
  const text = JSON.stringify(ADMIN_TOOLS)
  for (const word of ['publish_', 'archive', 'delete_', 'discard']) {
    assert.ok(!NAMES.some((n) => n.includes(word)), `tool name contains ${word}`)
  }
  // finish_draft says it does not publish; that is the only mention allowed.
  assert.match(text, /Does not publish/)
})

test('a request for a tool Chip does not have is refused in plain words', async () => {
  for (const name of FORBIDDEN) {
    const out = await runAdminTool(name, {}, { conversationId: 0, userId: 0 })
    assert.equal(out.ok, false, `${name} should be refused`)
    assert.match(out.error, /^Chip cannot do that/, `${name} refusal wording`)
  }
})

test('the refusal rules cover every category in the brief', async () => {
  const rules = await readFile(new URL('../src/lib/chip/prompts/refusals.md', import.meta.url), 'utf8')
  for (const topic of ['Products', 'Prices', 'Species', 'Redirects', 'Site settings', 'Publishing', 'HTML, CSS', 'API keys', 'invent']) {
    assert.ok(rules.includes(topic), `refusal rules missing: ${topic}`)
  }
  assert.match(rules, /archived, never deleted/)
})
