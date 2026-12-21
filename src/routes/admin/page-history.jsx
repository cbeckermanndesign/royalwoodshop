import { useLoaderData, Form, Link } from 'react-router'
import { requireAdmin } from '../../lib/auth.server'
import { getPageBySlug, listVersions, undoToVersion } from '../../lib/pages.server'

export async function loader({ request, params }) {
  await requireAdmin(request)
  const page = await getPageBySlug(params.slug)
  if (!page) throw new Response('Not found', { status: 404 })
  const versions = await listVersions(page.id)
  return { page, versions, liveId: page.publishedVersionId }
}

export async function action({ request, params }) {
  const user = await requireAdmin(request)
  const f = await request.formData()
  if (String(f.get('intent')) !== 'undo') return { error: 'Unknown action.' }
  const page = await getPageBySlug(params.slug)
  if (!page) throw new Response('Not found', { status: 404 })
  try {
    await undoToVersion(page.id, Number(f.get('versionId')), user.id)
    return { undone: Number(f.get('versionNo')) }
  } catch (err) {
    return { error: err.message }
  }
}

const when = (d) => (d ? new Date(d).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' }) : '—')

export default function PageHistory() {
  const { page, versions, liveId } = useLoaderData()
  return (
    <div className="mx-auto max-w-[1100px] px-6 py-10">
      <h1 className="font-serif text-2xl font-bold text-royal-blue">{page.title} history</h1>
      <p className="mt-1 font-sans text-sm text-gray-500">{page.slug}</p>
      <table className="mt-6 w-full border-collapse font-sans text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left text-gray-500">
            <th className="py-2 pr-4 font-medium">Version</th>
            <th className="py-2 pr-4 font-medium">Status</th>
            <th className="py-2 pr-4 font-medium">From</th>
            <th className="py-2 pr-4 font-medium">Made</th>
            <th className="py-2 pr-4 font-medium">Published by</th>
            <th className="py-2 font-medium" />
          </tr>
        </thead>
        <tbody>
          {versions.map((v) => (
            <tr key={v.id} className="border-b border-gray-100">
              <td className="py-3 pr-4">{v.versionNo}{v.id === liveId ? ' (live)' : ''}</td>
              <td className="py-3 pr-4">{v.status}</td>
              <td className="py-3 pr-4">{v.source}</td>
              <td className="py-3 pr-4">{when(v.createdAt)}</td>
              <td className="py-3 pr-4">{v.publishedBy ?? '—'} {v.publishedAt ? `· ${when(v.publishedAt)}` : ''}</td>
              <td className="py-3 text-right">
                {v.status === 'draft' && <Link to={`/admin/pages/${page.slug}/preview/${v.id}`} className="mr-4 text-royal-blue hover:underline">Preview</Link>}
                {v.status === 'superseded' && (
                  <Form method="post">
                    <input type="hidden" name="intent" value="undo" />
                    <input type="hidden" name="versionId" value={v.id} />
                    <input type="hidden" name="versionNo" value={v.versionNo} />
                    <button type="submit" className="text-royal-blue hover:underline">Undo to this version</button>
                  </Form>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
