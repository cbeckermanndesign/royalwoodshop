/**
 * Core Values, as sections. Migrated from src/pages/CoreValues.jsx (pilot).
 *
 * Mapping decisions:
 * - The opening block is an image_text section: heading, photo, two paragraphs.
 * - The four value cards are text sections (heading + one paragraph each).
 *   No approved type is a card grid, so the 2x2 layout is not reproduced.
 * - The closing band is a cta section. Its eyebrow line sits in `text`,
 *   so it renders under the heading instead of above it.
 * - The photo is a file in src/assets, not in the media library yet.
 */
export const slug = 'core-values'
export const title = 'Core Values'

export const sections = [
  {
    type: 'image_text',
    heading: 'Core Values',
    imageKey: 'assets/images/staff-photo-delivery-truck.jpg',
    alt: 'The Royal Wood Shop team in front of a delivery truck',
    imageSide: 'right',
    paragraphs: [
      'Working to provide the best customer and community service.',
      'The Royal Wood Shop operates according to four foundational principles that we apply to our daily operations and customer interactions — a commitment to our patrons and to the broader community we’re part of.',
    ],
  },
  {
    type: 'text',
    heading: 'A Family Oriented Experience',
    paragraphs: [
      'Established in 1982 as a family enterprise, we emphasize respectful, helpful, and friendly service to each customer. We prioritize delivering products that combine aesthetic appeal with dependability and safety, consistently centering customer needs.',
    ],
  },
  {
    type: 'text',
    heading: 'Transparency',
    paragraphs: [
      'We maintain honest and transparent service without misleading clients or making unrealistic promises. When product availability doesn’t align with your timeline, our team communicates directly and proposes alternative solutions.',
    ],
  },
  {
    type: 'text',
    heading: 'Resourcefulness',
    paragraphs: [
      'If a requested item isn’t available in-store, you can depend on our team to locate and procure it using our industry expertise and established supplier connections to identify suitable options.',
    ],
  },
  {
    type: 'text',
    heading: 'Charitable Participation',
    paragraphs: [
      'We actively support community causes, sponsoring organizations including the Southlake Foundation, Marquee Theatrical Productions, and local sports teams.',
    ],
  },
  {
    type: 'cta',
    heading: 'Have a project in mind? Let’s talk it through.',
    text: 'Quality, Service & Selection since 1982',
    buttons: [{ label: 'Contact Us', href: '/contact' }],
  },
]
