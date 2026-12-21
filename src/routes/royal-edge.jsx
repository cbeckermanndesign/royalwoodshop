import { useLoaderData } from 'react-router'
import Page from '../pages/WhatMakesUsDifferent'
import SectionRenderer from '../components/pages/SectionRenderer'
import { getLivePage } from '../lib/pages/live.server'
import { pageMeta } from '../seo'

const CODE_META = {
  title: 'What Makes Us Different',
  description: 'Focused expertise in trim, doors and millwork, a large in-stock selection, reliable local supply and a price match guarantee.',
}

/* Title and description come from the live version when there is one. */
export const meta = ({ data }) => pageMeta({
  title: data?.seoTitle ?? CODE_META.title,
  description: data?.seoDescription ?? CODE_META.description,
  path: '/the-royal-edge',
})

/* Shows the live database version when there is one; otherwise the code version. */
export async function loader() {
  const live = await getLivePage('the-royal-edge')
  return live ? { sections: live.sections, seoTitle: live.seoTitle, seoDescription: live.seoDescription } : { sections: null }
}

export default function Route() {
  const { sections } = useLoaderData()
  return sections ? <SectionRenderer sections={sections} /> : <Page />
}
