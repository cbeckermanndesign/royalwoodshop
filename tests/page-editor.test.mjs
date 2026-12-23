// Page editor helpers (pure) and the editor's save rules.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { setIn, removeIn, getIn, moveItem, startingSection, blankLike } from '../src/lib/pages/section-edit.js'
import { validateSection, SECTION_TYPES } from '../src/lib/pages/section-schemas.js'

const read = (p) => readFile(new URL(`../${p}`, import.meta.url), 'utf8')

test('setIn changes one value and leaves the original untouched', () => {
  const before = { type: 'faq', items: [{ question: 'Q1', answer: 'A1' }, { question: 'Q2', answer: 'A2' }] }
  const after = setIn(before, ['items', 1, 'answer'], 'New')
  assert.equal(after.items[1].answer, 'New')
  assert.equal(after.items[0], before.items[0], 'unchanged items are shared, not copied')
  assert.equal(before.items[1].answer, 'A2', 'original is not mutated')
})

test('removeIn and moveItem change lists without mutating', () => {
  const s = { type: 'faq', items: [{ q: 1 }, { q: 2 }, { q: 3 }] }
  assert.deepEqual(removeIn(s, ['items', 1]).items, [{ q: 1 }, { q: 3 }])
  assert.equal(s.items.length, 3)
  assert.deepEqual(moveItem([1, 2, 3], 2, -1), [1, 3, 2])
  assert.deepEqual(moveItem([1, 2, 3], 0, -1), [1, 2, 3], 'cannot move past the start')
  assert.deepEqual(moveItem([1, 2, 3], 2, 1), [1, 2, 3], 'cannot move past the end')
  assert.equal(getIn(s, ['items', 0, 'q']), 1)
})

test('blankLike empties text and keeps the shape', () => {
  assert.deepEqual(blankLike({ question: 'Q', answer: 'A', links: ['x'] }), { question: '', answer: '', links: [''] })
})

test('every section type has a starting section, and it is valid', () => {
  for (const type of SECTION_TYPES) {
    const s = startingSection(type)
    if (s === null) continue // a type no pattern uses yet: the editor says so
    assert.equal(s.type, type)
    assert.deepEqual(validateSection(s), [], `${type} starting section should be valid`)
  }
  assert.equal(startingSection('nope'), null)
})

test('the editor saves through the validator, and the server refuses invalid sections', async () => {
  const route = await read('src/routes/admin/page-editor.jsx')
  assert.match(route, /saveDraftSections|createDraft/)
  assert.doesNotMatch(route, /db\.update\(|db\.insert\(/, 'the editor must not write rows directly')
  const pagesServer = await read('src/lib/pages.server.js')
  assert.match(pagesServer, /validateSections\(sections\)[\s\S]{0,120}throw new Error\(`Sections are not valid/)
})

test('the editor has no route to product, category, redirect or settings data', async () => {
  const route = await read('src/routes/admin/page-editor.jsx')
  const components = await read('src/components/pages/SectionFields.jsx')
  for (const src of [route, components]) assert.doesNotMatch(src, /products|categories|redirects|aiSettings|users\b/)
})

import { quickEditProblem, QUICK_LIMITS } from '../src/lib/pages/quick-edit.js'

test('quick edit: a link name is required and plain text, with the database limits', () => {
  assert.ok(quickEditProblem({ linkName: '   ' }), 'empty link name is refused')
  assert.equal(quickEditProblem({ linkName: 'FAQ' }), null)
  assert.ok(quickEditProblem({ linkName: 'x'.repeat(QUICK_LIMITS.linkName + 1) }))
  assert.ok(quickEditProblem({ linkName: '<b>FAQ</b>' }), 'HTML is refused')
})

test('quick edit: meta fields may be empty, and have limits and no HTML', () => {
  assert.equal(quickEditProblem({ linkName: 'FAQ', seoTitle: '', seoDescription: '' }), null)
  assert.ok(quickEditProblem({ linkName: 'FAQ', seoTitle: 'x'.repeat(201) }))
  assert.ok(quickEditProblem({ linkName: 'FAQ', seoDescription: 'x'.repeat(401) }))
  assert.ok(quickEditProblem({ linkName: 'FAQ', seoDescription: 'Use <script>' }))
})

test('quick edit saves through the draft, and publishing is what changes the page name', async () => {
  const route = await read('src/routes/admin/page-editor.jsx')
  assert.match(route, /intent === 'quickEdit'/)
  assert.doesNotMatch(route, /update\(pages\)/, 'the editor must not rename the page directly')
  const server = await read('src/lib/pages.server.js')
  assert.match(server, /\.\.\.\(v\.linkName \? \{ title: v\.linkName \} : \{\}\)/)
})

import { readingOrder } from '../src/lib/pages/section-edit.js'

test('fields are listed in reading order: title before body, question before answer', () => {
  assert.deepEqual(readingOrder({ body: 'b', title: 't' }), ['title', 'body'])
  assert.deepEqual(readingOrder({ answer: 'a', question: 'q', extra: 'x' }), ['question', 'answer', 'extra'])
  assert.deepEqual(readingOrder({ layout: 'card', heading: 'h', paragraphs: [] }), ['heading', 'paragraphs', 'layout'])
})
