import { useLoaderData } from 'react-router'
import Page from '../pages/Contact'
import SectionRenderer from '../components/pages/SectionRenderer'
import ContactForm from '../components/ContactForm'
import MapEmbed from '../components/MapEmbedClient'
import { getLivePage } from '../lib/pages/live.server'
import { pageMeta } from '../seo'

const CODE_META = {
  title: 'Contact Us',
  description: 'Visit our East Gwillimbury showroom, or get in touch about trim, doors and custom millwork for your project. Delivery throughout the GTA and York Region.',
}

/* Title and description come from the live version when there is one. */
export const meta = ({ data }) => pageMeta({
  title: data?.seoTitle ?? CODE_META.title,
  description: data?.seoDescription ?? CODE_META.description,
  path: '/contact',
})

/* Shows the live database version when there is one; otherwise the code version. */
export async function loader() {
  const live = await getLivePage('contact')
  return live ? { sections: live.sections, seoTitle: live.seoTitle, seoDescription: live.seoDescription } : { sections: null }
}

export async function action({ request }) {
  const { handleEnquiry } = await import('../lib/contact.server')
  return handleEnquiry(request, { source: 'contact' })
}

export default function Route() {
  const { sections } = useLoaderData()
  if (!sections) return <Page />
  return <SectionRenderer sections={sections} slots={{ 'contact-form': <ContactForm />, map: <MapEmbed /> }} />
}
