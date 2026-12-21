import { useLoaderData } from 'react-router'
import Page from '../pages/Downloads'
import SectionRenderer from '../components/pages/SectionRenderer'
import DownloadList from '../components/DownloadList'
import { downloads } from '../data/downloads'
import { getLivePage } from '../lib/pages/live.server'
import { pageMeta } from '../seo'

const CODE_META = {
  title: 'Downloads',
  description: 'Download product catalogues and brochures from The Royal Wood Shop — Royal Woodworking and the Alexandria East Quick Ship range.',
}

/* Title and description come from the live version when there is one. */
export const meta = ({ data }) => pageMeta({
  title: data?.seoTitle ?? CODE_META.title,
  description: data?.seoDescription ?? CODE_META.description,
  path: '/resources/downloads',
})

/* Shows the live database version when there is one; otherwise the code version. */
export async function loader() {
  const live = await getLivePage('downloads')
  return live ? { sections: live.sections, seoTitle: live.seoTitle, seoDescription: live.seoDescription } : { sections: null }
}

export default function Route() {
  const { sections } = useLoaderData()
  if (!sections) return <Page />
  return <SectionRenderer sections={sections} slots={{ downloads: <DownloadList files={downloads} /> }} />
}
