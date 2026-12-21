import { useLoaderData } from 'react-router'
import Page from '../pages/Glossary'
import SectionRenderer from '../components/pages/SectionRenderer'
import { getLivePage } from '../lib/pages/live.server'
import { pageMeta } from '../seo'

const CODE_META = {
  title: 'Glossary of Millwork Terms',
  description: 'A plain-language reference for the trim and millwork terms you\'ll encounter at The Royal Wood Shop — from architrave to wainscoting.',
}

/* Title and description come from the live version when there is one. */
export const meta = ({ data }) => pageMeta({
  title: data?.seoTitle ?? CODE_META.title,
  description: data?.seoDescription ?? CODE_META.description,
  path: '/glossary',
})

/* Shows the live database version when there is one; otherwise the code version. */
export async function loader() {
  const live = await getLivePage('glossary')
  return live ? { sections: live.sections, seoTitle: live.seoTitle, seoDescription: live.seoDescription } : { sections: null }
}

export default function Route() {
  const { sections } = useLoaderData()
  return sections ? <SectionRenderer sections={sections} /> : <Page />
}
