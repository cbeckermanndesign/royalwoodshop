import Page from '../pages/Contact'
import { pageMeta, localBusinessJsonLd } from '../seo'

export const meta = () => pageMeta({
  title: 'Contact Us',
  description: 'Visit our Sharon showroom, or get in touch about trim, doors and custom millwork for your project. Delivery throughout the GTA and York Region.',
  path: '/contact',
  jsonLd: localBusinessJsonLd(),
})

export async function action({ request }) {
  const { handleEnquiry } = await import('../lib/contact.server')
  return handleEnquiry(request, { source: 'contact' })
}

export default function Route() { return <Page /> }
