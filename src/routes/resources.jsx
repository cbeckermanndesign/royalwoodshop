import { useLoaderData } from 'react-router'
import Page from '../pages/Resources'
import SectionRenderer from '../components/pages/SectionRenderer'
import { getLivePage } from '../lib/pages/live.server'
import { pageMeta } from '../seo'

const CODE_META = {
  title: 'Resources',
  description: 'Installation tips, a glossary of millwork terms, frequently asked questions and articles from the Royal Wood Shop journal.',
}

/* Title and description come from the live version when there is one. */
export const meta = ({ data }) => pageMeta({
  title: data?.seoTitle ?? CODE_META.title,
  description: data?.seoDescription ?? CODE_META.description,
  path: '/resources',
})

/* Shows the live database version when there is one; otherwise the code version. */
export async function loader() {
  const live = await getLivePage('resources')
  return live ? { sections: live.sections, seoTitle: live.seoTitle, seoDescription: live.seoDescription } : { sections: null }
}

export default function Route() {
  const { sections } = useLoaderData()
  return sections ? <SectionRenderer sections={sections} /> : <Page />
}
