import { useLoaderData } from 'react-router'
import { eq } from 'drizzle-orm'
import { requireAdmin } from '../../lib/auth.server'
import { getDb } from '../../lib/db.server'
import { getVersion } from '../../lib/pages.server'
import { pages } from '../../db/schema'
import SectionRenderer from '../../components/pages/SectionRenderer'

/**
 * Admin preview of one version (usually a draft). Not linked from the public site.
 * Code blocks (forms, testimonials, lists) are not shown here; see the live page for those.
 */
export async function loader({ request, params }) {
  await requireAdmin(request)
  const version = await getVersion(Number(params.versionId))
  if (!version) throw new Response('Not found', { status: 404 })
  const db = await getDb()
  const [page] = await db.select().from(pages).where(eq(pages.id, version.pageId))
  return { version, title: page?.title ?? '' }
}

export default function PagePreview() {
  const { version, title } = useLoaderData()
  return (
    <>
      <div className="bg-royal-blue px-6 py-3 font-sans text-sm text-white">
        Preview: {title}, version {version.versionNo} ({version.status}). Not live.
      </div>
      <SectionRenderer sections={version.sections} />
    </>
  )
}
