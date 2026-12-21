import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateSection, validateSections, SECTION_TYPES } from '../src/lib/pages/section-schemas.js'

const ok = (s) => assert.deepEqual(validateSection(s), [], JSON.stringify(s))
const bad = (s, pattern) => {
  const errs = validateSection(s)
  assert.ok(errs.length > 0, `expected an error for ${JSON.stringify(s)}`)
  assert.ok(errs.some((e) => pattern.test(e)), `no error matching ${pattern} in ${errs.join(' | ')}`)
}

const valid = {
  hero: { type: 'hero', heading: 'Finishing supply since 1982', text: 'Mouldings and doors.', button: { label: 'Shop', href: '/products' } },
  text: { type: 'text', heading: 'About', paragraphs: ['First paragraph.', 'Second paragraph.'] },
  image_text: { type: 'image_text', heading: 'Room', imageKey: '/uploads/room.webp', alt: 'A finished room', imageSide: 'left', paragraphs: ['Text.'] },
  product_cards: { type: 'product_cards', heading: 'Popular', productCodes: ['BAS-7K2', 'CRO-500'] },
  cta: { type: 'cta', heading: 'Get a quote', text: 'Tell us what you need.', buttons: [{ label: 'Quote', href: '/get-a-quote' }] },
  faq: { type: 'faq', heading: 'Questions', items: [{ question: 'Delivery?', answer: 'Yes, in the GTA.' }] },
  spec_table: { type: 'spec_table', heading: 'Sizes', columns: ['Size', 'Price'], rows: [['1x4', 'Call'], ['1x6', 'Call']] },
  gallery: { type: 'gallery', heading: 'Gallery', images: [{ imageKey: '/uploads/a.webp', alt: 'Door' }] },
}

test('the 8 approved types are exactly these', () => {
  assert.deepEqual(SECTION_TYPES, ['hero', 'text', 'image_text', 'product_cards', 'cta', 'faq', 'spec_table', 'gallery'])
})

for (const type of SECTION_TYPES) {
  test(`valid ${type} section passes`, () => ok(valid[type]))
}

test('an unknown type is refused', () => bad({ type: 'video' }, /must be one of/))
test('a field that is not allowed for the type is refused', () => bad({ ...valid.text, css: 'color:red' }, /not a field/))
test('HTML in text is refused', () => bad({ type: 'text', paragraphs: ['<b>bold</b>'] }, /no HTML/))
test('a script tag is refused', () => bad({ type: 'text', paragraphs: ['<script>x</script>'] }, /no HTML/))
test('an external link is refused', () => bad({ ...valid.cta, buttons: [{ label: 'Go', href: 'https://evil.example/' }] }, /royalwoodshop\.com or a path/))
test('a javascript link is refused', () => bad({ ...valid.cta, buttons: [{ label: 'Go', href: 'javascript:alert(1)' }] }, /royalwoodshop\.com or a path/))
test('a protocol-relative link is refused', () => bad({ ...valid.cta, buttons: [{ label: 'Go', href: '//evil.example' }] }, /royalwoodshop\.com or a path/))
test('image outside the media folders is refused', () => bad({ ...valid.image_text, imageKey: 'https://evil.example/x.png' }, /media library/))
test('too many paragraphs is refused', () => bad({ type: 'text', paragraphs: Array(21).fill('x') }, /at most 20/))
test('a long paragraph is refused', () => bad({ type: 'text', paragraphs: ['x'.repeat(1201)] }, /1200 characters/))
test('a spec row with the wrong number of cells is refused', () => bad({ ...valid.spec_table, rows: [['1x4']] }, /2 cells/))
test('imageSide other than left or right is refused', () => bad({ ...valid.image_text, imageSide: 'top' }, /left or right/))
test('a hero with no heading is refused', () => bad({ type: 'hero', text: 'x' }, /heading: is required|heading.*required/))
test('a non-object section is refused', () => bad('hero', /must be an object/))

test('a page needs at least one section', () => assert.deepEqual(validateSections([]), ['sections: a page needs at least one section']))
test('more than 30 sections is refused', () => {
  const many = Array(31).fill(valid.text)
  assert.match(validateSections(many)[0], /at most 30/)
})
test('a valid page passes', () => assert.deepEqual(validateSections([valid.hero, valid.faq]), []))
test('errors point at the section number', () => {
  const errs = validateSections([valid.hero, { type: 'text', paragraphs: ['<i>x</i>'] }])
  assert.ok(errs.some((e) => e.startsWith('sections[1]')), errs.join(' | '))
})

test('cta accepts two buttons', () => assert.deepEqual(validateSection({ ...valid.cta, buttons: [{ label: 'A', href: '/a' }, { label: 'B', href: '/b' }] }), []))
test('cta refuses three buttons', () => bad({ ...valid.cta, buttons: [{ label: 'A', href: '/a' }, { label: 'B', href: '/b' }, { label: 'C', href: '/c' }] }, /at most 2/))
test('a less-than figure in plain text is allowed', () => assert.deepEqual(validateSection({ type: 'text', paragraphs: ['Under <0.5% of forests are harvested.'] }), []))
test('a greater-than sign in plain text is allowed', () => assert.deepEqual(validateSection({ type: 'text', paragraphs: ['Growth > removals.'] }), []))
test('stat-cards need exactly two columns', () => bad({ type: 'spec_table', layout: 'stat-cards', columns: ['A', 'B', 'C'], rows: [['1', '2', '3']] }, /exactly 2 columns/))
test('stat-cards with two columns is accepted', () => assert.deepEqual(validateSection({ type: 'spec_table', layout: 'stat-cards', columns: ['Figure', 'Label'], rows: [['91%', 'Of forest cover']] }), []))
test('a tile needs paragraphs', () => bad({ type: 'text', layout: 'tile', heading: 'Extensive Inventory' }, /paragraphs.*required/))
test('a heading-only white band section is allowed', () => assert.deepEqual(validateSection({ type: 'text', band: 'white', heading: 'What Sets Us Apart' }), []))
test('a checklist needs its items', () => bad({ type: 'text', layout: 'checklist', heading: 'Why us' }, /paragraphs.*required/))
test('a panel with a note and one button is allowed', () => assert.deepEqual(validateSection({ type: 'cta', layout: 'panel', band: 'parchment', heading: 'Pricing', text: 'Matched.', note: 'Since 1982.', buttons: [{ label: 'Get in Touch', href: '/contact' }] }), []))
