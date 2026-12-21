import { useLoaderData } from 'react-router'
import Page from '../pages/services/Estimate'
import SectionRenderer from '../components/pages/SectionRenderer'
import EnquiryForm from '../components/service/EnquiryForm'
import Testimonials from '../components/service/Testimonials'
import { OtherServices } from '../components/service/ServiceShell'
import { getService } from '../data/services'
import { getLivePage } from '../lib/pages/live.server'
import { pageMeta } from '../seo'

const service = getService('material-estimate-and-quotation')
const CODE_META = { title: service.seoTitle, description: service.seoDescription }

/* Title and description come from the live version when there is one. */
export const meta = ({ data }) => pageMeta({
  title: data?.seoTitle ?? CODE_META.title,
  description: data?.seoDescription ?? CODE_META.description,
  path: service.path,
})

/* Shows the live database version when there is one; otherwise the code version. */
export async function loader() {
  const live = await getLivePage('material-estimate-and-quotation')
  return live ? { sections: live.sections, seoTitle: live.seoTitle, seoDescription: live.seoDescription } : { sections: null }
}

// The enquiry form on this page posts here: emailed to sales@ like /contact.
export async function action({ request }) {
  const { handleEnquiry } = await import('../lib/contact.server')
  return handleEnquiry(request, { source: 'estimate', requirePhone: true, requireMessage: false })
}

export default function Route() {
  const { sections } = useLoaderData()
  if (!sections) return <Page />
  return (
    <SectionRenderer
      sections={sections}
      slots={{
        'enquiry-form': <EnquiryForm idPrefix="estimate" />,
        testimonials: <Testimonials />,
        'other-services': <OtherServices current="material-estimate-and-quotation" />,
      }}
    />
  )
}
