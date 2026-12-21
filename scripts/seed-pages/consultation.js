/**
 * Consultation, as sections. Seeded from src/pages/services/Consultation.jsx (S1.3).
 * Wording copied from the source file. The enquiry form stays in code: the
 * sideSlot below puts it beside the reasons. Testimonials and the other-services
 * list are shared code blocks, shown after the sections named by slotAfter.
 */
export const slug = 'consultation'
export const title = 'Consultation'
export const seo = {
  seoTitle: 'Consultation Services',
  seoDescription: 'Looking for advice on mouldings, doors, railings, or pillars? Royal Wood Shop offers honest consultations to keep you within budget.',
}
export const sections = [
  {
    type: 'hero',
    size: 'split',
    breadcrumb: [{ label: 'Services' }, { label: 'Consultation' }],
    eyebrow: 'Providing consultation on projects of all sizes',
    heading: 'Consultation',
    text: "Our team of experts are equipped to answer all of your questions and to offer comprehensive advice backed by years of industry experience.",
    imageKey: 'assets/images/staff-photo-delivery-truck.jpg',
    alt: 'The Royal Wood Shop team outside the showroom',
  },
  {
    type: 'text',
    layout: 'reasons',
    heading: 'Why Come In For a Consultation?',
    items: [
      { title: "Expert Advice", body: "Our team of experts are equipped to answer all of your questions and to offer comprehensive advice backed by years of experience. Whether you’re a contractor, a new homebuyer, or a DIYer, we can help to guide you in the right direction." },
      { title: "Quoting", body: "Need a quote for your new mouldings, doors, porch railings, or pillars? The Royal Wood Shop has you covered. We provide honest and reliable quoting that will help you to stay within your project budget. For large builds or renovations, we also offer on-site quoting to determine exactly what you’ll need." },
      { title: "Transparent Delivery Predictions", body: "We know you’re busy and respect honesty. That’s why we never over promise and under deliver. With your project timeline in mind, we’ll be transparent when it comes to delivery schedules and special order fulfillment." },
    ],
    callout: "Call us at [905-727-1387](tel:9057271387) or come [in-store](/contact) to discuss your project with us. We’re happy to help!",
    sideSlot: 'enquiry-form',
    slotAfter: 'testimonials',
  },
  {
    type: 'cta',
    tone: 'blue',
    layout: 'centred',
    heading: 'Want To Start Your Project? Get a Free Quote!',
    text: "Call [905-727-1387](tel:9057271387), or send us the details and we’ll come back to you.",
    buttons: [{ label: 'Get a Quote', href: '/get-a-quote' }],
    slotAfter: 'other-services',
  },
]
