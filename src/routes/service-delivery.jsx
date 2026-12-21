import { useLoaderData } from 'react-router'
import Page from '../pages/services/Delivery'
import SectionRenderer from '../components/pages/SectionRenderer'
import { OtherServices } from '../components/service/ServiceShell'
import { getService } from '../data/services'
import { getLivePage } from '../lib/pages/live.server'
import { pageMeta } from '../seo'

const service = getService('delivery')
const CODE_META = { title: service.seoTitle, description: service.seoDescription }

/* Title and description come from the live version when there is one. */
export const meta = ({ data }) => pageMeta({
  title: data?.seoTitle ?? CODE_META.title,
  description: data?.seoDescription ?? CODE_META.description,
  path: service.path,
})

/* Shows the live database version when there is one; otherwise the code version. */
export async function loader() {
  const live = await getLivePage('delivery')
  return live ? { sections: live.sections, seoTitle: live.seoTitle, seoDescription: live.seoDescription } : { sections: null }
}

export default function Route() {
  const { sections } = useLoaderData()
  if (!sections) return <Page />
  return <SectionRenderer sections={sections} slots={{ 'other-services': <OtherServices current="delivery" /> }} />
}
