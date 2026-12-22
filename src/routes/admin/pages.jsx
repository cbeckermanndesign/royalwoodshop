import { useLoaderData, Link, useFetcher, useNavigate } from 'react-router'
import { useEffect, useState } from 'react'
import { and, desc, eq } from 'drizzle-orm'
import { requireAdmin } from '../../lib/auth.server'
import { getDb } from '../../lib/db.server'
import { getVersion } from '../../lib/pages.server'
import { pages, pageVersions } from '../../db/schema'
import { publicPath } from '../../lib/pages/public-paths'
import { QUICK_LIMITS } from '../../lib/pages/quick-edit'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'published', label: 'Published' },
  { key: 'draft', label: 'Drafts' },
  { key: 'archived', label: 'Archived' },
]
const STATUS_LABEL = { published: 'Published', draft: 'Draft', archived: 'Archived' }

/** Every page with its status, live version's publish date and publisher, and latest draft. */
export async function loader({ request }) {
  await requireAdmin(request)
  const db = await getDb()
  const url = new URL(request.url)
  const filter = FILTERS.some((f) => f.key === url.searchParams.get('status')) ? url.searchParams.get('status') : 'all'
  const rows = await db.select().from(pages).orderBy(pages.slug)
  const list = []
  for (const p of rows) {
    const live = p.publishedVersionId ? await getVersion(p.publishedVersionId) : null
    // A published page can also have an open draft, so look for one on every page.
    const [draft] = await db.select().from(pageVersions)
      .where(and(eq(pageVersions.pageId, p.id), eq(pageVersions.status, 'draft')))
      .orderBy(desc(pageVersions.versionNo)).limit(1)
    // The quick edit fields show what is being worked on: the draft if there is one, else the live version.
    const current = draft ?? live
    list.push({
      id: p.id,
      slug: p.slug,
      title: p.title,
      status: p.status,
      liveVersionNo: live?.versionNo ?? null,
      publishedAt: live?.publishedAt ?? null,
      publishedBy: live?.publishedBy ?? null,
      draftVersionId: draft?.id ?? null,
      linkName: current?.linkName ?? p.title,
      seoTitle: current?.seoTitle ?? '',
      seoDescription: current?.seoDescription ?? '',
      path: publicPath(p.slug),
    })
  }
  const counts = Object.fromEntries(FILTERS.map((f) => [f.key, f.key === 'all' ? list.length : list.filter((p) => p.status === f.key).length]))
  return { pages: filter === 'all' ? list : list.filter((p) => p.status === filter), filter, counts }
}

