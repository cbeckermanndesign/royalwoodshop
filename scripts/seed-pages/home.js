/**
 * Home, as text sections. The layout is code (hero banner, About Us video,
 * products grid, showroom photo, journal); these sections hold the words.
 * Wording copied from src/pages/Home.jsx and its components, which keep the
 * same text as fallbacks (src/lib/pages/home-content.js). Button hrefs are
 * stored only because the schema needs them; the site uses the fixed links.
 */
export const slug = 'home'
export const title = 'Home'
export const seo = {
  seoTitle: 'Architectural Trim & Interior Doors GTA Ontario',
  seoDescription: 'Premium architectural trim, interior doors and wood products serving contractors, designers and homeowners across the GTA and York Region since 1982.',
}
export const sections = [
  {
    type: 'hero',
    heading: 'Your complete finishing supply partner since 1982',
    button: { label: 'Learn more', href: '/#about' },
  },
  {
    type: 'text',
    layout: 'plain',
    heading: 'About Us',
    paragraphs: [
      'Built for Professionals. Trusted by Homeowners',
      'The Royal Wood Shop Ltd. supplies interior trim, mouldings and doors for high-end renovations and new builds. We carry a large in-stock selection, offer custom millwork, and have a knowledgeable team to help you get it right. That’s why contractors, designers, builders and homeowners who care about detail and quality keep coming back to us.',
    ],
    button: { label: 'Contact Us', href: '/contact' },
  },
  {
    type: 'cta',
    tone: 'blue',
    layout: 'centred',
    heading: 'Visit Our Showroom in East Gwillimbury',
    text: 'Visit our GTA/York Region showroom, where you’ll find over one million feet of millwork and woodworking products in stock and a friendly, knowledgeable team ready to help.',
    buttons: [{ label: 'Plan Your Visit', href: '/contact' }],
  },
]
