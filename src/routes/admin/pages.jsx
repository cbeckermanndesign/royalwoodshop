import { useLoaderData, Link } from 'react-router'
import { and, desc, eq } from 'drizzle-orm'
import { requireAdmin } from '../../lib/auth.server'
import { getDb } from '../../lib/db.server'
import { getVersion } from '../../lib/pages.server'
import { pages, pageVersions } from '../../db/schema'
import { publicPath } from '../../lib/pages/public-paths'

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
    const [draft] = await db.select({ id: pageVersions.id }).from(pageVersions)
      .where(and(eq(pageVersions.pageId, p.id), eq(pageVersions.status, 'draft')))
      .orderBy(desc(pageVersions.versionNo)).limit(1)
    list.push({
      id: p.id,
      slug: p.slug,
      title: p.title,
      status: p.status,
      liveVersionNo: live?.versionNo ?? null,
      publishedAt: live?.publishedAt ?? null,
      publishedBy: live?.publishedBy ?? null,
      draftVersionId: draft?.id ?? null,
      path: publicPath(p.slug),
    })
  }
  const counts = Object.fromEntries(FILTERS.map((f) => [f.key, f.key === 'all' ? list.length : list.filter((p) => p.status === f.key).length]))
  return { pages: filter === 'all' ? list : list.filter((p) => p.status === filter), filter, counts }
}

const when = (d) => (d ? new Date(d).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' }) : '—')

export default function PagesList() {
  const { pages: list, filter, counts } = useLoaderData()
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
            <tr key={p.id} className="border-b border-gray-100">
              <td className="py-3 pr-4">
                {p.status === 'published'
                  ? <a href={p.path} className="text-royal-blue hover:underline">{p.title}</a>
                  : <span className="text-gray-900">{p.title}</span>}
                {' '}<span className="text-gray-400">{p.path}</span>
              </td>
              <td className="py-3 pr-4">{STATUS_LABEL[p.status] ?? p.status}</td>
              <td className="py-3 pr-4">{p.liveVersionNo ?? 'Not live'}</td>
              <td className="py-3 pr-4">{when(p.publishedAt)}</td>
              <td className="py-3 pr-4">{p.publishedBy ?? '—'}</td>
              <td className="py-3 whitespace-nowrap">
                {p.draftVersionId && <Link to={`/admin/pages/${p.slug}/preview/${p.draftVersionId}`} className="mr-3 text-royal-blue hover:underline">Preview draft</Link>}
                <Link to={`/admin/pages/${p.slug}/history`} className="text-royal-blue hover:underline">History</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
