/**
 * Core Values, as sections. Seeded from src/pages/CoreValues.jsx (S1.3).
 * Wording copied from the source file. The four values are a numbered card grid
 * (value-card layout, grouped into one grid on the page).
 */
export const slug = 'core-values'
export const title = 'Core Values'
export const seo = {
  seoTitle: 'Core Values',
  seoDescription: 'The principles behind how The Royal Wood Shop has served contractors, designers and homeowners since 1982.',
}
export const sections = [
  {
    type: 'image_text',
    heading: 'Core Values',
    imageKey: 'assets/images/staff-photo-delivery-truck.jpg',
    alt: 'The Royal Wood Shop team in front of a delivery truck',
    imageSide: 'right',
    paragraphs: ["Working to provide the best customer and community service.", "The Royal Wood Shop operates according to four foundational principles that we apply to our daily operations and customer interactions — a commitment to our patrons and to the broader community we’re part of."],
  },
  {
    type: 'text',
    layout: 'value-card',
    heading: "A Family Oriented Experience",
    paragraphs: ["Established in 1982 as a family enterprise, we emphasize respectful, helpful, and friendly service to each customer. We prioritize delivering products that combine aesthetic appeal with dependability and safety, consistently centering customer needs."],
  },
  {
    type: 'text',
    layout: 'value-card',
    heading: "Transparency",
    paragraphs: ["We maintain honest and transparent service without misleading clients or making unrealistic promises. When product availability doesn’t align with your timeline, our team communicates directly and proposes alternative solutions."],
  },
  {
    type: 'text',
    layout: 'value-card',
    heading: "Resourcefulness",
    paragraphs: ["If a requested item isn’t available in-store, you can depend on our team to locate and procure it using our industry expertise and established supplier connections to identify suitable options."],
  },
  {
    type: 'text',
    layout: 'value-card',
    heading: "Charitable Participation",
    paragraphs: ["We actively support community causes, sponsoring organizations including the Southlake Foundation, Marquee Theatrical Productions, and local sports teams."],
  },
  {
    type: 'cta',
    tone: 'blue',
    eyebrow: 'Quality, Service & Selection since 1982',
    heading: 'Have a project in mind? Let’s talk it through.',
    buttons: [{ label: 'Contact Us', href: '/contact' }],
  },
]
