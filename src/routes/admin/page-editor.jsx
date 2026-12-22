import { useActionData, useLoaderData, useNavigation, useRevalidator, Form, Link } from 'react-router'
import { useEffect, useRef, useState } from 'react'
import { requireAdmin } from '../../lib/auth.server'
import {
  getPageBySlug, getVersion, getOpenDraft, createDraft, saveDraftSections,
  publishVersion, discardDraft,
} from '../../lib/pages.server'
import { publicPath } from '../../lib/pages/public-paths'
import { SECTION_TYPES } from '../../lib/pages/section-schemas'
import { startingSection, moveItem } from '../../lib/pages/section-edit'
import SectionRenderer from '../../components/pages/SectionRenderer'
import SectionFields from '../../components/pages/SectionFields'
import ChipChat from '../../components/chip/ChipChat'
import Home from '../../pages/Home'
import { homeContent } from '../../lib/pages/home-content'

/**
 * The page editor: the full page on the left, and on the right a section editor and
 * the Chip chat. Manual edits and Chip's edits both change the page's open draft, and
 * nothing is seen by visitors until Publish.
 */
export async function loader({ request, params }) {
  await requireAdmin(request)
  const page = await getPageBySlug(params.slug)
  if (!page) throw new Response('Not found', { status: 404 })
  const draft = await getOpenDraft(page.id)
  const live = page.publishedVersionId ? await getVersion(page.publishedVersionId) : null
  const version = draft ?? live
  if (!version) throw new Response('This page has no version to edit.', { status: 404 })
  const outOfDate = Boolean(draft && live && draft.versionNo < live.versionNo)
  return {
    page: { id: page.id, slug: page.slug, title: page.title, status: page.status },
    version: { id: version.id, versionNo: version.versionNo, status: version.status, sections: version.sections, seoTitle: version.seoTitle, seoDescription: version.seoDescription },
    isDraft: Boolean(draft),
    outOfDate,
    live: live ? { versionNo: live.versionNo, publishedBy: live.publishedBy, publishedAt: live.publishedAt } : null,
    path: publicPath(page.slug),
  }
}

export async function action({ request, params }) {
  const user = await requireAdmin(request)
  const f = await request.formData()
  const intent = String(f.get('intent'))
  const page = await getPageBySlug(params.slug)
  if (!page) throw new Response('Not found', { status: 404 })
  if (page.status === 'archived') return { error: 'Archived pages cannot be edited.' }
  try {
    if (intent === 'save') {
      let sections
      try { sections = JSON.parse(String(f.get('sections'))) } catch { return { error: 'The sections could not be read. Reload the editor and try again.' } }
      const draft = await getOpenDraft(page.id)
      if (draft) await saveDraftSections(draft.id, sections, {}, user.id)
      else await createDraft(page.id, sections, {}, 'manual', user.id)
      return { saved: true }
    }
    if (intent === 'publish') {
      const draft = await getOpenDraft(page.id)
      if (!draft) return { error: 'There is no draft to publish.' }
      const live = page.publishedVersionId ? await getVersion(page.publishedVersionId) : null
      const outOfDate = Boolean(live && draft.versionNo < live.versionNo)
      if (outOfDate && f.get('confirmed') !== 'yes') return { error: 'A newer version is already live. Publishing this draft would replace it. Confirm to continue.', needsConfirm: true }
      await publishVersion(draft.id, user.id)
      return { published: true }
    }
    if (intent === 'discard') {
      const draft = await getOpenDraft(page.id)
      if (!draft) return { error: 'There is no draft to discard.' }
      await discardDraft(draft.id, user.id)
      return { discarded: true }
    }
    return { error: 'Unknown action.' }
  } catch (err) {
    return { error: err.message }
  }
}

const SECTION_NAMES = {
  hero: 'Hero', text: 'Text', image_text: 'Image and text', product_cards: 'Product cards',
  cta: 'Call to action', faq: 'Questions', spec_table: 'Table', gallery: 'Gallery',
}

/** A section's short label, from its heading when it has one. */
function labelFor(section) {
  const heading = section.heading ?? section.eyebrow ?? section.items?.[0]?.question ?? ''
  return `${SECTION_NAMES[section.type] ?? section.type}${heading ? `: ${String(heading).slice(0, 40)}` : ''}`
}

