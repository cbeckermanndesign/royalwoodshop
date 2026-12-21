import { useLoaderData } from 'react-router'
import Page from '../pages/services/Consultation'
import SectionRenderer from '../components/pages/SectionRenderer'
import EnquiryForm from '../components/service/EnquiryForm'
import Testimonials from '../components/service/Testimonials'
import { OtherServices } from '../components/service/ServiceShell'
import { getService } from '../data/services'
import { getLivePage } from '../lib/pages/live.server'
import { pageMeta } from '../seo'

const service = getService('consultation')
const CODE_META = { title: service.seoTitle, description: service.seoDescription }

/* Title and description come from the live version when there is one. */
export const meta = ({ data }) => pageMeta({
  title: data?.seoTitle ?? CODE_META.title,
  description: data?.seoDescription ?? CODE_META.description,
  path: service.path,
})

/* Shows the live database version when there is one; otherwise the code version. */
export async function loader() {
  const live = await getLivePage('consultation')
  return live ? { sections: live.sections, seoTitle: live.seoTitle, seoDescription: live.seoDescription } : { sections: null }
}

// The enquiry form on this page posts here: emailed to sales@ like /contact.
export async function action({ request }) {
  const { handleEnquiry } = await import('../lib/contact.server')
  return handleEnquiry(request, { source: 'consultation', requirePhone: true, requireMessage: false })
}

export default function Route() {
  const { sections } = useLoaderData()
  if (!sections) return <Page />
  return (
    <SectionRenderer
      sections={sections}
      slots={{
        'enquiry-form': <EnquiryForm idPrefix="consultation" />,
        testimonials: <Testimonials />,
        'other-services': <OtherServices current="consultation" />,
      }}
    />
  )
}
