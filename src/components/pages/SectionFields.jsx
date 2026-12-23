import { useState } from 'react'
import { setIn, moveItem, blankLike, readingOrder } from '../../lib/pages/section-edit'
import { CODE_SLOTS } from '../../lib/pages/section-schemas'

/* Fixed choices for fields that have a list of allowed values. Keyed by "type.field", or by field alone. */
const CHOICES = {
  'hero.size': ['standard', 'large', 'index', 'split', 'form', 'aside', 'contact', 'areas'],
  'hero.textWidth': ['standard', 'narrow'],
  'text.layout': ['plain', 'card', 'tile', 'checklist', 'letter-index', 'definitions', 'tip', 'photo-tile', 'link-card', 'reasons', 'price', 'list-and-aside', 'steps', 'resources-band', 'value-card', 'promises', 'quote', 'downloads-list'],
  'text.band': ['parchment', 'white'],
  'cta.tone': ['blue', 'parchment'],
  'cta.layout': ['panel', 'centred'],
  'cta.band': ['parchment'],
  'spec_table.band': ['parchment'],
  'spec_table.layout': ['table', 'stat-cards'],
  'image_text.imageSide': ['left', 'right'],
  icon: ['tag', 'shield', 'clipboard', 'truck'],
  sideSlot: ['enquiry-form'],
  slotAfter: CODE_SLOTS,
}
/* Text fields that are written as several lines. */
const LONG = new Set(['text', 'paragraphs', 'answer', 'body', 'definition', 'callout', 'note', 'after'])

const label = (key) => key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())

/** The section editor: one control for every field the section has. */
export default function SectionFields({ section, onChange }) {
  const fields = readingOrder(section).filter((k) => k !== 'type')
  return (
    <div className="space-y-4">
      <p className="text-xs uppercase tracking-wide text-gray-500">{section.type.replace('_', ' ')} section</p>
      {fields.map((key) => (
        <Node
          key={key}
          name={key}
          type={section.type}
          value={section[key]}
          setValue={(v) => onChange(setIn(section, [key], v))}
        />
      ))}
    </div>
  )
}

/** One field, chosen by the shape of its value. */
function Node({ name, type, value, setValue }) {
  const choices = CHOICES[`${type}.${name}`] ?? CHOICES[name]
  if (choices) return <Select name={name} value={value} options={choices} setValue={setValue} />
  if (typeof value === 'boolean') {
    return (
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={value} onChange={(e) => setValue(e.target.checked)} />
        <span className="text-gray-800">{label(name)}</span>
      </label>
    )
  }
  if (typeof value === 'string') return <Text name={name} value={value} setValue={setValue} />
  if (Array.isArray(value)) {
    if (name === 'rows') return <Grid name={name} rows={value} setValue={setValue} />
    if (value.every((v) => typeof v === 'string')) return <StringList name={name} items={value} setValue={setValue} />
    if (value.every((v) => Array.isArray(v))) return <Grid name={name} rows={value} setValue={setValue} />
    if (value.every((v) => v && typeof v === 'object' && !Array.isArray(v))) return <ObjectList name={name} items={value} type={type} setValue={setValue} />
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return (
      <fieldset className="space-y-3 rounded border border-gray-200 p-3">
        <legend className="px-1 text-xs font-medium text-gray-600">{label(name)}</legend>
        {readingOrder(value).map((k) => (
          <Node key={k} name={k} type={type} value={value[k]} setValue={(v) => setValue(setIn(value, [k], v))} />
        ))}
      </fieldset>
    )
  }
  if (value === undefined || value === null) return null
  return <Json name={name} value={value} setValue={setValue} />
}

function Field({ name, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-gray-600">{label(name)}</span>
      {children}
    </label>
  )
}

const inputClass = 'w-full rounded border border-gray-300 px-2 py-1.5 text-gray-900 focus:border-royal-blue focus:outline-none'

function Text({ name, value, setValue }) {
  const long = LONG.has(name) || value.length > 90
  return (
    <Field name={name}>
      {long
        ? <textarea rows={Math.min(8, Math.max(2, Math.ceil(value.length / 60)))} value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />
        : <input value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />}
      {name === 'imageKey' && <span className="mt-1 block text-xs text-gray-500">A path from the media library, such as /images/…</span>}
    </Field>
  )
}

