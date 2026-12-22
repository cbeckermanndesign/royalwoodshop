// Page patterns (S4.1): each pattern's sections are real section types, its sample
// passes the validator, and its required sections appear in its sample.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PATTERNS, getPattern } from '../src/page-patterns/index.js'
import { SECTION_TYPES, CODE_SLOTS, MAX_SECTIONS_PER_PAGE, validateSections } from '../src/lib/pages/section-schemas.js'

test('there are five patterns with unique names', () => {
  assert.deepEqual(PATTERNS.map((p) => p.name), ['servicePage', 'infoPage', 'resourcePage', 'landingPage', 'referencePage'])
  assert.equal(new Set(PATTERNS.map((p) => p.name)).size, PATTERNS.length)
  assert.equal(getPattern('nope'), null)
})

for (const p of PATTERNS) {
  test(`${p.name}: sample content passes validateSections`, () => {
    assert.deepEqual(validateSections(p.sample), [])
    assert.ok(p.sample.length <= MAX_SECTIONS_PER_PAGE)
  })

  test(`${p.name}: every section type is in the registry, with a description and an ordered list`, () => {
    assert.ok(p.description.length > 150, 'description too short for Chip')
    for (const s of p.sections) {
      assert.ok(SECTION_TYPES.includes(s.type), `${s.type} is not a section type`)
      assert.equal(typeof s.required, 'boolean', `${s.type} must say required or optional`)
      assert.ok(s.purpose && s.purpose.length > 10, `${s.type} needs a purpose`)
    }
  })

  test(`${p.name}: required sections appear in the sample, in the pattern's order`, () => {
    const req = p.sections.filter((s) => s.required)
    let at = 0
    for (const s of req) {
      const found = p.sample.findIndex((x, i) => i >= at && x.type === s.type && (!s.layout || x.layout === s.layout) && (!s.size || x.size === s.size))
      assert.ok(found >= 0, `${p.name} sample is missing required ${s.type}${s.layout ? '/' + s.layout : ''}${s.size ? ':' + s.size : ''}`)
      at = found + 1
    }
  })

  test(`${p.name}: no code slots in the sample`, () => {
    for (const s of p.sample) {
      assert.equal(s.slotAfter, undefined, 'sample must not use code slots')
      assert.equal(s.sideSlot, undefined, 'sample must not use code slots')
    }
    assert.ok(CODE_SLOTS.length > 0)
  })
}
