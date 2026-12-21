import { useLoaderData, Link } from 'react-router'
import { requireAdmin } from '../../lib/auth.server'
import { getDb } from '../../lib/db.server'
import { getVersion } from '../../lib/pages.server'
import { pages } from '../../db/schema'
import { publicPath } from '../../lib/pages/public-paths'

/** Every page, with its live version's publish date and publisher. */
export async function loader({ request }) {
  await requireAdmin(request)
  const db = await getDb()
  const rows = await db.select().from(pages).orderBy(pages.slug)
  const list = []
  for (const p of rows) {
    const live = p.publishedVersionId ? await getVersion(p.publishedVersionId) : null
    list.push({
      id: p.id,
      slug: p.slug,
      title: p.title,
      status: p.status,
      liveVersionNo: live?.versionNo ?? null,
      publishedAt: live?.publishedAt ?? null,
      publishedBy: live?.publishedBy ?? null,
      path: publicPath(p.slug),
    })
  }
  return { pages: list }
}

const when = (d) => (d ? new Date(d).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' }) : '—')

export default function PagesList() {
  const { pages: list } = useLoaderData()
  return (
    <div className="mx-auto max-w-[1100px] px-6 py-10">
      <h1 className="font-serif text-2xl font-bold text-royal-blue">Pages</h1>
      <table className="mt-6 w-full border-collapse font-sans text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left text-gray-500">
            <th className="py-2 pr-4 font-medium">Page</th>
            <th className="py-2 pr-4 font-medium">Live version</th>
            <th className="py-2 pr-4 font-medium">Last published</th>
            <th className="py-2 pr-4 font-medium">Published by</th>
            <th className="py-2 font-medium" />
          </tr>
        </thead>
        <tbody>
          {list.map((p) => (
            <tr key={p.id} className="border-b border-gray-100">
              <td className="py-3 pr-4"><a href={p.path} className="text-royal-blue hover:underline">{p.title}</a> <span className="text-gray-400">{p.path}</span></td>
              <td className="py-3 pr-4">{p.liveVersionNo ?? 'Not live'}</td>
              <td className="py-3 pr-4">{when(p.publishedAt)}</td>
              <td className="py-3 pr-4">{p.publishedBy ?? '—'}</td>
              <td className="py-3"><Link to={`/admin/pages/${p.slug}/history`} className="text-royal-blue hover:underline">History</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
