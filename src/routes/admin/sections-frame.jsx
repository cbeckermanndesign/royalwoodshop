import { useLoaderData } from 'react-router'
import { requireAdmin } from '../../lib/auth.server'
import { getPattern } from '../../page-patterns/index.js'
import SectionRenderer from '../../components/pages/SectionRenderer'

/** One pattern's sample sections, bare, for the sections preview's iframes. */
export async function loader({ request, params }) {
  await requireAdmin(request)
  const pattern = getPattern(params.name)
  if (!pattern) throw new Response('Not found', { status: 404 })
  return { sections: pattern.sample }
}

export default function SectionsFrame() {
  const { sections } = useLoaderData()
  return <SectionRenderer sections={sections} />
}
