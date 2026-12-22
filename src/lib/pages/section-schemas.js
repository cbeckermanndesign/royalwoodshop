/**
 * The 8 approved section types for editable pages.
 *
 * A page is a list of sections. Each section is plain data: a `type` and the
 * fields that type allows. Nothing here accepts HTML, CSS or code. Text is
 * plain strings and paragraphs are separate array items, so the renderer
 * decides the markup.
 *
 * Checks here are about shape and size only. Whether a product code exists or
 * an image key is in the media library is checked when a page is published,
 * not here, so this module stays free of database access.
 */

export const SECTION_TYPES = [
  'hero',
  'text',
  'image_text',
  'product_cards',
  'cta',
  'faq',
  'spec_table',
  'gallery',
]

export const MAX_SECTIONS_PER_PAGE = 30

/* Code blocks a page can show. The form, testimonials and shared lists stay in code;
   a section can name one to show after it (slotAfter), or beside it (text sideSlot). */
export const CODE_SLOTS = ['enquiry-form', 'testimonials', 'other-services', 'downloads', 'contact-form', 'map']

/** Links in section content: an internal path (optionally with a #anchor), or a tel: number. No external sites. */
const INTERNAL_PATH = /^\/(?!\/)[A-Za-z0-9/_.~-]*(\?[A-Za-z0-9=&%._~+-]*)?(#[A-Za-z0-9_-]+)?$/
const RICH_HREF = new RegExp(`^(${INTERNAL_PATH.source.slice(1, -1)}|tel:[+0-9-]+)$`)
/* Links in text are written [label](href). Only pages on this site, https links and tel: numbers. */
function checkRich(text, path, c) {
  for (const m of text.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    if (!RICH_HREF.test(m[2])) c.fail(path, 'links must be a page on this site (a path starting with /) or a tel: number')
  }
}

export const LIMITS = {
  heading: 120,
  text: 300,
  paragraph: 1200,
  label: 60,
  alt: 200,
  cell: 200,
  imageKey: 300,
  productCode: 60,
}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

class Checker {
  constructor() { this.errors = [] }
  fail(path, message) { this.errors.push(`${path}: ${message}`) }

  string(v, path, { max, min = 0, required = true } = {}) {
    if (v === undefined || v === null || v === '') {
      if (required && min > 0) this.fail(path, 'is required')
      return
    }
    if (typeof v !== 'string') return this.fail(path, 'must be text')
    const t = v.trim()
    if (t.length < min) return this.fail(path, 'is required')
    if (t.length > max) this.fail(path, `must be ${max} characters or fewer`)
    // Plain text may contain < and > ("<0.5%"); only tag-like markup is refused.
    if (/<\/?[a-zA-Z!?]/.test(t)) this.fail(path, 'must not contain HTML tags (no HTML)')
    // Any markdown link in any text field must go to this site or a tel: number.
    checkRich(t, path, this)
  }

  href(v, path) {
    if (typeof v !== 'string' || v.length === 0) return this.fail(path, 'must be a link')
    if (v.length > 300) return this.fail(path, 'link is too long')
    if (!INTERNAL_PATH.test(v)) this.fail(path, 'must be a page on this site: a path starting with /')
  }

  button(v, path, { required = true } = {}) {
    if (v === undefined || v === null) {
      if (required) this.fail(path, 'is required')
      return
    }
    if (!isPlainObject(v)) return this.fail(path, 'must be an object with label and href')
    this.string(v.label, `${path}.label`, { max: LIMITS.label, min: 1 })
    if (typeof v.href === 'string' && /^tel:[+0-9-]+$/.test(v.href)) return
    this.href(v.href, `${path}.href`)
  }

  list(v, path, { min = 0, max, item }) {
    if (!Array.isArray(v)) return this.fail(path, 'must be a list')
    if (v.length < min) this.fail(path, `needs at least ${min} item${min === 1 ? '' : 's'}`)
    if (v.length > max) this.fail(path, `can have at most ${max} items`)
    v.forEach((x, i) => item(x, `${path}[${i}]`))
  }

  imageKey(v, path) {
    this.string(v, path, { max: LIMITS.imageKey, min: 1 })
    if (typeof v === 'string' && v.length && !/^\/?(uploads|assets|images)\//.test(v)) {
      this.fail(path, 'must be an image from the media library')
    }
  }
}

const FIELDS = {
  hero(s, c) {
    c.string(s.heading, 'heading', { max: LIMITS.heading, min: 1 })
    c.string(s.text, 'text', { max: LIMITS.text })
    if (s.button !== undefined) c.button(s.button, 'button', { required: false })
    if (s.imageKey !== undefined) c.imageKey(s.imageKey, 'imageKey')
    if (s.breadcrumb !== undefined) c.list(s.breadcrumb, 'breadcrumb', { min: 1, max: 4, item: (b, path) => (b && b.href === undefined ? c.string(b.label, `${path}.label`, { max: LIMITS.label, min: 1 }) : c.button(b, path)) })
    if (s.size !== undefined && !['standard', 'large', 'index', 'split', 'form', 'aside', 'contact', 'areas'].includes(s.size)) c.fail('size', 'must be standard, large, index, split, form, aside, contact or areas')
    if (s.size === 'areas') {
      c.string(s.heading, 'heading', { max: LIMITS.heading, min: 1 })
      c.string(s.text, 'text', { max: LIMITS.text, min: 1 })
      c.button(s.button, 'button')
      c.string(s.areasLabel, 'areasLabel', { max: LIMITS.heading, min: 1 })
      c.list(s.areas, 'areas', { min: 1, max: 12, item: (a, p) => c.string(a, p, { max: LIMITS.label, min: 1 }) })
      if (s.extra !== undefined) c.string(s.extra, 'extra', { max: LIMITS.label, min: 1 })
      if (s.note !== undefined) c.string(s.note, 'note', { max: LIMITS.text, min: 1 })
    }
    if (s.size === 'contact') {
      c.string(s.heading, 'heading', { max: LIMITS.heading, min: 1 })
      c.string(s.text, 'text', { max: LIMITS.text, min: 1 })
      c.list(s.details, 'details', { min: 1, max: 6, item: (d, path) => {
        if (!isPlainObject(d)) return c.fail(path, 'must be an object')
        c.string(d.label, `${path}.label`, { max: LIMITS.label, min: 1 })
        c.list(d.lines, `${path}.lines`, { min: 1, max: 4, item: (l, p) => { c.string(l, p, { max: LIMITS.text, min: 1 }); if (typeof l === 'string') checkRich(l, p, c) } })
      } })
    }
    if (s.size === 'aside' && s.card !== undefined) {
      if (!isPlainObject(s.card)) c.fail('card', 'must be an object')
      else { c.string(s.card.eyebrow, 'card.eyebrow', { max: LIMITS.heading, min: 1 }); c.string(s.card.value, 'card.value', { max: LIMITS.heading, min: 1 }); c.string(s.card.text, 'card.text', { max: LIMITS.text, required: false }) }
    }
    if (s.size === 'form') {
      c.string(s.columnHeading, 'columnHeading', { max: LIMITS.heading, min: 1 })
      c.list(s.items, 'items', { min: 1, max: 10, item: (it, path) => { if (!isPlainObject(it)) return c.fail(path, 'must be an object'); c.string(it.title, `${path}.title`, { max: LIMITS.heading, min: 1 }); c.string(it.body, `${path}.body`, { max: 600, min: 1 }) } })
      if (s.more !== undefined) {
        if (!isPlainObject(s.more)) c.fail('more', 'must be an object')
        else { c.string(s.more.title, 'more.title', { max: LIMITS.heading, min: 1 }); c.string(s.more.body, 'more.body', { max: 600, min: 1 }); checkRich(s.more.body, 'more.body', c); c.button(s.more.link, 'more.link') }
      }
      if (s.sideSlot !== 'enquiry-form') c.fail('sideSlot', 'must be enquiry-form')
    }
    if (s.eyebrow !== undefined) c.string(s.eyebrow, 'eyebrow', { max: LIMITS.heading, min: 1 })
    if (s.textWidth !== undefined && !['standard', 'narrow'].includes(s.textWidth)) c.fail('textWidth', 'must be standard or narrow')
  },
  text(s, c) {
    if (s.layout !== undefined && !['plain', 'card', 'tile', 'checklist', 'letter-index', 'definitions', 'tip', 'photo-tile', 'link-card', 'reasons', 'price', 'list-and-aside', 'steps', 'resources-band', 'value-card', 'promises', 'quote', 'downloads-list'].includes(s.layout)) c.fail('layout', 'must be plain, card, tile, checklist, letter-index, definitions, tip, photo-tile, link-card, reasons, price, list-and-aside, steps, resources-band, value-card, promises, quote or downloads-list')
    if (s.layout === 'downloads-list') return
    if (s.layout === 'promises') {
      c.list(s.items, 'items', { min: 1, max: 6, item: (it, p) => {
        if (!isPlainObject(it)) return c.fail(p, 'must be an object')
        if (!['tag', 'shield', 'clipboard', 'truck'].includes(it.icon)) c.fail(`${p}.icon`, 'must be tag, shield, clipboard or truck')
        c.string(it.title, `${p}.title`, { max: LIMITS.heading, min: 1 })
        c.string(it.body, `${p}.body`, { max: LIMITS.text, min: 1 })
      } })
      return
    }
    if (s.layout === 'quote') {
      c.string(s.heading, 'heading', { max: LIMITS.heading, min: 1 })
      c.string(s.text, 'text', { max: LIMITS.text, min: 1 })
      checkRich(s.text, 'text', c)
      return
    }
    if (s.layout === 'value-card') {
      c.string(s.heading, 'heading', { max: LIMITS.heading, min: 1 })
      c.list(s.paragraphs, 'paragraphs', { min: 1, max: 1, item: (p, path) => c.string(p, path, { max: LIMITS.paragraph, min: 1 }) })
      return
    }
    if (s.layout === 'steps') {
      c.list(s.items, 'items', { min: 1, max: 10, item: (it, path) => {
        if (!isPlainObject(it)) return c.fail(path, 'must be an object')
        c.string(it.title, `${path}.title`, { max: LIMITS.heading, min: 1 })
        if (it.body !== undefined) c.string(it.body, `${path}.body`, { max: 600, min: 1 })
        if (it.rows !== undefined) c.list(it.rows, `${path}.rows`, { min: 1, max: 10, item: (r, p) => { if (!isPlainObject(r)) return c.fail(p, 'must be an object'); c.string(r.term, `${p}.term`, { max: LIMITS.label, min: 1 }); c.string(r.value, `${p}.value`, { max: 300, min: 1 }) } })
        if (it.image !== undefined) {
          if (!isPlainObject(it.image)) c.fail(`${path}.image`, 'must be an object')
          else { if (typeof it.image.src !== 'string' || !/^\/images\/[A-Za-z0-9_\/.-]+$/.test(it.image.src)) c.fail(`${path}.image.src`, 'must be a /images/ path'); c.string(it.image.alt, `${path}.image.alt`, { max: LIMITS.alt, min: 1 }) }
        }
        if (it.after !== undefined) c.string(it.after, `${path}.after`, { max: 600, min: 1 })
      } })
      if (s.pairs !== undefined) c.list(s.pairs, 'pairs', { min: 1, max: 2, item: (pr, p) => {
        if (!isPlainObject(pr)) return c.fail(p, 'must be an object')
        c.string(pr.title, `${p}.title`, { max: LIMITS.heading, min: 1 })
        c.list(pr.items, `${p}.items`, { min: 1, max: 12, item: (x, q) => c.string(x, q, { max: 300, min: 1 }) })
        if (pr.note !== undefined) c.string(pr.note, `${p}.note`, { max: LIMITS.text, min: 1 })
      } })
      return
    }
    if (s.layout === 'resources-band') {
      c.string(s.heading, 'heading', { max: LIMITS.heading, min: 1 })
      return
    }
    if (s.layout === 'list-and-aside') {
      c.string(s.heading, 'heading', { max: LIMITS.heading, min: 1 })
      c.list(s.items, 'items', { min: 1, max: 20, item: (it, path) => c.string(it, path, { max: LIMITS.text, min: 1 }) })
      if (s.note !== undefined) c.string(s.note, 'note', { max: LIMITS.text, min: 1 })
      if (s.aside !== undefined) {
        if (!isPlainObject(s.aside)) c.fail('aside', 'must be an object')
        else { c.string(s.aside.heading, 'aside.heading', { max: LIMITS.heading, min: 1 }); c.list(s.aside.items, 'aside.items', { min: 1, max: 10, item: (it, path) => c.string(it, path, { max: LIMITS.text, min: 1 }) }) }
      }
      return
    }
    if (s.layout === 'price') {
      c.string(s.eyebrow, 'eyebrow', { max: LIMITS.heading, required: false })
      c.string(s.heading, 'heading', { max: LIMITS.heading, min: 1 })
      c.string(s.text, 'text', { max: LIMITS.text, min: 1 })
      c.button(s.button, 'button')
      return
    }
    if (s.layout === 'reasons') {
      c.string(s.heading, 'heading', { max: LIMITS.heading, required: false })
      c.list(s.items, 'items', { min: 1, max: 10, item: (it, path) => { if (!isPlainObject(it)) return c.fail(path, 'must be an object'); c.string(it.title, `${path}.title`, { max: LIMITS.heading, min: 1 }); c.string(it.body, `${path}.body`, { max: 600, min: 1 }) } })
      if (s.callout !== undefined) { c.string(s.callout, 'callout', { max: LIMITS.text, min: 1 }); checkRich(s.callout, 'callout', c) }
      if (s.sideSlot !== undefined && s.sideSlot !== 'enquiry-form') c.fail('sideSlot', 'must be enquiry-form')
      return
    }
    if (s.layout === 'link-card') {
      c.string(s.heading, 'heading', { max: LIMITS.heading, min: 1 })
      c.list(s.paragraphs, 'paragraphs', { min: 0, max: 1, item: (p, path) => c.string(p, path, { max: LIMITS.paragraph, min: 1 }) })
      c.button(s.link, 'link')
      return
    }
    if (s.layout === 'photo-tile') {
      c.imageKey(s.imageKey, 'imageKey')
      c.string(s.alt, 'alt', { max: LIMITS.alt, min: 1 })
      c.string(s.heading, 'heading', { max: LIMITS.heading, min: 1 })
      c.list(s.paragraphs, 'paragraphs', { min: 1, max: 1, item: (p, path) => c.string(p, path, { max: LIMITS.paragraph, min: 1 }) })
      if (s.link !== undefined) c.button(s.link, 'link')
      return
    }
    if (s.anchor !== undefined && !/^[a-z0-9-]{1,60}$/.test(s.anchor)) c.fail('anchor', 'must be lowercase letters, digits and hyphens')
    if (s.layout === 'definitions') {
      c.string(s.letter, 'letter', { max: 1, min: 1 })
      c.list(s.items, 'items', {
        min: 1, max: 40,
        item: (d, path) => {
          if (!isPlainObject(d)) return c.fail(path, 'must be an object with term and definition')
          c.string(d.term, `${path}.term`, { max: LIMITS.heading, min: 1 })
          c.string(d.definition, `${path}.definition`, { max: LIMITS.paragraph, min: 1 })
        },
      })
      if (s.paragraphs !== undefined || s.heading !== undefined) c.fail('layout', 'definitions take letter and items only')
      return
    }
    if (s.layout === 'letter-index') {
      c.list(s.paragraphs, 'paragraphs', { min: 1, max: 26, item: (l, path) => c.string(l, path, { max: 1, min: 1 }) })
      return
    }
    if (s.band !== undefined && !['parchment', 'white'].includes(s.band)) c.fail('band', 'must be parchment or white')
    c.string(s.heading, 'heading', { max: LIMITS.heading, required: false })
    if (s.paragraphs === undefined) {
      if (!s.heading) c.fail('paragraphs', 'is required')
      if (s.layout === 'tile' || s.layout === 'checklist' || s.layout === 'tip') c.fail('paragraphs', 'is required for this layout')
    } else {
      c.list(s.paragraphs, 'paragraphs', {
        min: 1, max: 20,
        item: (p, path) => c.string(p, path, { max: LIMITS.paragraph, min: 1 }),
      })
    }
  },
  image_text(s, c) {
    c.string(s.heading, 'heading', { max: LIMITS.heading, required: false })
    c.imageKey(s.imageKey, 'imageKey')
    c.string(s.alt, 'alt', { max: LIMITS.alt, min: 1 })
    if (s.imageSide !== undefined && !['left', 'right'].includes(s.imageSide)) c.fail('imageSide', 'must be left or right')
    c.list(s.paragraphs, 'paragraphs', {
      min: 1, max: 10,
      item: (p, path) => c.string(p, path, { max: LIMITS.paragraph, min: 1 }),
    })
  },
  product_cards(s, c) {
    c.string(s.heading, 'heading', { max: LIMITS.heading, required: false })
    c.list(s.productCodes, 'productCodes', {
      min: 1, max: 12,
      item: (p, path) => c.string(p, path, { max: LIMITS.productCode, min: 1 }),
    })
  },
  cta(s, c) {
    if (s.eyebrow !== undefined) c.string(s.eyebrow, 'eyebrow', { max: LIMITS.heading, min: 1 })
    if (s.spacedLinks !== undefined && typeof s.spacedLinks !== 'boolean') c.fail('spacedLinks', 'must be true or false')
    c.string(s.heading, 'heading', { max: LIMITS.heading, min: 1 })
    c.string(s.text, 'text', { max: LIMITS.text, required: false })
    c.list(s.buttons, 'buttons', { min: 1, max: 2, item: (b, path) => c.button(b, path) })
    if (typeof s.text === 'string') checkRich(s.text, 'text', c)
    if (s.tone !== undefined && !['blue', 'parchment'].includes(s.tone)) c.fail('tone', 'must be blue or parchment')
    if (s.layout !== undefined && !['panel', 'centred'].includes(s.layout)) c.fail('layout', 'must be panel or centred')
    if (s.note !== undefined) c.string(s.note, 'note', { max: LIMITS.text, min: 1 })
    if (s.band !== undefined && s.band !== 'parchment') c.fail('band', 'must be parchment')
  },
  faq(s, c) {
    c.string(s.heading, 'heading', { max: LIMITS.heading, required: false })
    c.list(s.items, 'items', {
      min: 1, max: 20,
      item: (q, path) => {
        if (!isPlainObject(q)) return c.fail(path, 'must be an object with question and answer')
        c.string(q.question, `${path}.question`, { max: LIMITS.heading, min: 1 })
        c.string(q.answer, `${path}.answer`, { max: LIMITS.paragraph, min: 1 })
      },
    })
    if (s.aside !== undefined) {
      c.list(s.aside, 'aside', {
        min: 1, max: 2,
        item: (a, path) => {
          if (!isPlainObject(a)) return c.fail(path, 'must be an object with heading, text and button')
          c.string(a.heading, `${path}.heading`, { max: LIMITS.heading, min: 1 })
          c.string(a.text, `${path}.text`, { max: LIMITS.text, min: 1 })
          c.button(a.button, `${path}.button`)
        },
      })
    }
  },
  spec_table(s, c) {
    if (s.band !== undefined && s.band !== 'parchment') c.fail('band', 'must be parchment')
    if (s.layout !== undefined && !['table', 'stat-cards'].includes(s.layout)) c.fail('layout', 'must be table or stat-cards')
    if (s.layout === 'stat-cards' && Array.isArray(s.columns) && s.columns.length !== 2) c.fail('columns', 'stat-cards need exactly 2 columns: figure and label')
    c.string(s.heading, 'heading', { max: LIMITS.heading, required: false })
    c.list(s.columns, 'columns', {
      min: 1, max: 6,
      item: (h, path) => c.string(h, path, { max: LIMITS.cell, min: 1 }),
    })
    c.list(s.rows, 'rows', {
      min: 1, max: 60,
      item: (row, path) => {
        if (!Array.isArray(row)) return c.fail(path, 'must be a list of cells')
        if (Array.isArray(s.columns) && row.length !== s.columns.length) {
          c.fail(path, `must have ${s.columns.length} cells, one per column`)
        }
        row.forEach((cell, i) => c.string(cell, `${path}[${i}]`, { max: LIMITS.cell, required: false }))
      },
    })
  },
  gallery(s, c) {
    c.string(s.heading, 'heading', { max: LIMITS.heading, required: false })
    c.list(s.images, 'images', {
      min: 1, max: 12,
      item: (img, path) => {
        if (!isPlainObject(img)) return c.fail(path, 'must be an object with imageKey and alt')
        c.imageKey(img.imageKey, `${path}.imageKey`)
        c.string(img.alt, `${path}.alt`, { max: LIMITS.alt, min: 1 })
      },
    })
  },
}

/** Checks one section. Returns a list of problems, empty when it is valid. */
export function validateSection(section, path = 'section') {
  const c = new Checker()
  if (!isPlainObject(section)) { c.fail(path, 'must be an object'); return c.errors }
  if (!SECTION_TYPES.includes(section.type)) {
    c.fail(`${path}.type`, `must be one of: ${SECTION_TYPES.join(', ')}`)
    return c.errors
  }
  const allowed = new Set(['type', 'slotAfter', ...fieldNamesFor(section.type)])
  if (section.slotAfter !== undefined && !CODE_SLOTS.includes(section.slotAfter)) {
    c.fail('slotAfter', `must be one of: ${CODE_SLOTS.join(', ')}`)
  }
  for (const key of Object.keys(section)) {
    if (!allowed.has(key)) c.fail(`${path}.${key}`, 'is not a field of this section type')
  }
  FIELDS[section.type](section, c)
  return c.errors.map((e) => (e.startsWith(path) ? e : `${path}.${e}`))
}

/** Checks a whole page's sections. Returns a list of problems, empty when valid. */
export function validateSections(sections) {
  if (!Array.isArray(sections)) return ['sections: must be a list']
  if (sections.length === 0) return ['sections: a page needs at least one section']
  if (sections.length > MAX_SECTIONS_PER_PAGE) {
    return [`sections: at most ${MAX_SECTIONS_PER_PAGE} sections per page`]
  }
  return sections.flatMap((s, i) => validateSection(s, `sections[${i}]`))
}

/* Fields each type allows, besides `type`. Derived from the FIELDS checks above. */
export const FIELD_NAMES = {
  hero: ['heading', 'text', 'button', 'imageKey', 'breadcrumb', 'size', 'eyebrow', 'textWidth', 'alt', 'columnHeading', 'items', 'more', 'sideSlot', 'card', 'details', 'areasLabel', 'areas', 'extra', 'note'],
  text: ['heading', 'paragraphs', 'layout', 'band', 'letter', 'items', 'anchor', 'imageKey', 'alt', 'link', 'callout', 'sideSlot', 'eyebrow', 'text', 'button', 'note', 'aside', 'pairs'],
  image_text: ['heading', 'imageKey', 'alt', 'imageSide', 'paragraphs'],
  product_cards: ['heading', 'productCodes'],
  cta: ['heading', 'text', 'buttons', 'tone', 'layout', 'note', 'band', 'eyebrow', 'spacedLinks'],
  faq: ['heading', 'items', 'aside'],
  spec_table: ['heading', 'columns', 'rows', 'band', 'layout'],
  gallery: ['heading', 'images'],
}
function fieldNamesFor(type) { return FIELD_NAMES[type] ?? [] }
