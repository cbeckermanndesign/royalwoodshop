import { useLoaderData } from 'react-router'
import Page from '../pages/PannellingSurfaces'
import SectionRenderer from '../components/pages/SectionRenderer'
import { getLivePage } from '../lib/pages/live.server'
import { pageMeta } from '../seo'

const CODE_META = {
  title: 'Panelling Surfaces | Toronto & GTA',
  description: 'Wall and ceiling panelling solutions for every design aesthetic — V-groove, shiplap, beadboard, applied moulding, pre-finished, and acoustic panels. In stock for pickup or delivery across the GTA.',
}

/* Title and description come from the live version when there is one. */
export const meta = ({ data }) => pageMeta({
  title: data?.seoTitle ?? CODE_META.title,
  description: data?.seoDescription ?? CODE_META.description,
  path: '/panelling-surfaces',
})

/* Shows the live database version when there is one; otherwise the code version. */
export async function loader() {
  const live = await getLivePage('panelling-surfaces')
  return live ? { sections: live.sections, seoTitle: live.seoTitle, seoDescription: live.seoDescription } : { sections: null }
}

export default function Route() {
  const { sections } = useLoaderData()
  return sections ? <SectionRenderer sections={sections} /> : <Page />
}
