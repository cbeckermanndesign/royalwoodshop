import { useLoaderData } from 'react-router'
import Page from '../pages/PreHangingService'
import SectionRenderer from '../components/pages/SectionRenderer'
import DownloadList from '../components/DownloadList'
import { getLivePage } from '../lib/pages/live.server'
import { pageMeta } from '../seo'

const CODE_META = {
  title: 'Door Pre-Hanging Service',
  description: 'Door pre-hanging service: hinges, door swing, jamb and stop chosen for your wall, machined in our shop and ready to hang.',
}

const RESOURCES = [
  {
    slug: 'pre-hanging-service',
    title: 'Door Pre-Hanging Service',
    description: 'The pre-hanging options in one sheet: hinges, door swing, jamb, stop, lead time and machining.',
    format: 'PDF',
    href: '/downloads/pre-hanging-service.pdf',
  },
]

/* Title and description come from the live version when there is one. */
export const meta = ({ data }) => pageMeta({
  title: data?.seoTitle ?? CODE_META.title,
  description: data?.seoDescription ?? CODE_META.description,
  path: '/pre-hanging-service',
})

/* Shows the live database version when there is one; otherwise the code version. */
export async function loader() {
  const live = await getLivePage('pre-hanging-service')
  return live ? { sections: live.sections, seoTitle: live.seoTitle, seoDescription: live.seoDescription } : { sections: null }
}

export default function Route() {
  const { sections } = useLoaderData()
  if (!sections) return <Page />
  return <SectionRenderer sections={sections} slots={{ downloads: <DownloadList files={RESOURCES} /> }} />
}
