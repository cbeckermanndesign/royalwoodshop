import { useLoaderData } from 'react-router'
import Page from '../pages/CoreValues'
import SectionRenderer from '../components/pages/SectionRenderer'
import { getLivePage } from '../lib/pages/live.server'
import { pageMeta } from '../seo'

export const meta = () => pageMeta({
  title: 'Core Values',
  description: 'The principles behind how The Royal Wood Shop has served contractors, designers and homeowners since 1982.',
  path: '/core-values',
})

/* Shows the live database version when there is one; otherwise the code version. */
export async function loader() {
  const live = await getLivePage('core-values')
  return { sections: live?.sections ?? null }
}

export default function Route() {
  const { sections } = useLoaderData()
  return sections ? <SectionRenderer sections={sections} /> : <Page />
}
