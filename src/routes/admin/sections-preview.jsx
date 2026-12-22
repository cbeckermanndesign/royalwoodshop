import { useState } from 'react'
import { useLoaderData } from 'react-router'
import { requireAdmin } from '../../lib/auth.server'
import { PATTERNS } from '../../page-patterns/index.js'

/** Admin: each page pattern rendered at phone, tablet and desktop widths. */
export async function loader({ request }) {
  await requireAdmin(request)
  return { patterns: PATTERNS.map((p) => ({ name: p.name, label: p.label, description: p.description, sections: p.sections })) }
}

const WIDTHS = [['Phone', 390], ['Tablet', 768], ['Desktop', 1280]]
const SCALE = 0.5

export default function SectionsPreview() {
  const { patterns } = useLoaderData()
  const [tab, setTab] = useState('patterns')
  return (
    <div>
      <h1 className="font-serif text-2xl font-bold text-royal-blue">Sections preview</h1>
      <div role="tablist" className="mt-4 flex gap-2 border-b border-gray-200">
        <button role="tab" aria-selected={tab === 'patterns'} onClick={() => setTab('patterns')}
          className={`-mb-px border-b-2 px-3 py-2 font-sans text-sm ${tab === 'patterns' ? 'border-royal-blue text-royal-blue' : 'border-transparent text-gray-500'}`}>
          Patterns
        </button>
      </div>

      {tab === 'patterns' && (
        <div className="mt-6 space-y-12">
          {patterns.map((p) => (
            <section key={p.name} aria-labelledby={`pattern-${p.name}`}>
              <h2 id={`pattern-${p.name}`} className="font-sans text-lg font-semibold text-gray-900">{p.label}</h2>
              <p className="mt-1 max-w-3xl font-sans text-sm text-gray-600">{p.description}</p>
              <ol className="mt-2 list-decimal pl-5 font-sans text-sm text-gray-600">
                {p.sections.map((s, i) => (
                  <li key={i}>
                    {s.type}{s.size ? ` (${s.size})` : ''}{s.layout ? ` / ${s.layout}` : ''} — {s.required ? 'required' : 'optional'}. {s.purpose}
                  </li>
                ))}
              </ol>
              <div className="mt-4 flex flex-wrap items-start gap-4 overflow-x-auto">
                {WIDTHS.map(([label, w]) => (
                  <figure key={w} className="shrink-0">
                    <figcaption className="mb-1 font-sans text-xs text-gray-500">{label}, {w}px</figcaption>
                    <div style={{ width: w * SCALE, height: 1400 * SCALE, overflow: 'hidden' }} className="rounded border border-gray-200 bg-white">
                      <iframe title={`${p.label} at ${w}px`} src={`/admin/sections-preview/frame/${p.name}`} width={w} height={1400}
                        style={{ transform: `scale(${SCALE})`, transformOrigin: 'top left', border: 0 }} />
                    </div>
                  </figure>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
