/**
 * Helpers for the page editor. Pure: no React, no database.
 * Sections are flat, as in section-schemas.js: { type, ...fields }.
 */
import { PATTERNS } from '../../page-patterns/index.js'
import { SECTION_TYPES } from './section-schemas.js'

/** Returns a copy of `obj` with `value` set at `path` (an array of keys and indexes). Never mutates. */
export function setIn(obj, path, value) {
  if (path.length === 0) return value
  const [key, ...rest] = path
  const copy = Array.isArray(obj) ? [...obj] : { ...obj }
  copy[key] = setIn(obj?.[key], rest, value)
  return copy
}

/** Returns a copy with the item at `path` removed from its list. */
export function removeIn(obj, path) {
  const parent = path.slice(0, -1)
  const index = path[path.length - 1]
  const list = parent.length ? getIn(obj, parent) : obj
  return setIn(obj, parent, list.filter((_, i) => i !== index))
}

export function getIn(obj, path) {
  return path.reduce((o, k) => (o == null ? undefined : o[k]), obj)
}

/** Returns a copy of an array item moved up (-1) or down (+1) by one place. */
export function moveItem(list, index, by) {
  const to = index + by
  if (to < 0 || to >= list.length) return list
  const copy = [...list]
  const [item] = copy.splice(index, 1)
  copy.splice(to, 0, item)
  return copy
}

/**
 * A starting section of the given type: a copy of the first sample section of that type in
 * the page patterns (those samples always pass validation). Null if no pattern has one.
 */
export function startingSection(type) {
  if (!SECTION_TYPES.includes(type)) return null
  for (const p of PATTERNS) {
    const found = p.sample.find((s) => s.type === type)
    if (found) return structuredClone(found)
  }
  return null
}

/** Blank copy of a list item, for "add item": same shape, text fields emptied. */
export function blankLike(value) {
  if (typeof value === 'string') return ''
  if (typeof value === 'boolean') return value
  if (Array.isArray(value)) return value.length ? [blankLike(value[0])] : []
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, blankLike(v)]))
  }
  return value
}

/* Field names in the order a reader meets them on the page. Anything not listed comes after, in its saved order. */
const READING_ORDER = [
  'eyebrow', 'heading', 'title', 'columnHeading', 'areasLabel', 'question', 'term', 'letter', 'label', 'value',
  'text', 'body', 'answer', 'definition', 'paragraphs', 'lines', 'callout', 'note', 'extra',
  'items', 'rows', 'columns', 'details', 'areas', 'images', 'productCodes',
  'imageKey', 'alt', 'button', 'buttons', 'link', 'more', 'aside', 'card', 'breadcrumb',
]

/** The keys of an object, in reading order. Used so the editor shows fields as a reader would see them. */
export function readingOrder(obj) {
  const rank = (k) => {
    const i = READING_ORDER.indexOf(k)
    return i === -1 ? READING_ORDER.length : i
  }
  return Object.keys(obj).sort((a, b) => rank(a) - rank(b)) // Array.sort is stable: unlisted keys keep their order
}
