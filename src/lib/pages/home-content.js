/**
 * Home page text. Home is built from code (the hero banner, the products grid,
 * the journal and the showroom photo are code); only the words come from the
 * database page 'home'. With no 'home' page, the defaults below are shown, so
 * the site never depends on the database for Home.
 *
 * Section order in the 'home' page: hero, text (About Us), cta (Showroom).
 * Link targets are not stored: they are fixed in the components.
 */
export const HOME_DEFAULTS = {
  hero: {
    heading: 'Your complete finishing supply partner since 1982',
    button: 'Learn more',
  },
  about: {
    heading: 'About Us',
    lead: 'Built for Professionals. Trusted by Homeowners',
    body: 'The Royal Wood Shop Ltd. supplies interior trim, mouldings and doors for high-end renovations and new builds. We carry a large in-stock selection, offer custom millwork, and have a knowledgeable team to help you get it right. That’s why contractors, designers, builders and homeowners who care about detail and quality keep coming back to us.',
    button: 'Contact Us',
  },
  showroom: {
    heading: 'Visit Our Showroom in East Gwillimbury',
    body: 'Visit our GTA/York Region showroom, where you’ll find over one million feet of millwork and woodworking products in stock and a friendly, knowledgeable team ready to help.',
    button: 'Plan Your Visit',
  },
}

const text = (v, fallback) => (typeof v === 'string' && v.trim() ? v : fallback)

/** The text for Home's three text-driven parts, from the saved sections of the 'home' page. */
export function homeContent(sections) {
  const [hero, about, showroom] = Array.isArray(sections) ? sections : []
  const d = HOME_DEFAULTS
  return {
    hero: {
      heading: hero?.type === 'hero' ? text(hero.heading, d.hero.heading) : d.hero.heading,
      button: hero?.type === 'hero' ? text(hero.button?.label, d.hero.button) : d.hero.button,
    },
    about: {
      heading: about?.type === 'text' ? text(about.heading, d.about.heading) : d.about.heading,
      lead: about?.type === 'text' ? text(about.paragraphs?.[0], d.about.lead) : d.about.lead,
      body: about?.type === 'text' ? text(about.paragraphs?.[1], d.about.body) : d.about.body,
      button: about?.type === 'text' ? text(about.button?.label, d.about.button) : d.about.button,
    },
    showroom: {
      heading: showroom?.type === 'cta' ? text(showroom.heading, d.showroom.heading) : d.showroom.heading,
      body: showroom?.type === 'cta' ? text(showroom.text, d.showroom.body) : d.showroom.body,
      button: showroom?.type === 'cta' ? text(showroom.buttons?.[0]?.label, d.showroom.button) : d.showroom.button,
    },
  }
}
