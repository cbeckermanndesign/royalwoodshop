/**
 * Material Estimate and Quotation, as sections. Seeded from src/pages/services/Estimate.jsx (S1.3).
 * Wording copied from the source file, including the two oddities the page flags
 * ("quotation/ estimate", "volume discount / factory direct price"). The enquiry form
 * stays in code and sits beside the intro (sideSlot). Testimonials and the other-services
 * list are shared code blocks.
 */
export const slug = 'material-estimate-and-quotation'
export const title = 'Material Estimate & Quotation'
export const seo = {
  seoTitle: 'Material Estimate & Quotation',
  seoDescription: 'Starting a renovation or construction project? Get honest material estimates and on-site quotations from Royal Wood Shop. Contact us today!',
}
export const sections = [
  {
    type: 'hero',
    size: 'form',
    breadcrumb: [{ label: 'Services' }, { label: 'Estimate & Quotation' }],
    eyebrow: 'We’ll determine what you need',
    heading: 'Estimate & Quotation',
    text: 'Need an on-site quotation? Our team is available to quote and offer mill-direct pricing on whole house orders and large projects.',
    columnHeading: 'Material Estimate and Quotation Services',
    items: [
      {
        title: 'On-site Quotation',
        body: "Unsure where to start? For large projects and full home renovations, a member of our Royal Wood Shop team will head over to your site and help to determine what materials and supplies you’ll need. We’ll also help to measure for trims, doors, and come back to you with a material quotation/ estimate for your build.",
      },
    ],
    more: {
      title: 'Consultation',
      body: "If you require further consultation or would like to ask our team of experts a question, do not hesitate to [visit us in-store or to give us a call](/contact). With years of experience under our belt, if we don’t have an answer for you, we’ll be sure to find one.",
      link: { label: 'Read More', href: '/consultation' },
    },
    sideSlot: 'enquiry-form',
  },
  {
    type: 'text',
    layout: 'price',
    eyebrow: 'Competitive Prices',
    heading: "Whole house renovations or new builds are eligible for a volume discount / factory direct price.",
    text: 'Call us at 905-727-1387 for more details.',
    button: { label: '905-727-1387', href: 'tel:9057271387' },
    slotAfter: 'testimonials',
  },
  {
    type: 'cta',
    tone: 'blue',
    layout: 'centred',
    heading: 'Want To Start Your Project? Get a Free Quote!',
    text: 'Call [905-727-1387](tel:9057271387), or send us the details and we’ll come back to you.',
    buttons: [{ label: 'Get a Quote', href: '/get-a-quote' }],
    slotAfter: 'other-services',
  },
]
