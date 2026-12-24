// New pages (S4.2 + S4.3): address rules, outline checks, the approval gate, and public visibility.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { addressFormatProblem, outlineProblem, ROUTE_SEGMENTS } from '../src/lib/chip/page-address.js'
import { PATTERNS, getPattern } from '../src/page-patterns/index.js'
import { ADMIN_TOOLS } from '../src/lib/chip/admin-tools.server.js'

const read = (p) => readFile(new URL(`../${p}`, import.meta.url), 'utf8')

test('a valid new address passes', () => {
  assert.equal(addressFormatProblem('choosing-stair-parts'), null)
  assert.equal(addressFormatProblem('abc'), null)
  assert.equal(addressFormatProblem('a'.repeat(60)), null)
})

test('addresses must be 3 to 60 lowercase letters, numbers and hyphens', () => {
  for (const bad of ['ab', 'a'.repeat(61), 'Stair-Parts', 'stair_parts', 'stair parts', 'stairs/parts', 'stairs?x', 'stairs.html', '']) {
    assert.ok(addressFormatProblem(bad), `${JSON.stringify(bad)} should be refused`)
  }
  assert.ok(addressFormatProblem(null))
})

test('no address may start or end with a hyphen', () => {
  assert.ok(addressFormatProblem('-stairs'))
  assert.ok(addressFormatProblem('stairs-'))
})

test('products and admin are reserved, and so is every fixed site address', () => {
  assert.ok(addressFormatProblem('products'))
  assert.ok(addressFormatProblem('admin'))
  for (const seg of ['contact', 'blog', 'services', 'resources', 'get-a-quote', 'the-royal-edge', 'api']) {
    assert.ok(ROUTE_SEGMENTS.has(seg), `${seg} should be a site route`)
    assert.ok(addressFormatProblem(seg), `${seg} should be refused`)
  }
})

test('the article route for blog posts is not treated as a fixed site address', () => {
  // ':slug' is the blog article route; it is not a reserved word.
  assert.equal(ROUTE_SEGMENTS.has(':slug'), false)
})

test('an outline must follow its pattern: known types, in order, required ones present', () => {
  const info = getPattern('infoPage')
  assert.equal(outlineProblem(info, [
    { type: 'hero', purpose: 'Names the subject' },
    { type: 'text', purpose: 'Introduction' },
    { type: 'text', purpose: 'Points' },
    { type: 'cta', purpose: 'Next step' },
  ]), null)
  assert.ok(outlineProblem(info, [{ type: 'hero', purpose: 'x' }, { type: 'cta', purpose: 'x' }]).includes('text'), 'a required text section is missing')
  assert.ok(outlineProblem(info, [{ type: 'cta', purpose: 'x' }, { type: 'hero', purpose: 'x' }]), 'order matters')
  assert.ok(outlineProblem(info, [{ type: 'hero', purpose: 'x' }, { type: 'gallery', purpose: 'x' }, { type: 'text', purpose: 'x' }, { type: 'cta', purpose: 'x' }]), 'gallery is not in the pattern')
})

test('every pattern has an outline check that accepts its own required shape', () => {
  for (const p of PATTERNS) {
    const outline = p.sections.filter((s) => s.required).map((s) => ({ type: s.type, purpose: 'Sample purpose' }))
    assert.equal(outlineProblem(p, outline), null, `${p.name} required shape should be accepted`)
  }
})

test('Chip has the new-page tools, and create_page says it needs approval', () => {
  const create = ADMIN_TOOLS.find((t) => t.name === 'create_page')
  const propose = ADMIN_TOOLS.find((t) => t.name === 'propose_page')
  assert.ok(propose && create)
  assert.match(create.description, /approved/i)
  assert.match(propose.description, /No page is created until staff press Approve/)
  assert.equal(ADMIN_TOOLS.some((t) => /^approve/.test(t.name)), false, 'Chip must have no approve tool')
})

test('the new-page rule is in the prompt that every turn loads', async () => {
  const rules = await read('src/lib/chip/prompts/new-pages.md')
  assert.match(rules, /always propose an outline first/)
  assert.match(rules, /Never create a page without an approved outline/)
})

test('a draft is never served publicly: the public address shows only published pages', async () => {
  const src = await read('src/routes/article.jsx')
  assert.match(src, /getPublishedPage\(params\.slug\)/)
  assert.doesNotMatch(src, /getDraft|status === 'draft'/)
})

test('only the Approve route approves an outline', async () => {
  const src = await read('src/routes/admin/chip-outline.jsx')
  assert.match(src, /eq\(chipOutlines\.userId, user\.id\)/)
  assert.match(src, /eq\(chipOutlines\.status, 'proposed'\)/)
})

import { imagesProblem, base64Bytes, IMAGE_LIMITS } from '../src/lib/chip/attachments.js'

const tiny = 'iVBORw0KGgo='
test('attachments: up to 3 PNG/JPEG/WebP/GIF screenshots, 4 MB each', () => {
  assert.equal(imagesProblem(undefined), null)
  assert.equal(imagesProblem([]), null)
  assert.equal(imagesProblem([{ mediaType: 'image/png', data: tiny }]), null)
  assert.ok(imagesProblem([{ mediaType: 'image/svg+xml', data: tiny }]), 'SVG is refused')
  assert.ok(imagesProblem([{ mediaType: 'text/html', data: tiny }]), 'HTML is refused')
  assert.ok(imagesProblem(Array(IMAGE_LIMITS.count + 1).fill({ mediaType: 'image/png', data: tiny })), 'too many is refused')
  assert.ok(imagesProblem([{ mediaType: 'image/png', data: 'not base64!' }]), 'bad data is refused')
  assert.ok(imagesProblem('x'), 'not a list is refused')
})

test('attachments: decoded size is counted, and the 4 MB limit is enforced', () => {
  assert.equal(base64Bytes('AAAA'), 3)
  assert.equal(base64Bytes('AA=='), 1)
  const big = 'A'.repeat(Math.ceil((IMAGE_LIMITS.bytesEach + 10) * 4 / 3))
  assert.ok(imagesProblem([{ mediaType: 'image/png', data: big }]))
})