export default function PageEditor() {
  const { page, version, isDraft, outOfDate, live, path } = useLoaderData()
  const result = useActionData()
  const nav = useNavigation()
  const revalidator = useRevalidator()
  const busy = nav.state !== 'idle'

  const [sections, setSections] = useState(version.sections)
  const [dirty, setDirty] = useState(false)
  const [selected, setSelected] = useState(0)
  const [tab, setTab] = useState('edit')
  const [notice, setNotice] = useState(null)
  const [addType, setAddType] = useState(SECTION_TYPES[0])
  const dirtyRef = useRef(false)
  dirtyRef.current = dirty

  // Take the server's sections whenever they change and there are no unsaved edits here.
  const serverKey = JSON.stringify(version.sections)
  useEffect(() => {
    if (!dirtyRef.current) {
      setSections(version.sections)
      setSelected((i) => Math.min(i, version.sections.length - 1))
    } else {
      setNotice('Chip changed this draft. Save your edits to keep them, then reload to see Chip\'s changes.')
    }
  }, [serverKey]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (result?.saved) { setDirty(false); setNotice('Draft saved.') }
    if (result?.published) { setDirty(false); setNotice('Published. The page is live now.') }
    if (result?.discarded) { setDirty(false); setNotice('Draft discarded. The live page is shown.') }
  }, [result])

  function edit(next) {
    setSections(next)
    setDirty(true)
    setNotice(null)
  }

  function updateSection(index, section) {
    edit(sections.map((s, i) => (i === index ? section : s)))
  }

  function removeSection(index) {
    edit(sections.filter((_, i) => i !== index))
    setSelected(Math.max(0, Math.min(index, sections.length - 2)))
  }

  function moveSection(index, by) {
    const next = moveItem(sections, index, by)
    if (next === sections) return
    edit(next)
    setSelected(index + by)
  }

  function addSection() {
    const s = startingSection(addType)
    if (!s) return setNotice(`There is no starting section for ${SECTION_NAMES[addType] ?? addType} yet. Ask Chip to add one.`)
    edit([...sections, s])
    setSelected(sections.length)
  }

  const readOnly = page.status === 'archived'
  const homeView = (() => {
    if (page.slug !== 'home') return null
    try { return homeContent(sections) } catch { return null }
  })()
  const current = sections[selected]

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white px-4 py-3 font-sans text-sm shadow-sm">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3">
          <Link to="/admin/pages" className="text-royal-blue hover:underline">← Pages</Link>
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-gray-900">
              {page.title} <span className="font-normal text-gray-500">· {isDraft ? `draft (version ${version.versionNo})` : `live (version ${version.versionNo})`}</span>
            </div>
            <div className="truncate text-gray-600">
              {readOnly && <span className="font-medium text-amber-700">Archived: read only.</span>}
              {outOfDate && <span className="ml-2 font-medium text-amber-700">Out of date: a newer version is live.</span>}
              {!readOnly && !isDraft && <span>Showing the live version. Any change you save starts a new draft.</span>}
            </div>
          </div>
          {!readOnly && (
            <div className="flex flex-wrap items-center gap-2">
              <Form method="post">
                <input type="hidden" name="intent" value="save" />
                <input type="hidden" name="sections" value={JSON.stringify(sections)} />
                <button type="submit" disabled={busy || !dirty} className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-50 disabled:opacity-50">Save draft</button>
              </Form>
              {isDraft && (
                <Form method="post" onSubmit={(e) => {
                  if (dirty) { e.preventDefault(); return setNotice('Save your draft first, then publish.') }
                  if (outOfDate && !window.confirm('A newer version is already live. Publishing this draft will replace it. Publish anyway?')) e.preventDefault()
                }}>
                  <input type="hidden" name="intent" value="publish" />
                  <input type="hidden" name="confirmed" value={outOfDate ? 'yes' : 'no'} />
                  <button type="submit" disabled={busy} className="rounded bg-royal-blue px-4 py-1.5 font-medium text-white disabled:opacity-60">Publish</button>
                </Form>
              )}
              {isDraft && (
                <Form method="post" onSubmit={(e) => { if (!window.confirm('Discard this draft? The live page stays as it is.')) e.preventDefault() }}>
                  <input type="hidden" name="intent" value="discard" />
                  <button type="submit" disabled={busy} className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-50">Discard</button>
                </Form>
              )}
            </div>
          )}
          {live && <a href={path} target="_blank" rel="noreferrer" className="text-royal-blue underline">View live</a>}
          <Link to={`/admin/pages/${page.slug}/history`} className="text-royal-blue underline">History</Link>
        </div>
        {(notice || result?.error) && (
          <div className={`mx-auto mt-2 max-w-[1400px] font-medium ${result?.error ? 'text-red-700' : 'text-gray-700'}`} role="status">
            {result?.error || notice}
          </div>
        )}
        {result?.published && <div className="mx-auto mt-1 max-w-[1400px]"><a href={path} className="text-royal-blue underline">View page</a></div>}
      </header>

      <div className="mx-auto grid w-full max-w-[1400px] flex-1 gap-4 p-4 lg:grid-cols-[1fr_420px]">
        <main className="min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-white">
          {homeView ? <Home content={homeView} /> : <SectionRenderer sections={sections} />}
        </main>

        <aside className="flex min-h-[600px] flex-col rounded-lg border border-gray-200 bg-white font-sans text-sm lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)]">
          <div role="tablist" className="flex border-b border-gray-200">
            {[['edit', 'Edit sections'], ['chip', 'Chip']].map(([key, label]) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
                className={`flex-1 px-4 py-2.5 font-medium ${tab === key ? 'border-b-2 border-royal-blue text-royal-blue' : 'text-gray-500 hover:text-gray-800'}`}>
                {label}
              </button>
            ))}
          </div>

          <div className={`flex-1 overflow-y-auto p-4 ${tab === 'edit' ? '' : 'hidden'}`}>
            {readOnly ? (
              <p className="text-gray-600">This page is archived, so it cannot be edited.</p>
            ) : (
              <>
                <ol className="space-y-1">
                  {sections.map((s, i) => (
                    <li key={i} className={`flex items-center gap-1 rounded border px-2 py-1.5 ${i === selected ? 'border-royal-blue bg-royal-blue/5' : 'border-gray-200'}`}>
                      <button type="button" onClick={() => setSelected(i)} className="min-w-0 flex-1 truncate text-left text-gray-800">
                        {i + 1}. {labelFor(s)}
                      </button>
                      <button type="button" aria-label={`Move section ${i + 1} up`} disabled={i === 0 || busy} onClick={() => moveSection(i, -1)} className="px-1 text-gray-500 disabled:opacity-30">↑</button>
                      <button type="button" aria-label={`Move section ${i + 1} down`} disabled={i === sections.length - 1 || busy} onClick={() => moveSection(i, 1)} className="px-1 text-gray-500 disabled:opacity-30">↓</button>
                      <button type="button" aria-label={`Remove section ${i + 1}`} disabled={busy} onClick={() => removeSection(i)} className="px-1 text-red-700 disabled:opacity-30">×</button>
                    </li>
                  ))}
                </ol>

                <div className="mt-3 flex gap-2">
                  <select value={addType} onChange={(e) => setAddType(e.target.value)} aria-label="Type of section to add" className="min-w-0 flex-1 rounded border border-gray-300 px-2 py-1.5">
                    {SECTION_TYPES.map((t) => <option key={t} value={t}>{SECTION_NAMES[t] ?? t}</option>)}
                  </select>
                  <button type="button" onClick={addSection} disabled={busy} className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-50">Add section</button>
                </div>

                <div className="mt-5 border-t border-gray-200 pt-4">
                  {current ? (
                    <SectionFields key={selected} section={current} onChange={(s) => updateSection(selected, s)} />
                  ) : (
                    <p className="text-gray-500">Choose a section to edit.</p>
                  )}
                </div>
              </>
            )}
          </div>

          <div className={`flex min-h-0 flex-1 flex-col ${tab === 'chip' ? '' : 'hidden'}`}>
            <ChipChat inline pageSlug={page.slug} onChanged={() => revalidator.revalidate()} />
          </div>
        </aside>
      </div>
    </div>
  )
}