function Select({ name, value, options, setValue }) {
  const shown = value === undefined ? '' : value
  return (
    <Field name={name}>
      <select value={shown} onChange={(e) => setValue(e.target.value === '' ? undefined : e.target.value)} className={inputClass}>
        {shown === '' && <option value="">(not set)</option>}
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </Field>
  )
}

/** A list of plain text items (paragraphs, bullet points). */
function StringList({ name, items, setValue }) {
  return (
    <div>
      <span className="mb-1 block text-xs font-medium text-gray-600">{label(name)}</span>
      <ol className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-1">
            <Item i={i} count={items.length} onMove={(by) => setValue(moveItem(items, i, by))} onRemove={() => setValue(items.filter((_, j) => j !== i))} />
            <div className="min-w-0 flex-1">
              <Text name={name} value={item} setValue={(v) => setValue(setIn(items, [i], v))} />
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setValue([...items, ''])} className="mt-2 text-sm text-royal-blue hover:underline">+ Add {label(name).toLowerCase()}</button>
    </div>
  )
}

/** A list of objects (questions, steps, buttons in a list): each one is a fieldset. */
function ObjectList({ name, items, type, setValue }) {
  return (
    <div className="space-y-3">
      <span className="block text-xs font-medium text-gray-600">{label(name)}</span>
      {items.map((item, i) => (
        <div key={i} className="flex gap-1">
          <Item i={i} count={items.length} onMove={(by) => setValue(moveItem(items, i, by))} onRemove={() => setValue(items.filter((_, j) => j !== i))} />
          <div className="min-w-0 flex-1">
            <Node name={`${label(name)} ${i + 1}`} type={type} value={item} setValue={(v) => setValue(setIn(items, [i], v))} />
          </div>
        </div>
      ))}
      <button
        type="button"
        disabled={items.length === 0}
        onClick={() => setValue([...items, blankLike(items[0])])}
        className="text-sm text-royal-blue hover:underline disabled:text-gray-400"
        title={items.length === 0 ? 'Ask Chip to add the first item' : undefined}
      >
        + Add {label(name).toLowerCase()}
      </button>
    </div>
  )
}

/** Table cells: edit only. Rows and columns are set by the columns list and the layout. */
function Grid({ name, rows, setValue }) {
  return (
    <div>
      <span className="mb-1 block text-xs font-medium text-gray-600">{label(name)}</span>
      <div className="space-y-2">
        {rows.map((row, r) => (
          <div key={r} className="grid gap-1" style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }}>
            {row.map((cell, c) => (
              <input
                key={c}
                aria-label={`${label(name)} row ${r + 1} cell ${c + 1}`}
                value={cell ?? ''}
                onChange={(e) => setValue(setIn(rows, [r, c], e.target.value))}
                className={inputClass}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** A field this editor has no control for: edit it as JSON. Invalid JSON is not saved. */
function Json({ name, value, setValue }) {
  const [text, setText] = useState(JSON.stringify(value, null, 2))
  return (
    <Field name={name}>
      <textarea
        rows={4}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          try { setValue(JSON.parse(e.target.value)) } catch { /* not valid JSON yet: keep typing */ }
        }}
        className={`${inputClass} font-mono text-xs`}
      />
    </Field>
  )
}

/** Move up, move down and remove, for one item in a list. */
function Item({ i, count, onMove, onRemove }) {
  return (
    <div className="flex shrink-0 flex-col items-center pt-5 text-gray-500">
      <button type="button" aria-label={`Move item ${i + 1} up`} disabled={i === 0} onClick={() => onMove(-1)} className="leading-none disabled:opacity-30">↑</button>
      <button type="button" aria-label={`Move item ${i + 1} down`} disabled={i === count - 1} onClick={() => onMove(1)} className="leading-none disabled:opacity-30">↓</button>
      <button type="button" aria-label={`Remove item ${i + 1}`} onClick={onRemove} className="leading-none text-red-700">×</button>
    </div>
  )
}
