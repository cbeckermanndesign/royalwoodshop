import { useLoaderData } from 'react-router'
import Page from '../pages/FAQ'
import SectionRenderer from '../components/pages/SectionRenderer'
import { getLivePage } from '../lib/pages/live.server'
import { pageMeta } from '../seo'

const CODE_META = {
  title: 'FAQ',
  description: 'Common questions about trim, moulding, doors, and installation answered by the team at The Royal Wood Shop.',
}

/* Title and description come from the live version when there is one. */
export const meta = ({ data }) => pageMeta({
  title: data?.seoTitle ?? CODE_META.title,
  description: data?.seoDescription ?? CODE_META.description,
  path: '/faq',
})

/* Shows the live database version when there is one; otherwise the code version. */
export async function loader() {
  const live = await getLivePage('faq')
  return live ? { sections: live.sections, seoTitle: live.seoTitle, seoDescription: live.seoDescription } : { sections: null }
}

export default function Route() {
  const { sections } = useLoaderData()
  return sections ? <SectionRenderer sections={sections} /> : <Page />
}