const when = (d) => (d ? new Date(d).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' }) : '—')

export default function PagesList() {
  const { pages: list, filter, counts } = useLoaderData()
  const [openId, setOpenId] = useState(null)
  return (
    <div className="mx-auto max-w-[1100px] px-6 py-10">
      <h1 className="font-serif text-2xl font-bold text-royal-blue">Pages</h1>
      <nav className="mt-4 flex flex-wrap gap-2 font-sans text-sm" aria-label="Filter pages by status">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            to={f.key === 'all' ? '/admin/pages' : `/admin/pages?status=${f.key}`}
            aria-current={filter === f.key ? 'page' : undefined}
            className={`rounded-full border px-3 py-1 ${filter === f.key ? 'border-royal-blue bg-royal-blue text-white' : 'border-gray-300 text-gray-700 hover:bg-gray-100'}`}
          >
            {f.label} <span className="opacity-75">{counts[f.key]}</span>
          </Link>
        ))}
      </nav>
      <table className="mt-6 w-full border-collapse font-sans text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left text-gray-500">
            <th className="py-2 pr-4 font-medium">Page</th>
            <th className="py-2 pr-4 font-medium">Status</th>
            <th className="py-2 pr-4 font-medium">Live version</th>
            <th className="py-2 pr-4 font-medium">Last published</th>
            <th className="py-2 pr-4 font-medium">Published by</th>
            <th className="py-2 font-medium" />
          </tr>
        </thead>
        <tbody>
          {list.length === 0 && (
            <tr><td colSpan={6} className="py-6 text-gray-500">No {filter === 'all' ? '' : FILTERS.find((f) => f.key === filter).label.toLowerCase() + ' '}pages.</td></tr>
          )}
          {list.map((p) => (
            <PageRow
              key={p.id}
              page={p}
              open={openId === p.id}
              onToggle={() => setOpenId(openId === p.id ? null : p.id)}
              onClose={() => setOpenId(null)}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** One page: its row, and under it the quick edit accordion when Edit is open. */
function PageRow({ page: p, open, onToggle, onClose }) {
  const navigate = useNavigate()
  const editorPath = `/admin/pages/${p.slug}/edit`
  // The row opens the full page editor, with Chip's chat selected. Clicks on the links and
  // buttons inside the row do their own job and do not also open the editor.
  const stop = (e) => e.stopPropagation()
  return (
    <>
      <tr
        className="cursor-pointer border-b border-gray-100 hover:bg-gray-100 focus-visible:bg-gray-100 focus-visible:outline-none"
        tabIndex={0}
        role="link"
        aria-label={`Open ${p.title} in the page editor`}
        onClick={() => navigate(editorPath)}
        onKeyDown={(e) => { if (e.key === 'Enter') navigate(editorPath) }}
      >
        <td className="py-3 pr-4">
          {p.status === 'published'
            ? <a href={p.path} onClick={stop} className="text-royal-blue hover:underline">{p.title}</a>
            : <span className="text-gray-900">{p.title}</span>}
          {' '}<span className="text-gray-400">{p.path}</span>
        </td>
        <td className="py-3 pr-4">{STATUS_LABEL[p.status] ?? p.status}</td>
        <td className="py-3 pr-4">{p.liveVersionNo ?? 'Not live'}</td>
        <td className="py-3 pr-4">{when(p.publishedAt)}</td>
        <td className="py-3 pr-4">{p.publishedBy ?? '—'}</td>
        <td className="py-3 whitespace-nowrap">
          {p.status !== 'archived' && (
            <button
              type="button"
              onClick={(e) => { stop(e); onToggle() }}
              aria-expanded={open}
              aria-controls={`quick-edit-${p.id}`}
              className="text-royal-blue hover:underline"
            >
              {open ? 'Close' : 'Edit'}
            </button>
          )}
        </td>
      </tr>
      {open && (
        <tr id={`quick-edit-${p.id}`} className="border-b border-gray-100 bg-gray-50">
          <td colSpan={6} className="p-4">
            <QuickEditRow page={p} onClose={onClose} />
          </td>
        </tr>
      )}
    </>
  )
}

/**
 * The quick edit accordion under a page's row. It posts to the editor's quick edit action
 * with a fetcher, so the list stays where it is. Saves go to the draft; nothing goes live
 * until Publish.
 */
function QuickEditRow({ page: p, onClose }) {
  const fetcher = useFetcher()
  const [name, setName] = useState(p.linkName)
  const [title, setTitle] = useState(p.seoTitle)
  const [desc, setDesc] = useState(p.seoDescription)
  const saving = fetcher.state !== 'idle'
  const error = fetcher.data?.error
  const saved = fetcher.data?.saved

  useEffect(() => {
    if (saved && fetcher.state === 'idle') onClose()
  }, [saved, fetcher.state]) // eslint-disable-line react-hooks/exhaustive-deps

  const inputClass = 'w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-gray-900 focus:border-royal-blue focus:outline-none'
  return (
    <fetcher.Form method="post" action={`/admin/pages/${p.slug}/edit`} className="grid gap-3 font-sans text-sm lg:grid-cols-3">
      <input type="hidden" name="intent" value="quickEdit" />
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-gray-600">Link name</span>
        <input name="linkName" value={name} onChange={(e) => setName(e.target.value)} maxLength={QUICK_LIMITS.linkName} required className={inputClass} />
        <span className="mt-1 block text-xs text-gray-500">The name in lists and links. Live now: {p.title}</span>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-gray-600">Meta title</span>
        <input name="seoTitle" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={QUICK_LIMITS.seoTitle} className={inputClass} />
        <span className="mt-1 block text-xs text-gray-500">{title.length}/{QUICK_LIMITS.seoTitle}</span>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-gray-600">Meta description</span>
        <textarea name="seoDescription" rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={QUICK_LIMITS.seoDescription} className={inputClass} />
        <span className="mt-1 block text-xs text-gray-500">{desc.length}/{QUICK_LIMITS.seoDescription}</span>
      </label>
      <div className="flex flex-wrap items-center gap-3 lg:col-span-3">
        <button type="submit" disabled={saving} className="rounded bg-royal-blue px-4 py-1.5 font-medium text-white disabled:opacity-60">
          {saving ? 'Saving…' : 'Save quick edit'}
        </button>
        <button type="button" onClick={onClose} className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-100">Cancel</button>
        <span className="text-xs text-gray-500">Saved to the draft. Nothing goes live until you publish.</span>
        {error && <span role="alert" className="font-medium text-red-700">{error}</span>}
        <Link to={`/admin/pages/${p.slug}/edit`} className="ml-auto text-xs text-royal-blue underline">Edit sections in the page editor</Link>
      </div>
    </fetcher.Form>
  )
}
