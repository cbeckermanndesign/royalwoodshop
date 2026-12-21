import { useActionData, useLoaderData, useNavigation, Form, Link } from 'react-router'
import { requireAdmin } from '../../lib/auth.server'
import { getVersion, getPageBySlug, publishVersion, discardDraft, undoToVersion } from '../../lib/pages.server'
import { publicPath } from '../../lib/pages/public-paths'
import SectionRenderer from '../../components/pages/SectionRenderer'
import Home from '../../pages/Home'
import { homeContent } from '../../lib/pages/home-content'

/**
 * Preview of one draft, with the public site layout and an admin bar.
 * Nothing here changes the live page until Publish is submitted.
 */
export async function loader({ request, params }) {
  await requireAdmin(request)
  const page = await getPageBySlug(params.slug)
  const version = await getVersion(Number(params.versionId))
  if (!page || !version || version.pageId !== page.id) throw new Response('Not found', { status: 404 })
  const live = page.publishedVersionId ? await getVersion(page.publishedVersionId) : null
  // A draft is out of date when a newer version has been published since it was made.
  const outOfDate = Boolean(live && version.status === 'draft' && version.versionNo < live.versionNo)
  return { page, version, live, outOfDate, path: publicPath(page.slug) }
}

export async function action({ request, params }) {
  const user = await requireAdmin(request)
  const f = await request.formData()
  const intent = String(f.get('intent'))
  const page = await getPageBySlug(params.slug)
  if (!page) throw new Response('Not found', { status: 404 })
  const versionId = Number(params.versionId)
  try {
    if (intent === 'publish') {
      const current = await getVersion(versionId)
      const before = page.publishedVersionId
      if (current?.status !== 'draft') return { error: 'This draft is no longer a draft, so it cannot be published.' }
      const live = before ? await getVersion(before) : null
      const outOfDate = Boolean(live && current.versionNo < live.versionNo)
      if (outOfDate && f.get('confirmed') !== 'yes') {
        return { error: 'A newer version is already live. Publishing this draft would replace it. Confirm to continue.', needsConfirm: true }
      }
      await publishVersion(versionId, user.id)
      return { published: { versionNo: current.versionNo, previousVersionId: before } }
    }
    if (intent === 'discard') {
      await discardDraft(versionId, user.id)
      return { redirectTo: `/admin/pages/${page.slug}/history` }
    }
    if (intent === 'undo') {
      const target = Number(f.get('previousVersionId'))
      if (!target) return { error: 'There is no earlier live version to return to.' }
      await undoToVersion(page.id, target, user.id)
      return { undone: true }
    }
    return { error: 'Unknown action.' }
  } catch (err) {
    return { error: err.message }
  }
}

const when = (d) => (d ? new Date(d).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' }) : '')

export default function PagePreview() {
  const { page, version, live, outOfDate, path } = useLoaderData()
  const result = useActionData()
  const nav = useNavigation()
  const busy = nav.state !== 'idle'
  const isDraft = version.status === 'draft'
  const confirmNeeded = result?.needsConfirm

  return (
    <div className="flex min-h-screen flex-col">
      <div className="sticky top-0 z-50 border-b border-gray-200 bg-white px-4 py-3 font-sans text-sm shadow-sm">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-gray-900">
              {page.title} <span className="font-normal text-gray-500">· version {version.versionNo} ({version.status})</span>
            </div>
            <div className="truncate text-gray-600">
              {version.note || (version.chipConversationId ? 'Chip changed this draft.' : 'Draft preview.')}
              {outOfDate && <span className="ml-2 font-medium text-amber-700">Out of date: a newer version is live.</span>}
            </div>
          </div>

          {result?.published && (
            <div className="flex items-center gap-3">
              <span className="font-medium text-green-700">Live now</span>
              <a href={path} target="_blank" rel="noreferrer" className="text-royal-blue underline">View page</a>
              {result.published.previousVersionId && (
                <Form method="post">
                  <input type="hidden" name="intent" value="undo" />
                  <input type="hidden" name="previousVersionId" value={result.published.previousVersionId} />
                  <button type="submit" disabled={busy} className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-50">Undo</button>
                </Form>
              )}
            </div>
          )}
          {result?.undone && <span className="font-medium text-green-700">Undone: the earlier version is live again.</span>}
          {result?.error && <span className="font-medium text-red-700">{result.error}</span>}

          {isDraft && !result?.published && (
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" disabled title="Chip's chat window is not built yet" className="rounded border border-gray-300 px-3 py-1.5 text-gray-400">Ask Chip to revise</button>
              <Form method="post" onSubmit={(e) => {
                if (outOfDate && !confirmNeeded && !window.confirm('A newer version is already live. Publishing this draft will replace it. Publish anyway?')) e.preventDefault()
              }}>
                <input type="hidden" name="intent" value="publish" />
                <input type="hidden" name="confirmed" value={outOfDate ? 'yes' : 'no'} />
                <button type="submit" disabled={busy} className="rounded bg-royal-blue px-4 py-1.5 font-medium text-white disabled:opacity-60">Publish</button>
              </Form>
              <Form method="post">
                <input type="hidden" name="intent" value="discard" />
                <button type="submit" disabled={busy} className="rounded border border-gray-300 px-3 py-1.5 hover:bg-gray-50">Discard</button>
              </Form>
            </div>
          )}
          {!isDraft && <Link to={`/admin/pages/${page.slug}/history`} className="text-royal-blue underline">History</Link>}
          {live && live.id !== version.id && <span className="text-xs text-gray-500">Live: version {live.versionNo}{live.publishedBy ? `, ${live.publishedBy}, ${when(live.publishedAt)}` : ''}</span>}
        </div>
      </div>
      {page.slug === 'home'
        ? <Home content={homeContent(version.sections)} />
        : <SectionRenderer sections={version.sections} />}
    </div>
  )
}
